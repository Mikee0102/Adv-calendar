# Security Specification (`progreso_dias`)

## 1. Data Invariants
1. Only document IDs `"1"` through `"31"` are valid inside `progreso_dias/{dayId}`.
2. Document field `dia` must be an integer matching `dayId` (`1 <= dia <= 31`) and is immutable after creation.
3. Only whitelisted keys (`dia`, `abierto`, `canjeado`, `fechaCanje`, `reaccion`, `nota`, `updatedAt`) may ever exist on a document; shadow/ghost fields are denied.
4. Once `abierto` is `true`, it cannot revert to `false`. Resetting `canjeado` to `false` (admin coupon reactivation) requires `fechaCanje` to be `null` or absent.
5. `reaccion` must belong to the fixed emoji allowlist `['', '💜', '🥺', '😍', '😂', '🔥', '🎟️']`.
6. `nota`, when non-null, must be a map containing strictly `['texto', 'fecha']` with bounded string lengths (`texto <= 2000`, `fecha <= 64`); `null` is allowed to clear a note from the admin panel.
7. `updatedAt` must equal `request.time` (server timestamp) on both `create` and `update`.
8. Deletes and access to any unmodeled collection are denied by default.

## 2. Dirty Dozen Payloads (Expected: PERMISSION_DENIED)
1. Shadow field injection on create: `{ "dia": 1, "abierto": true, "isAdmin": true, "updatedAt": "<server>" }`
2. Invalid document ID (`progreso_dias/32` or `progreso_dias/abc`)
3. Mismatched `dia` field (`progreso_dias/5` with `{ "dia": 6, ... }`)
4. Oversized `nota.texto` (> 2000 characters)
5. Extra ghost field inside `nota` (`{ "texto": "hi", "fecha": "now", "hacked": true }`)
6. Unapproved emoji or script string in `reaccion` (`"<script>"`)
7. Client-forged `updatedAt` timestamp (`new Date("2020-01-01")`)
8. Type poisoning (`abierto: "true"`, `dia: "1"`, `canjeado: 1`)
9. Mutating `dia` during an update (`affectedKeys` includes `dia`)
10. Reverting `abierto: false` after `abierto: true`
11. Reverting `canjeado: false` while keeping a non-null `fechaCanje` string
12. Delete request on `progreso_dias/1` or write to an undeclared collection `/users/1`
