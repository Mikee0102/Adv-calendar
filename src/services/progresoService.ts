import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { NotaDia, STORAGE_KEYS } from '../data/calendario';
import {
  OperationType,
  db,
  handleFirestoreError,
  isPermissionError,
} from '../lib/firebase';

const COLLECTION_NAME = 'progreso_dias';
const VALID_REACTIONS = new Set(['', '💜', '🥺', '😍', '😂', '🔥', '🎟️']);
const MAX_NOTE_TEXT_LENGTH = 2000;
const MAX_DATE_STRING_LENGTH = 64;

export interface EstadoLocalProgreso {
  openedDays: number[];
  redeemedCoupons: number[];
  redeemedDates: Record<number, string>;
  reactions: Record<number, string>;
  notes: Record<number, NotaDia>;
}

export interface ProgresoDiaDoc {
  dia: number;
  abierto?: boolean;
  canjeado?: boolean;
  fechaCanje?: string;
  reaccion?: string;
  nota?: NotaDia;
}

function isValidDay(dia: number): boolean {
  return Number.isInteger(dia) && dia >= 1 && dia <= 31;
}

function sanitizeReaction(emoji: string): string {
  return VALID_REACTIONS.has(emoji) ? emoji : '';
}

function sanitizeNote(nota: NotaDia): NotaDia {
  return {
    texto: nota.texto.slice(0, MAX_NOTE_TEXT_LENGTH),
    fecha: nota.fecha.slice(0, MAX_DATE_STRING_LENGTH),
  };
}

function loadNumberArray(key: string): number[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return Array.from(
        new Set(parsed.filter((n): n is number => typeof n === 'number' && isValidDay(n)))
      ).sort((a, b) => a - b);
    }
    return [];
  } catch {
    return [];
  }
}

function loadRecord<T>(key: string): Record<number, T> {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<number, T>;
    }
    return {};
  } catch {
    return {};
  }
}

export function cargarEstadoLocal(): EstadoLocalProgreso {
  return {
    openedDays: loadNumberArray(STORAGE_KEYS.OPENED),
    redeemedCoupons: loadNumberArray(STORAGE_KEYS.REDEEMED),
    redeemedDates: loadRecord<string>(STORAGE_KEYS.REDEEMED_DATES),
    reactions: loadRecord<string>(STORAGE_KEYS.REACTIONS),
    notes: loadRecord<NotaDia>(STORAGE_KEYS.NOTES),
  };
}

export function guardarEstadoLocal(estado: EstadoLocalProgreso): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.OPENED, JSON.stringify(estado.openedDays));
    window.localStorage.setItem(STORAGE_KEYS.REDEEMED, JSON.stringify(estado.redeemedCoupons));
    window.localStorage.setItem(
      STORAGE_KEYS.REDEEMED_DATES,
      JSON.stringify(estado.redeemedDates)
    );
    window.localStorage.setItem(STORAGE_KEYS.REACTIONS, JSON.stringify(estado.reactions));
    window.localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(estado.notes));
  } catch {
    // Ignorar si almacenamiento está restringido
  }
}

export async function sincronizarProgresoInicial(
  estadoLocalActual?: EstadoLocalProgreso
): Promise<EstadoLocalProgreso> {
  const local = estadoLocalActual ?? cargarEstadoLocal();
  if (!db) {
    return local;
  }

  interface RemoteProgresoDoc extends ProgresoDiaDoc {
    fechaCanjeNull?: boolean;
    notaNull?: boolean;
  }

  const firestore = db;
  const remoteMap = new Map<number, RemoteProgresoDoc>();

  try {
    const q = query(
      collection(firestore, COLLECTION_NAME),
      where('dia', '>=', 1),
      where('dia', '<=', 31),
      limit(31)
    );
    const snapshot = await getDocs(q);
    snapshot.forEach((docSnap) => {
      const data = docSnap.data() as Record<string, unknown>;
      const diaNum = typeof data.dia === 'number' ? data.dia : Number(docSnap.id);
      if (isValidDay(diaNum)) {
        const rawNota = data.nota as Partial<NotaDia> | null | undefined;
        remoteMap.set(diaNum, {
          dia: diaNum,
          abierto: typeof data.abierto === 'boolean' ? data.abierto : undefined,
          canjeado: typeof data.canjeado === 'boolean' ? data.canjeado : undefined,
          fechaCanje: typeof data.fechaCanje === 'string' ? data.fechaCanje : undefined,
          fechaCanjeNull: data.fechaCanje === null,
          reaccion: typeof data.reaccion === 'string' ? data.reaccion : undefined,
          nota:
            rawNota &&
            typeof rawNota.texto === 'string' &&
            typeof rawNota.fecha === 'string'
              ? { texto: rawNota.texto, fecha: rawNota.fecha }
              : undefined,
          notaNull: rawNota === null,
        });
      }
    });
  } catch (error) {
    if (isPermissionError(error)) {
      handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
    }
    console.warn('No se pudo leer Firestore, usando progreso local:', error);
    return local;
  }

  const localOpenedSet = new Set(local.openedDays);
  const localRedeemedSet = new Set(local.redeemedCoupons);

  const mergedOpened = new Set<number>(local.openedDays);
  const mergedRedeemed = new Set<number>(local.redeemedCoupons);
  const mergedRedeemedDates: Record<number, string> = { ...local.redeemedDates };
  const mergedReactions: Record<number, string> = { ...local.reactions };
  const mergedNotes: Record<number, NotaDia> = { ...local.notes };

  const migrationWrites: Array<{ dia: number; payload: Record<string, unknown> }> = [];

  for (let dia = 1; dia <= 31; dia++) {
    const remote = remoteMap.get(dia);
    const localOpened = localOpenedSet.has(dia);
    const localRedeemed = localRedeemedSet.has(dia);
    const localFechaCanje = local.redeemedDates[dia];
    const localReaction = local.reactions[dia];
    const localNote = local.notes[dia];

    if (remote?.abierto) {
      mergedOpened.add(dia);
    }
    if (remote?.canjeado === true) {
      mergedRedeemed.add(dia);
    } else if (remote?.canjeado === false) {
      // Respeta reactivación de cupón realizada desde el panel admin
      mergedRedeemed.delete(dia);
      delete mergedRedeemedDates[dia];
    }

    if (remote?.fechaCanje) {
      mergedRedeemedDates[dia] = remote.fechaCanje;
    } else if (remote?.fechaCanjeNull) {
      delete mergedRedeemedDates[dia];
    }

    if (remote?.reaccion !== undefined) {
      if (remote.reaccion === '') {
        delete mergedReactions[dia];
      } else if (VALID_REACTIONS.has(remote.reaccion)) {
        mergedReactions[dia] = remote.reaccion;
      }
    }

    if (remote?.nota?.texto) {
      mergedNotes[dia] = remote.nota;
    } else if (remote?.notaNull) {
      // Respeta eliminación de nota realizada desde el panel admin
      delete mergedNotes[dia];
    }

    // Detectar datos locales que aún no están en Firestore para migrarlos automáticamente
    const patch: Record<string, unknown> = {};
    let needsUpload = false;

    if (localOpened && !remote?.abierto) {
      patch.abierto = true;
      needsUpload = true;
    }
    if (localRedeemed && remote?.canjeado === undefined) {
      patch.canjeado = true;
      needsUpload = true;
    }
    if (
      localFechaCanje &&
      !remote?.fechaCanje &&
      !remote?.fechaCanjeNull &&
      remote?.canjeado !== false
    ) {
      patch.fechaCanje = localFechaCanje.slice(0, MAX_DATE_STRING_LENGTH);
      needsUpload = true;
    }
    if (localReaction && VALID_REACTIONS.has(localReaction) && remote?.reaccion === undefined) {
      patch.reaccion = localReaction;
      needsUpload = true;
    }
    if (localNote?.texto && !remote?.nota?.texto && !remote?.notaNull) {
      patch.nota = sanitizeNote(localNote);
      needsUpload = true;
    }

    if (needsUpload) {
      migrationWrites.push({
        dia,
        payload: {
          dia,
          ...patch,
          updatedAt: serverTimestamp(),
        },
      });
    }
  }

  if (migrationWrites.length > 0) {
    await Promise.all(
      migrationWrites.map(async ({ dia, payload }) => {
        const docPath = `${COLLECTION_NAME}/${dia}`;
        try {
          await setDoc(doc(firestore, COLLECTION_NAME, String(dia)), payload, { merge: true });
        } catch (error) {
          if (isPermissionError(error)) {
            handleFirestoreError(error, OperationType.WRITE, docPath);
          }
          console.warn(`No se pudo migrar el día ${dia} a Firestore:`, error);
        }
      })
    );
  }

  const mergedState: EstadoLocalProgreso = {
    openedDays: Array.from(mergedOpened).sort((a, b) => a - b),
    redeemedCoupons: Array.from(mergedRedeemed).sort((a, b) => a - b),
    redeemedDates: mergedRedeemedDates,
    reactions: mergedReactions,
    notes: mergedNotes,
  };

  guardarEstadoLocal(mergedState);
  return mergedState;
}

async function escribirProgresoDia(dia: number, patch: Record<string, unknown>): Promise<void> {
  if (!db || !isValidDay(dia)) return;

  const docPath = `${COLLECTION_NAME}/${dia}`;
  try {
    await setDoc(
      doc(db, COLLECTION_NAME, String(dia)),
      {
        dia,
        ...patch,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    if (isPermissionError(error)) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    }
    console.warn(`No se pudo guardar el día ${dia} en Firestore:`, error);
  }
}

export function guardarDiaAbierto(dia: number, openedDays: number[]): number[] {
  if (!isValidDay(dia)) return openedDays;
  const nextOpened = openedDays.includes(dia)
    ? openedDays
    : [...openedDays, dia].sort((a, b) => a - b);

  try {
    window.localStorage.setItem(STORAGE_KEYS.OPENED, JSON.stringify(nextOpened));
  } catch {
    // Ignorar
  }

  void escribirProgresoDia(dia, { abierto: true });
  return nextOpened;
}

export function guardarCuponCanjeado(
  dia: number,
  fechaCanje: string,
  redeemedCoupons: number[],
  redeemedDates: Record<number, string>
): { redeemedCoupons: number[]; redeemedDates: Record<number, string> } {
  if (!isValidDay(dia)) {
    return { redeemedCoupons, redeemedDates };
  }

  const safeFecha = fechaCanje.slice(0, MAX_DATE_STRING_LENGTH);
  const nextRedeemed = redeemedCoupons.includes(dia)
    ? redeemedCoupons
    : [...redeemedCoupons, dia].sort((a, b) => a - b);
  const nextDates = {
    ...redeemedDates,
    [dia]: safeFecha,
  };

  try {
    window.localStorage.setItem(STORAGE_KEYS.REDEEMED, JSON.stringify(nextRedeemed));
    window.localStorage.setItem(STORAGE_KEYS.REDEEMED_DATES, JSON.stringify(nextDates));
  } catch {
    // Ignorar
  }

  void escribirProgresoDia(dia, {
    abierto: true,
    canjeado: true,
    fechaCanje: safeFecha,
  });

  return {
    redeemedCoupons: nextRedeemed,
    redeemedDates: nextDates,
  };
}

export function guardarReaccionDia(
  dia: number,
  emoji: string,
  reactions: Record<number, string>
): Record<number, string> {
  if (!isValidDay(dia)) return reactions;

  const safeEmoji = sanitizeReaction(emoji);
  const nextReactions = { ...reactions };

  if (safeEmoji === '') {
    delete nextReactions[dia];
  } else {
    nextReactions[dia] = safeEmoji;
  }

  try {
    window.localStorage.setItem(STORAGE_KEYS.REACTIONS, JSON.stringify(nextReactions));
  } catch {
    // Ignorar
  }

  void escribirProgresoDia(dia, { reaccion: safeEmoji });
  return nextReactions;
}

export function guardarNotaDia(
  dia: number,
  nota: NotaDia,
  notes: Record<number, NotaDia>
): Record<number, NotaDia> {
  if (!isValidDay(dia)) return notes;

  const safeNote = sanitizeNote(nota);
  const nextNotes: Record<number, NotaDia> = {
    ...notes,
    [dia]: safeNote,
  };

  try {
    window.localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(nextNotes));
  } catch {
    // Ignorar
  }

  void escribirProgresoDia(dia, { nota: safeNote });
  return nextNotes;
}

/**
 * Lectura directa de solo lectura desde Firestore para el Panel de Resumen (?admin=true).
 * No lee ni modifica localStorage ni realiza escrituras en Firestore.
 */
export async function leerResumenFirestore(): Promise<ProgresoDiaDoc[]> {
  if (!db) {
    throw new Error('Firebase no está configurado en esta aplicación.');
  }

  const firestore = db;
  const rows: ProgresoDiaDoc[] = [];

  try {
    const q = query(
      collection(firestore, COLLECTION_NAME),
      where('dia', '>=', 1),
      where('dia', '<=', 31),
      limit(31)
    );
    const snapshot = await getDocs(q);
    snapshot.forEach((docSnap) => {
      const data = docSnap.data() as Partial<ProgresoDiaDoc>;
      const diaNum = typeof data.dia === 'number' ? data.dia : Number(docSnap.id);
      if (!isValidDay(diaNum)) return;

      rows.push({
        dia: diaNum,
        abierto: Boolean(data.abierto),
        canjeado: Boolean(data.canjeado),
        fechaCanje: typeof data.fechaCanje === 'string' ? data.fechaCanje : undefined,
        reaccion:
          typeof data.reaccion === 'string' && data.reaccion !== ''
            ? data.reaccion
            : undefined,
        nota:
          data.nota &&
          typeof data.nota.texto === 'string' &&
          typeof data.nota.fecha === 'string'
            ? { texto: data.nota.texto, fecha: data.nota.fecha }
            : undefined,
      });
    });
  } catch (error) {
    if (isPermissionError(error)) {
      handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
    }
    throw error instanceof Error
      ? error
      : new Error('No se pudieron cargar los datos desde Firestore.');
  }

  return rows.sort((a, b) => a.dia - b.dia);
}

/**
 * Elimina la nota de un día directamente en Firestore (marcando nota: null
 * para que la vista normal no restaure la nota desde localStorage al sincronizar).
 */
export async function eliminarNotaFirestore(dia: number): Promise<void> {
  if (!db) {
    throw new Error('Firebase no está configurado en esta aplicación.');
  }
  if (!isValidDay(dia)) {
    throw new Error('Número de día inválido.');
  }

  const docPath = `${COLLECTION_NAME}/${dia}`;
  try {
    await updateDoc(doc(db, COLLECTION_NAME, String(dia)), {
      nota: null,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    if (isPermissionError(error)) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
    throw error instanceof Error
      ? error
      : new Error('No se pudo eliminar la nota en Firestore.');
  }
}

/**
 * Reactiva un cupón/premio canjeado directamente en Firestore
 * estableciendo canjeado: false y fechaCanje: null.
 */
export async function reactivarCuponFirestore(dia: number): Promise<void> {
  if (!db) {
    throw new Error('Firebase no está configurado en esta aplicación.');
  }
  if (!isValidDay(dia)) {
    throw new Error('Número de día inválido.');
  }

  const docPath = `${COLLECTION_NAME}/${dia}`;
  try {
    await updateDoc(doc(db, COLLECTION_NAME, String(dia)), {
      canjeado: false,
      fechaCanje: null,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    if (isPermissionError(error)) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
    throw error instanceof Error
      ? error
      : new Error('No se pudo reactivar el cupón en Firestore.');
  }
}
