import img1 from '../assets/images/Img1.jpg';
import imgCafeHilen from '../assets/images/cafehilen.jpeg';
import imgDia15 from '../assets/images/dia15.jpg';
import imgFoto45 from '../assets/images/foto45.webp';
import imgDia28 from '../assets/images/dia28.jpg';
import imgDia19 from '../assets/images/dia19.jpg';
import imgNochebuenaMesa from '../assets/images/polaroid_nochebuena_mesa_1795853099404.jpg';
import video5Dic from '../assets/images/video5dic - Trim.mp4';

export const STORAGE_KEYS = {
  AUTH: 'adviento_auth_v1',
  ADMIN_AUTH: 'adviento_admin_v1',
  LAST_ACTIVITY: 'adviento_last_active_v1',
  OPENED: 'adviento_opened_v1',
  REDEEMED: 'adviento_redeemed_v1',
  REDEEMED_DATES: 'adviento_redeemed_dates_v1',
  REACTIONS: 'adviento_reactions_v1',
  NOTES: 'adviento_notes_v1',
  NOTIFIED_DAY: 'adviento_notified_day_v1',
  PUSH_SENT_DAY: 'adviento_push_sent_day_v1',
} as const;

export const ADMIN_PASSWORD = '2810';

export interface NotaDia {
  texto: string;
  fecha: string;
}

export type TipoInteraccion =
  | 'mensaje'
  | 'cupon'
  | 'rasca_gana'
  | 'musica'
  | 'regalo_fisico';

export type CategoriaEspecial = 'mesversario' | 'evento' | 'regalo' | 'normal';

export interface ConfiguracionCalendario {
  titulo: string;
  subtitulo: string;
  /** Clave secreta para desbloquear la pantalla de inicio (ej. aniversario DDMM) */
  claveSecreta: string;
  /** Código secreto de desarrollador/admin para desbloquear todos los días */
  claveAdmin: string;
  /** Pista mostrada debajo del campo de clave */
  pistaClave: string;
  /** Número de WhatsApp opcional con código de país sin '+' ni espacios (ej. '5215512345678') */
  whatsappNumero: string;
  nombreDestinatario: string;
  nombreRemitente: string;
}

export interface DiaCalendario {
  dia: number;
  titulo: string;
  subtitulo: string;
  interaccion: TipoInteraccion;
  categoriaEspecial: CategoriaEspecial;
  etiquetaEspecial?: string;
  /** Contenido para 'mensaje' */
  foto?: string;
  video?: string;
  pieFoto?: string;
  carta?: string;
  /** Contenido para 'cupon' */
  codigoCupon?: string;
  validezCupon?: string;
  descripcionCupon?: string;
  mensajeWhatsapp?: string;
  /** Contenido para 'rasca_gana' */
  premioRasca?: string;
  detalleRasca?: string;
  /** Contenido para 'musica' */
  cancionTitulo?: string;
  cancionArtista?: string;
  letraDestacada?: string;
  enlaceMusica?: string;
  plataformaMusica?: 'Spotify' | 'YouTube';
  /** Contenido para 'regalo_fisico' */
  pistaUbicacion?: string;
  pistaExtra?: string;
  /** Enlace externo opcional (ej. regalo final) */
  enlaceEspecial?: string;
  enlaceEspecialTexto?: string;
  enlaceEspecialDescripcion?: string;
}

export const CONFIG_CALENDARIO: ConfiguracionCalendario = {
  titulo: 'Diciembre :3',
  subtitulo: 'Te he preparado muchas sorpresas para este mes',
  claveSecreta: '0105',
  claveAdmin: '2810',
  pistaClave: 'El día y mes de nuestro aniversario. Recuerda actualizar la app para tener un mejor regalo ❤️',
  whatsappNumero: '522411789123',
  nombreDestinatario: 'Para mi princesa bonita',
  nombreRemitente: 'De Mayk',
};

export const DIAS_CALENDARIO: DiaCalendario[] = [
  {
    dia: 1,
    titulo: 'Feliz Mesversario',
    subtitulo: 'Último mes del año',
    interaccion: 'mensaje',
    categoriaEspecial: 'mesversario',
    etiquetaEspecial: 'Feliz Mesversario',
    foto: img1,
    pieFoto: '1 de diciembre · Hoy hace unos meses ',
    carta:
      'Hoy celebramos un mes más juntos y empieza el mes más bonito del año. Quise prepararte un pequeño regalo para cada mañana de diciembre: treinta y un recordatorios de cuánto me gusta caminar a tu lado, reírnos lo mucho que me gusta estar contigo y construir recuerdos que duren toda la vida.',
  },
  {
    dia: 2,
    titulo: 'Vale por un frappé navideño ',
    subtitulo: 'Espero te hayan gustado los cuernitos de regalo por nuestro Mesversario, vendrán cosas mejores estos días :3',
    interaccion: 'cupon',
    categoriaEspecial: 'normal',
    codigoCupon: 'FRAPPÉ-02',
    validezCupon: 'Válido cualquier día de diciembre',
    descripcionCupon:
      'Incluye frappé recién hecho, opción adicional de otro producto para acompañarlo y un paseo al lugar de preferencia.',
    mensajeWhatsapp: '¡Hola amor! Acabo de canjear el cupón del Día 2: Frappé y paseo.',
  },
  {
    dia: 3,
    titulo: 'Hoy es día de cancioncita ❤️',
    subtitulo: 'Sé que estos días han sido pesados con el cierre de la uni y mil pendientes encima',
    interaccion: 'musica',
    categoriaEspecial: 'normal',
    cancionTitulo: 'Magic Shop',
    cancionArtista: 'BTS 💖',
    letraDestacada:
      '“Cuando sientas que ya no puedes más con el estrés, recuerda que aquí tienes tu propia Magic Shop abierta 24/7 para recargar energía, desconectarte del mundo y apapacharte. Tú me das lo mejor de mí, así que hoy me toca consentirte a ti, hoy y siempre 💜. Te amo.”',
    enlaceMusica: 'https://music.youtube.com/watch?v=uDK32k8kDaQ',
    plataformaMusica: 'YouTube',
  },
  {
    dia: 4,
    titulo: 'Rasca y descubre.',
    subtitulo: 'Una pequeña sorpresa',
    interaccion: 'rasca_gana',
    categoriaEspecial: 'normal',
    premioRasca: 'Día de paleta de chocoplatano con... waffle?...papas?',
    detalleRasca: 'Tú eliges uno y yo lo complemento, se aceptan opciones.',
  },
  {
    dia: 5,
    titulo: 'Ya un año',
    subtitulo: 'Recordando los días donde conocí a uno de mis amigos favoritos ',
    interaccion: 'mensaje',
    categoriaEspecial: 'normal',
    video: video5Dic,
    pieFoto: 'After-hackathon xd',
    carta:
      'Siempre has sido la primera persona en quien pienso al despertar. Compartir mis logros contigo, que me escuches y escucharte, ser parte de tus metas... eso es lo que más me gusta de nosotros. Como ese día que perdí mi primer hackathon y tú estabas ahí, o cuando estabas estresada con física de fibras. Quiero que sepas que, aunque haya un día malo, yo siempre voy a estar para ti. Tú sí eres mi prioridad. Y estos días no serán la excepción: te voy a apoyar con tal de que te encuentres bien, con tal de pasar más tiempo juntos, con tal de que nunca dudes de que aquí estoy. Te amo ❤️',
  },
  {
    dia: 6,
    titulo: 'Vale por una tarde de plática y papas',
    subtitulo: 'Tambien puede ser tarde de pelis :3',
    interaccion: 'cupon',
    categoriaEspecial: 'normal',
    codigoCupon: 'PAPAS-06',
    validezCupon: 'Válido cualquier tarde de diciembre',
    descripcionCupon:
      'Una tarde solo para nosotros dos, preguntas profundas, historias random, o tarde de pelis, creo que eso hacen las parejas xd.',
    mensajeWhatsapp:
      '¡Hola amor! Canjeo mi cupón del Día 6: Tarde y papas 🍟❤️',
  },
  {
    dia: 7,
    titulo: 'Feliz día 7 💜',
    subtitulo: 'Temazo reciente ',
    interaccion: 'musica',
    categoriaEspecial: 'normal',
    cancionTitulo: 'Love is Blind',
    cancionArtista: 'Jung Kook',
    letraDestacada:
      '"Espero sirva para alegrar el día 💜 .... Desde que llegaste, there is no going back y siempre terminamos hablando el mismo idioma. Y como dice ei conejito, el amor es ciego, y qué bueno que me tocó perderme contigo.... Te amo.（づ￣3￣）づ╭❤️～"',
    enlaceMusica: 'https://music.youtube.com/watch?v=12s3TIigzeI',
    plataformaMusica: 'YouTube',
  },
  {
    dia: 8,
    titulo: 'Rasca tu premio de media semana',
    subtitulo: 'Desliza el dedo sobre la lámina dorada',
    interaccion: 'rasca_gana',
    categoriaEspecial: 'normal',
    premioRasca: 'Postre sorpresa a tu elección hoy',
    detalleRasca: 'Helado, churros, crepa o pastel de chocolate: tú mandas el antojo.',
  },
  {
    dia: 9,
    titulo: 'Notita',
    subtitulo: 'Notita breve de mitad de semana.',
    interaccion: 'mensaje',
    categoriaEspecial: 'normal',
    foto: imgCafeHilen,
    pieFoto: 'Te amo mi vida',
    carta:
      'A veces no te lo digo a cada rato, pero admiro profundamente tu paciencia y la forma en la que haces me haces sentir, la tranquilidad que me dá estar contigo ahora, creo que día con día me enamoro más de tí y... a pesar de que no te digo cosas así... pero si quisiera xd, trato de demostrar lo mucho que te amo con acciones en las que pueda por lo menos sacarte una sonrrisa. Te escucho y trato de corregir los errores que siempre cometo, pero te prometo que día con día trato de mejorar eso. Gracias por ayudarme a ser por lo menos un poquititito o mucha mejor persona que antes. Te amo. Gracias por ser mi lugar seguro ❤️.',
  },
  {
    dia: 10,
    titulo: 'Vale por una cita de café y librería',
    subtitulo: 'Sin mirar el reloj',
    interaccion: 'cupon',
    categoriaEspecial: 'normal',
    codigoCupon: 'LIBROS-10',
    validezCupon: 'Válido cualquier tarde libre',
    descripcionCupon:
      'Vamos a recorrer estantes sin prisa, elegimos un libro o revista y nos quedamos tomando algo calientito. Se aceptan ideas pero quiero hacerlo contigo.',
    mensajeWhatsapp: '¡Cupón del Día 10 canjeado! Vamos por nuestro cafecito.',
  },
  {
    dia: 11,
    titulo: 'Espero te guste',
    subtitulo: 'Tengo muchas canciones que dedicarte',
    interaccion: 'musica',
    categoriaEspecial: 'normal',
    cancionTitulo: 'Your Man',
    cancionArtista: 'Joji',
    letraDestacada:
      '"Siempre he querido dedicarte canciones pero hoy te quiero enseñar una de mis canciones favoritas de Joji porque cada vez que la escucho recuerdo cosas de nosotros. Gracias por dejarme ser tu persona hoy. Y desde ahora I will be your man❤️."',
    enlaceMusica: 'https://music.youtube.com/watch?v=1GXHx2ecPiQ',
    plataformaMusica: 'YouTube',
  },
  {
    dia: 12,
    titulo: 'Pista secreta: Frio e Invierno',
    subtitulo: 'Hay algo envuelto esperándote',
    interaccion: 'regalo_fisico',
    categoriaEspecial: 'regalo',
    etiquetaEspecial: 'Regalo misterioso',
    pistaUbicacion:
      'Busca detrás de los abrigos en el rincón de mi cuarto. Ahí espera un regalito. Si por alguna razón no está ahí, revisa en la cajuela del carro :)',
    pistaExtra: 'Pista extra: Está envuelto con algún empaque y posiblemente algún moño.',
  },
  {
   dia: 13,
    titulo: 'Rasca y gana algo que te quité el otro día',
    subtitulo: 'No lo borré solo cambió de día',
    interaccion: 'rasca_gana',
    categoriaEspecial: 'normal',
    premioRasca: 'Masaje para el desestrés despues de este cuatri',
    detalleRasca: 'Recuerda canjearlo cuando gustes, al igual que todos tus otros regalos.',
  },
  {
    dia: 14,
    titulo: 'Pista secreta: Mis manos las envuelven, pero con esté frío no es suficiente',
    subtitulo: 'Segundo tesoro escondido',
    interaccion: 'regalo_fisico',
    categoriaEspecial: 'regalo',
    etiquetaEspecial: 'Regalo misterioso',
    pistaUbicacion:
      'Abre el cajoncito del carro, si no está el regalo ahí, seguramente está debajo de mi almohada.',
    pistaExtra: 'Pista extra: Si ves un sobre pequeño con tu nombre, estás justo en el lugar.', 
  },
  {
    dia: 15,
    titulo: 'Mitad de mes contigo',
    subtitulo: 'y quince días para cerrar el año',
    interaccion: 'mensaje',
    categoriaEspecial: 'normal',
    foto: imgDia15,
    pieFoto: '15 de diciembre · Yo quiero unos esquites como los de hace un año ＞︿＜ ',
    carta:
      'Mi vida presiosa, ya llegamos a la mitad del calendario!!! . Me emociona pensar que lo mejor de este mes todavía viene en camino y que este próximo año nuevo contigo se volverá una historia aún más bonita. Se lo mucho que te has esforzado y obvio que te mereces todo el reconocimiento a tu esfuerzo, me siento agradecido de tener a la novia más chambeadora del mundo. Recuerda ir canjeando cupones :( para que no se me junten las prisas xd, para eso son ya solo es canjear y ya, Muchas sorpresas ya te están esperando. Así que dimelo antes de que termine el año ok?... Te amo. )',
  },
  {
    dia: 16,
    titulo: 'Vale por comida hecha por mí',
    subtitulo: 'Menú de hasta 2 tiempos en casa',
    interaccion: 'cupon',
    categoriaEspecial: 'normal',
    codigoCupon: 'CHEF-16',
    validezCupon: 'Válido previa reservación con un abrazo',
    descripcionCupon:
      'Tú te sientas con una copa en la mano, me pasas los trastes que ocupe y yo preparo tu platillo favorito de principio a fin y lavo la mitad de todos los platos. No te pases de lanza con la receta ヽ(￣ω￣(￣ω￣〃)ゝ.',
    mensajeWhatsapp: '¡Canjeo mi cupón del Día 16! Hoy cocinas tú, chef.',
  },
  {
    dia: 17,
    titulo: 'Flores de nieve para este invierno ❄️',
    subtitulo: 'Porque contigo hasta los días fríos de diciembre se sienten cálidos',
    interaccion: 'musica',
    categoriaEspecial: 'normal',
    cancionTitulo: 'Snow Flower (feat. Peakboy)',
    cancionArtista: 'V (BTS) 💜',
    letraDestacada:
      '“Christmas without you would just not be Christmas at all…” — En esta temporada fría, tu llegada a mi vida es ese calorcito que derrite cualquier día gris y hace que cada instante juntos sea todavía más especial. Te amo 💜',
    enlaceMusica: 'https://music.youtube.com/watch?v=geQOmJDvuRE&si=YVXNxAlmEBh2CFHQ&drli=1',
    plataformaMusica: 'YouTube',
  },
  {
    dia: 18,
    titulo: 'Rasca tu deseo de hoy',
    subtitulo: 'Limpia el dorado para verlo',
    interaccion: 'rasca_gana',
    categoriaEspecial: 'normal',
    premioRasca: 'Comodín: Tu decides para que vale',
    detalleRasca: 'Solo se puede una vez y tienes hasta el día 20 de diciembre de este año.',
  },
  {
    dia: 19,
    titulo: 'Fotos que aún no tomamos',
    subtitulo: 'Pequeño recuerdo de invierno',
    interaccion: 'mensaje',
    categoriaEspecial: 'normal',
    foto: imgDia19,
    pieFoto: 'Promesa de más paseos nocturnos',
    carta:
      'Mi vida, me gustaría que sigamos coleccionando momentos sencillos: caminatas con las manos en los bolsillos, risas en cualquier lugar, conversaciones largas cuando todos ya están dormidos... Cosas random xd. Sé que aún te debo muchas cosas que te he dicho pero no he hecho, las haré  muy pronto, además, si algún día no importa cuando, quieres salir o hacer algo, avisame, no importa que sea, mientras sea contigo.',
  },
  {
    dia: 20,
    titulo: 'Vale por día de compras',
    subtitulo: 'Ir a cualquier centro comercial de tu elección juntos :3',
    interaccion: 'cupon',
    categoriaEspecial: 'normal',
    codigoCupon: 'JUEGOS-20',
    validezCupon: 'Valido estos últimos días de descanso,',
    descripcionCupon:
      'No es necesario comprar cosas, pero la idea es ir a turistear un día, siempre he querido hacer cosas así, y si sale algún otro plan pues lo hacemos y al final vamos por un helado :3.',
    mensajeWhatsapp: '¡Día 20 canjeado! Prepárate para nuestro día como turistas.',
  },
  {
    dia: 21,
    titulo: 'Nuestro siguiente capítulo 💜',
    subtitulo: 'Gracias por caminar este año a mi lado',
    interaccion: 'musica',
    categoriaEspecial: 'normal',
    cancionTitulo: 'Take Two',
    cancionArtista: 'BTS 💜',
    letraDestacada:
      '“Yeah, we never felt so right when I got you by my side…” — Porque esta canción habla de agradecer todo lo vivido y empezar el siguiente capítulo junto a tí, de tu mano. Contigo quiero seguir coleccionando años, risas, llantos, ENOJOS ... y recuerdos sin miedo a soñar en grande. Gracias por ser mi luz en los días grises, no me cansaré de decir lo mucho que te amo y lo mucho que daría por verte feliz cada día de mi vida, vamos por nuestro Take Two mi vida. Te amo chaparrrita 💜',
    enlaceMusica: 'https://music.youtube.com/watch?v=lwAHfOhOONw',
    plataformaMusica: 'YouTube',
  },
  {
    dia: 22,
    titulo: 'Comodín de deseo especial',
    subtitulo: 'Rasca y pide eso que siempre has querido hacer',
    interaccion: 'rasca_gana',
    categoriaEspecial: 'normal',
    premioRasca: 'Comodín: algo que siempre hayas querido hacer',
    detalleRasca:
      'Tú decides qué es, cuándo y cómo: un plan, una cita, un lugar o una locura pendiente. Un mimo para concentirte antes de estas fiestas ❤️.',
  },
  {
    dia: 23,
    titulo: 'Víspera de Nochebuena',
    subtitulo: 'A un suspiro del 24',
    interaccion: 'cupon',
    categoriaEspecial: 'normal',
    codigoCupon: 'VISPERA-23',
    validezCupon: 'Válido hoy o mañana por la mañana',
    descripcionCupon:
      'Vale por ir juntos a hacer compras de panico para esta víspera y preparar la mesa sin estrés.',
    mensajeWhatsapp: '¡Cupón del Día 23 listo! Vamos por pan calientito y cositas para Nochebuena.',
  },
  {
    dia: 24,
    titulo: 'Nochebuena juntos',
    subtitulo: 'Velas, mesa puesta y gratitud',
    interaccion: 'mensaje',
    categoriaEspecial: 'evento',
    etiquetaEspecial: 'Nochebuena',
    foto: imgNochebuenaMesa,
    pieFoto: '24 de diciembre · Nuestra mesa iluminada',
    carta:
      'Feliz Nochebuena, mi amor. De todo lo que agradezco este año, tenerte frente a mí esta noche es el regalo más grande. Que nunca nos falten motivos para brindar, mirarnos con calma y celebrar la vida juntos.',
  },
  {
    dia: 25,
    titulo: 'Mañana de Navidad',
    subtitulo: 'Corre a buscar tu regalo debajo del árbol',
    interaccion: 'regalo_fisico',
    categoriaEspecial: 'evento',
    etiquetaEspecial: 'Navidad',
    pistaUbicacion:
      '¡Feliz Navidad! Mira detrás de las ramas más bajas del árbol, justo donde se esconde la caja envuelta con listón dorado y una tarjeta escrita a mano.',
    pistaExtra: 'Pista extra: Lleva tu nombre en el frente y está pensada para nuestras próximas aventuras.',
  },
  {
    dia: 26,
    titulo: 'Cupón oficial para una tardecita de caminata',
    subtitulo: 'Tardecita despues de fiestas navideñas',
    interaccion: 'cupon',
    categoriaEspecial: 'normal',
    codigoCupon: 'TARDESCAN-26',
    validezCupon: 'Válido una tarde de las que queden',
    descripcionCupon:
      'Permiso oficial para pasar la tarde juntos y despues un descansito',
    mensajeWhatsapp: '¡Canjeo el Día 26! Hoy es día oficial de tardecita y descanso.',
  },
  {
    dia: 27,
    titulo: 'Dulces sueños contigo 💜',
    subtitulo: 'Una canción suave para cerrar el día pensando en ti',
    interaccion: 'musica',
    categoriaEspecial: 'normal',
    cancionTitulo: 'Sweet Dreams (feat. Miguel)',
    cancionArtista: 'j-hope (BTS) 💜',
    letraDestacada:
      '“I just wanna love you like that…” — Porque estar contigo se siente justo así: un sueño bonito del que no quiero despertar. Quiero seguir cuidándote, consintiéndote y recordándote todos los días cuánto te amo. Sweet Dreams, mi vida 💜. Gracias por escuchar estas canciones que te he dedicado, quisiera dedicarte infinitas canciones pero, recuerda que la play list que hice fue pensando en tí, te dedicaré una y mil canciones siempre. Te amo. :3',
    enlaceMusica: 'https://music.youtube.com/watch?v=EC7lohjEnO0&list=RDAMVMEC7lohjEnO0',
    plataformaMusica: 'YouTube',
  },
  {
    dia: 28,
    titulo: '(￣y▽￣)╭ Ohohoho.....',
    subtitulo: 'Un día como hoy, hace un año',
    interaccion: 'mensaje',
    categoriaEspecial: 'normal',
    foto: imgDia28,
    pieFoto: 'Recuerdo perfectamente el mechón que te cortaste',
    carta:
      'Miro atrás estos meses y me doy cuenta de cuánto crecimos juntos. Incluso en días súper difíciles y estresantes supimos encontrarnos la mano. Me siento muy afortunado de empezar otro ciclo contigo. Y... ya poco más de un año de volver a hablarnos y un año desde ese "no eres tu soy yo" tuyo xd, que aún recuerdo y ahora solamente digo "No que no? xd". Mi vida, gracias por todo este tiempo y sobre todo gracias por darme la oportunidad de estar en tu vida y confiar en mí. Vienen etapas maaas difíciles (encontrar chamba). Pero ten por seguro que sin importar lo que venga, te apoyaré y estaré contigo pase lo que pase. Estoy muy feliz de tenerte en mi vida. Te amo',
  },
  {
    dia: 29,
    titulo: 'Rasca un recuerdo del futuro',
    subtitulo: '¿Qué planeamos para el próximo año?',
    interaccion: 'rasca_gana',
    categoriaEspecial: 'normal',
    premioRasca: 'Planeación de nuestra primera escapada del año nuevo',
    detalleRasca: 'Esta noche elegimos destino en el mapa y empezamos a soñar las fechas.',
  },
  {
    dia: 30,
    titulo: 'Antesala de Año Nuevo',
    subtitulo: 'Ritual íntimo para despedir el año',
    interaccion: 'cupon',
    categoriaEspecial: 'evento',
    etiquetaEspecial: 'Pre-Año Nuevo',
    codigoCupon: 'RITUAL-30',
    validezCupon: 'Válido la noche del 30 de diciembre',
    descripcionCupon:
      'Vale por una cita solo para nosotros dos antes del bullicio del 31: escribimos tres deseos compartidos para el año que viene y brindamos por ellos.',
    mensajeWhatsapp: '¡Canjeo el cupón del Día 30! Listo para nuestro ritual de Pre-Año Nuevo.',
  },
  {
    dia: 31,
    titulo: '¡Feliz Fin de Año, mi amor!',
    subtitulo: 'Por otros doce meses tomados de la mano',
    interaccion: 'mensaje',
    categoriaEspecial: 'evento',
    etiquetaEspecial: 'Fin de Año',
    foto: imgFoto45,
    pieFoto: '31 de diciembre · Nuestro último brindis del año',
    carta:
      'Llegamos al día 31. Gracias por cada risa, cada abrazo y cada instante de este diciembre inolvidable. Gracias por este mes, por ser mi razón para despertar cada día, espero te haya gustado esto. Cuando den las doce campanadas, mi único deseo es seguir escribiendo contigo cada página del año que empieza.',
    enlaceEspecial: 'https://mikee0102.github.io/Re-View/',
    enlaceEspecialTexto: 'Abrir tu último regalo',
    enlaceEspecialDescripcion:
      'Te preparé una última sorpresa especial para despedir este año juntos.',
  },
];
