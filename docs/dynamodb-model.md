# DynamoDB — Modelo de datos

### single-table design

DynamoDB no soporta joins entre tablas ni consultas relacionales.
Para modelar datos relacionados (usuario, tokens, colecciones, items)
sin tener que hacer múltiples requests y componerlos en aplicación, se
optó por una única tabla donde todas las entidades conviven bajo el
mismo particionamiento.

Beneficios principales:

- **Co-locación física.** Todos los datos de un usuario comparten el
  mismo PK (`USER#<userId>`). Una consulta como "tráeme este usuario,
  sus colecciones y sus tokens" puede resolverse con una sola lectura
  o con querys secuenciales sobre la misma partición, sin saltar entre
  tablas.
- **Sin migraciones.** Agregar un nuevo tipo de entidad solo requiere
  definir un nuevo prefijo en la SK. No hay que crear tablas nuevas,
  ejecutar migrations ni lidiar con schemas rígidos.
- **Costo equivalente.** Con PAY_PER_REQUEST, tener una tabla o varias
  no cambia el costo por operación. La diferencia es puramente
  arquitectónica.
- **Consistencia operativa.** PK/SK + prefijos es un patrón predecible.
  Una vez que se entiende, cualquier nueva entidad se modela igual.

### Lógica del modelado

#### Clave primaria

La tabla usa una clave primaria compuesta por dos atributos de tipo
string: PK (hash/partition key) y SK (range/sort key).

- PK agrupa datos relacionados (todos los datos de un usuario).
- SK ordena y diferencia los datos dentro de esa partición mediante
  prefijos que identifican el tipo de entidad.

#### Prefijos en SK

Cada entidad usa un prefijo único para evitar colisiones y permitir
consultas por tipo:

| Entidad           | Prefijo SK    |
| ----------------- | ------------- |
| Usuario           | `METADATA`    |
| Token             | `TOKEN#`      |
| Colección         | `COLLECTION#` |
| Item de colección | `CITEM#`      |

Listar todas las colecciones de un usuario, por ejemplo, se resuelve
con un query sobre el PK del usuario filtrando por SK que empiece con
`COLLECTION#`.

#### Índices secundarios (GSI)

Tres GSIs complementan la clave primaria para consultas que no siguen
el patrón jerárquico por usuario:

- **GSI1 (email).** Permite buscar un usuario por email sin conocer su
  ID. Es el acceso pattern del login.
- **GSI2 (token hash).** Permite buscar un refresh token por su hash
  SHA-256 sin saber a qué usuario pertenece. Es necesario porque en el
  flujo de refresh el servidor recibe solo el token plano.
- **GSI3 (NASA ID).** Definido y poblado al crear items, pero sin
  consultas en código actualmente. Para no extender el proyecto, se decidió omitirlo.

#### Token hash

Los refresh tokens se almacenan como SHA-256. El valor plano (un UUID)
se devuelve al cliente y funciona como secreto. La base de datos nunca
ve el token original.

#### Conditional writes

Toda operación de creación usa `attribute_not_exists(PK)` para evitar
sobrescrituras accidentales. Las eliminaciones y actualizaciones usan
`attribute_exists(PK)` para garantizar que el registro existe.

#### Límite de tokens

Cada usuario puede tener hasta 5 refresh tokens activos. Al crear uno
nuevo cuando ya hay 5, la aplicación elimina el más antiguo antes de
insertar. La expiración se verifica en código contra `expiresAt`.

### Patrones de acceso

- Usuario por ID
- Usuario por email (GSI1)
- Tokens de un usuario
- Token por hash (GSI2)
- Colección por ID
- Colecciones de un usuario
- Items de una colección (con paginación)
- Item por ID compuesto
- Items por NASA ID (GSI3, reservado sin uso actual)
- Incrementar contador de items de una colección
- Actualizar tags de un item
- Eliminar todos los items de una colección
- Crear, actualizar y eliminar colección
- Crear, consumir y eliminar refresh tokens
- Eliminar todos los tokens de un usuario (logout completo)
