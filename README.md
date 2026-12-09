# Taekwondo Eventos

Aplicación fullstack **MERN** para administrar y consultar la cartelera de eventos de un club de taekwondo: torneos, exámenes, seminarios, exhibiciones y entrenamientos.

Cada evento está a cargo de un profesor, y según el rol con el que se entra la aplicación muestra una cosa u otra: un usuario común ve la cartelera, y un administrador además puede dar de alta, modificar y eliminar eventos y profesores.

**Parcial 2 — Aplicaciones Híbridas**
Tecnicatura Superior en Diseño y Programación Web · Escuela Da Vinci · 2026
Alumna: **Karen Apaza Flores**

---

## Probar la aplicación publicada

| | |
|---|---|
| **Aplicación** | https://taekwondo-eventos.vercel.app |
| **API** | https://taekwondo-eventos.onrender.com/api/eventos |

Para entrar se puede usar cualquiera de estas dos cuentas, que muestran pantallas distintas:

| Rol | Email | Contraseña | Qué ve |
|---|---|---|---|
| **Administrador** | `demo.admin@chonghong.com` | `Demo.Admin2026` | El BackOffice completo: tabla de eventos y de profesores, con alta, edición y baja |
| **Usuario** | `demo.user@chonghong.com` | `Demo.User2026` | El FrontOffice: la cartelera de eventos en tarjetas, sin opciones de administración |

> **La primera carga puede tardar unos 40 segundos.** El backend está en el plan gratuito de Render, que apaga el servicio después de 15 minutos sin tráfico y lo vuelve a encender cuando llega un pedido. A partir de ahí responde con normalidad.

---

## Stack

| | |
|---|---|
| **Backend** | Node.js · Express 5 · MongoDB |
| **Frontend** | React 19 · Vite · Bootstrap 5 |

El backend es una **API REST** independiente; el frontend es una aplicación de React que la consume por HTTP. Son dos proyectos separados que se levantan por su cuenta.

---

## Puesta en marcha

Requiere **Node.js 20.6 o superior** (los scripts usan la opción nativa `--env-file`).

Son dos terminales, una para cada proyecto.

### 1. Backend

```bash
cd back
npm install
```

Crear el archivo `.env` tomando como base `back/.env.example`:

```
MONGO_URI=<se entrega por separado>
DB_NAME=AH20232CP1
PORT=3333
JWT_SECRET=<se entrega por separado>
JWT_EXPIRES=2h
CORS_ORIGIN=http://localhost:5173
CLOUDINARY_CLOUD_NAME=<se entrega por separado>
CLOUDINARY_API_KEY=<se entrega por separado>
CLOUDINARY_API_SECRET=<se entrega por separado>
```

Las tres variables `CLOUDINARY_*` son las credenciales del storage de imágenes. Sin ellas la API arranca igual y avisa por consola, pero subir una imagen falla.

Levantar la API:

```bash
npm run dev
```

Queda en **http://localhost:3333**. Al arrancar avisa por consola si se conectó a la base.

### 2. Frontend

```bash
cd front
npm install
```

Crear el archivo `.env` tomando como base `front/.env.example`:

```
VITE_API_URL=http://localhost:3333/api
```

Levantar la aplicación:

```bash
npm run dev
```

Abrir 👉 **http://localhost:5173**

> Los archivos `.env` no están versionados porque contienen credenciales. **Se entregan por separado**, junto con el link al repositorio.

---

## Usuarios para probar

La base ya tiene datos cargados (eventos, profesores y usuarios), así que no hace falta ejecutar ningún script.

| Rol | Email | Contraseña | Qué puede hacer |
|---|---|---|---|
| **Administrador** | `demo.admin@chonghong.com` | `Demo.Admin2026` | Ver la cartelera y el ABM completo de eventos y profesores |
| **Usuario** | `demo.user@chonghong.com` | `Demo.User2026` | Ver la cartelera y el detalle de cada evento |

También se puede crear una cuenta nueva desde **Registrarse**. Las cuentas que se crean desde el formulario nacen siempre con rol `user`: el rol `admin` se asigna a mano en la base, para que nadie pueda darse permisos de administrador por su cuenta.

---

## Modelo de datos

Base **`AH20232CP1`**, con tres colecciones.

### `users`

```js
{
  _id: ObjectId(),
  email: "demo.admin@chonghong.com",
  name: "Admin Demo",
  password: "$2b$10$...",   // hash de bcrypt, nunca la contraseña en claro
  rol: "admin"              // "admin" o "user"
}
```

### `eventos` — entidad principal

```js
{
  _id: ObjectId(),
  img: "https://res.cloudinary.com/.../torneo.jpg",  // la direccion, no la imagen
  nombre: "Copa de Campeones",
  seccion: "torneos",                  // torneos | examenes | seminarios | exhibiciones | entrenamientos
  descripcion: "Jornada deportiva...",
  lugar: "Club Deportivo San Martín",
  fecha: "2026-11-10",
  horario: "09:50",
  link: "https://...",                 // inscripción
  profesorId: ObjectId(),              // referencia al profesor
  eliminado: false                     // borrado lógico
}
```

### `profesores` — segunda entidad

```js
{
  _id: ObjectId(),
  foto: "https://res.cloudinary.com/.../profesor.png",
  nombre: "Natalia Ferreira",
  descripcion: "Especializada en entrenamiento físico..."
}
```

### Las imágenes

Las imágenes **no se guardan dentro de la base de datos**. El archivo se sube a `POST /api/uploads`, que lo manda a **Cloudinary** y devuelve la dirección donde quedó; en Mongo queda solo esa dirección.

Antes se guardaban convertidas a base64 dentro del propio documento, y eso traía tres problemas:

| | base64 en la base | archivo + URL |
|---|---|---|
| Peso de las dos colecciones | 354 KB | **2.9 KB** |
| Caché del navegador | imposible: la imagen es texto dentro de un JSON, se baja entera en cada pedido | la imagen se baja una vez y después responde `304 Not Modified` |
| Listado de eventos | arrastra todas las imágenes aunque solo se muestren miniaturas | manda solo direcciones |

Además base64 ocupa un 33% más que el archivo original, porque convierte cada 3 bytes en 4 caracteres de texto.

Los datos que ya existían se migraron con scripts de una sola vez, que guardaban una copia de seguridad de las colecciones antes de tocar nada. Una vez cumplida su función se quitaron del repositorio.

#### Por qué un servicio externo y no una carpeta del servidor

La primera versión guardaba los archivos en `back/public/uploads/` y los servía con `express.static`. Funciona perfecto en local, pero no sobrevive a un despliegue: los hosting gratuitos usan **disco efímero**, y además apagan el servicio tras unos minutos sin uso. Cada reinicio devuelve el disco a su estado original, así que toda imagen subida desde la aplicación desaparecía sola.

Por eso el archivo sale del servidor. Cloudinary además lo sirve por CDN y permite pedir la imagen redimensionada cambiando la URL, cosa que un archivo estático no da.

**Todo el conocimiento de dónde viven las imágenes está en un solo archivo, `back/middlewares/upload.js`.** El resto del backend solo recibe una dirección y la guarda como texto, así que cambiar de storage no toca ni el frontend, ni los controladores, ni el modelo de datos.

---

### La relación

Relación **1 a N por referencia**: un profesor dicta muchos eventos, y cada evento está a cargo de un solo profesor.

```
   profesores                          eventos
┌──────────────┐               ┌──────────────────────┐
│ _id: AAA     │◄──────────────│ profesorId: AAA      │  "Copa de Campeones"
│ nombre       │        ╲      └──────────────────────┘
│ foto         │         ╲     ┌──────────────────────┐
│ descripcion  │          ╲────│ profesorId: AAA      │  "Evaluación de Graduación"
└──────────────┘               └──────────────────────┘
      1                                   N
```

Se eligió **referenciar** y no embeber porque un profesor existe por sí mismo aunque todavía no tenga eventos asignados, y sus datos no se repiten en cada evento. La API expone esa relación en `GET /api/profesores/:id/eventos`, que en una sola respuesta devuelve `{ profesor, total, eventos }`.

La relación se puede recorrer en los dos sentidos desde la interfaz: en el detalle de un evento se ven los datos de su profesor, y en la lista de profesores el botón **Ver eventos** abre `/profesores/:id/eventos`, la pantalla que lista todos los eventos asignados a ese profesor.

Como protección de la integridad, **no se permite eliminar un profesor que tenga eventos asociados**: la API responde `409` para que esos eventos no queden apuntando a alguien que ya no existe.

**La relación se resuelve del lado del servidor.** El evento guarda únicamente el `profesorId`, pero al leerlo la API devuelve también los datos del profesor, unidos con `$lookup` (el equivalente al `JOIN` de SQL):

```js
db.collection("eventos").aggregate([
    { $match: filtro },
    {
        $lookup: {
            from: "profesores",        // de qué colección traigo
            localField: "profesorId",  // qué campo tengo yo
            foreignField: "_id",       // con cuál lo comparo del otro lado
            as: "profesor"             // dónde lo pego
        }
    },
    { $unwind: { path: "$profesor", preserveNullAndEmptyArrays: true } }
])
```

Antes el frontend hacía **dos viajes** al servidor para mostrar un detalle: uno para el evento y otro para el profesor. Ahora hace uno solo. En el listado la diferencia es mayor: mostrar el nombre del profesor en cada fila habría costado un pedido por fila (el problema **N+1**), y ahora no cuesta nada.

El listado trae el profesor resumido (`nombre` y `foto`) y el detalle lo trae completo, para no mandar la descripción de cada profesor repetida en todas las filas de la tabla.

---

## Estructura del proyecto

```
parcial2/
│
├── back/                          API REST
│   ├── api/
│   │   ├── controllers/           coordinan los pedidos y devuelven json
│   │   └── routes/                mapean url + verbo a cada controller
│   ├── services/                  - unica capa que habla con mongo
│   ├── middlewares/               autenticacion (jwt) y validacion (zod)
│   ├── schemas/                   esquemas de zod de cada entidad
│   ├── prueba.http                peticiones de ejemplo para probar la api
│   └── main.js                    punto de entrada
│
└── front/                         aplicación React
    └── src/
        ├── components/            Layout, Nav, ProtectedRoute y los de las tablas
        │   ├── eventos/           EventoFila
        │   └── profesores/        ProfesorFila
        ├── context/               SessionProvider: estado global de la sesión
        ├── hooks/                 useValidacion, hook propio de validación
        ├── pages/                 una carpeta por entidad
        ├── schemas/               esquemas de zod, espejo de los del backend
        ├── services/              - toda la comunicación con la API
        ├── estilo.css             paleta e identidad visual propia
        └── main.jsx               ruteo
```

### Separación de responsabilidades

**En el backend**, las rutas solo mapean URLs, los controllers coordinan y eligen el código de estado, los servicios son la única capa que habla con Mongo, y los middlewares resuelven autenticación y validación antes de que el pedido llegue al controller.

**En el frontend**, las páginas no saben que existe `fetch`: piden los datos a un servicio por entidad (`useApiEventos`, `useApiProfesores`, `useApiUsuarios`), que a su vez usa `api.service.js`, el único lugar donde se arma la petición HTTP y se adjunta el token.

```
páginas  →  services/  →  api.service.js  →  API REST
```

---

## Autenticación

1. **Registro** (`POST /api/users`): zod valida los datos, se verifica que el email no exista y la contraseña se guarda **hasheada con bcrypt** (nunca en claro).
2. **Login** (`POST /api/login`): se compara la contraseña con `bcrypt.compare` y, si coincide, se devuelve un **JWT** firmado con la clave del `.env` que incluye el email y el rol, con vencimiento de 2 horas.
3. **En el frontend** el token se guarda en el Context y en `localStorage`, y `api.service.js` lo adjunta en la cabecera `Authorization: Bearer ...` de cada pedido.
4. **En cada pedido protegido**, el middleware `validateToken` verifica la firma y el vencimiento, y `validateRol` chequea que el rol alcance.
5. **En las rutas del frontend**, `ProtectedRoute` impide entrar a una página escribiendo la URL: sin sesión redirige a `/login`, y con sesión pero sin el rol necesario redirige al inicio.

---

## API REST

Todas las respuestas son JSON. Base: `http://localhost:3333`

### Autenticación

| Método | Endpoint | Protegido | Descripción |
|---|---|---|---|
| `POST` | `/api/users` | — | Registro |
| `POST` | `/api/login` | — | Login, devuelve el token |

### Eventos

| Método | Endpoint | Protegido | Descripción |
|---|---|---|---|
| `GET` | `/api/eventos` | — | Lista todos con su profesor, acepta filtros |
| `GET` | `/api/eventos/:id` | — | Trae uno con su profesor |
| `POST` | `/api/eventos` | 🔒 admin | Crea |
| `PUT` | `/api/eventos/:id` | 🔒 admin | Modifica |
| `DELETE` | `/api/eventos/:id` | 🔒 admin | Elimina |

Filtros del listado, combinables:

```
GET /api/eventos?seccion=torneos
GET /api/eventos?profesor=<idDelProfesor>
GET /api/eventos?seccion=torneos&profesor=<idDelProfesor>
```

### Imágenes

| Método | Endpoint | Protegido | Descripción |
|---|---|---|---|
| `POST` | `/api/uploads` | 🔒 admin | Sube una imagen y devuelve su dirección |

Se envía como `multipart/form-data` con el archivo en el campo `imagen`. Acepta jpg, png, webp, gif y avif, hasta 5 MB. Responde:

```json
{ "url": "https://res.cloudinary.com/<cuenta>/image/upload/v17.../taekwondo-eventos/abc123.jpg" }
```

Esa `url` es la que después se manda en el campo `img` de un evento o `foto` de un profesor.

### Profesores

| Método | Endpoint | Protegido | Descripción |
|---|---|---|---|
| `GET` | `/api/profesores` | — | Lista todos |
| `GET` | `/api/profesores/:id` | — | Trae uno |
| `GET` | `/api/profesores/:id/eventos` | — | **Los eventos de ese profesor** |
| `POST` | `/api/profesores` | 🔒 admin | Crea |
| `PUT` | `/api/profesores/:id` | 🔒 admin | Modifica |
| `DELETE` | `/api/profesores/:id` | 🔒 admin | Elimina |

### Códigos de estado

| Código | Significado |
|---|---|
| `200` | Operación exitosa |
| `201` | Recurso creado |
| `400` | Datos inválidos — la respuesta trae el detalle |
| `401` | Falta el token o está vencido |
| `403` | El rol no alcanza para esa acción |
| `404` | El recurso no existe |
| `409` | Conflicto (por ejemplo, borrar un profesor con eventos) |
| `500` | Error del servidor |

Un `400` devuelve la lista completa de problemas:

```json
{
  "message": "Datos invalidos",
  "detalles": [
    "nombre: El nombre debe tener como minimo 3 caracteres",
    "link: El link de inscripcion tiene que ser una URL valida"
  ]
}
```

> El archivo `back/prueba.http` tiene peticiones de ejemplo listas para ejecutar con la extensión *REST Client* de VS Code.

---

## Validación de datos

Se valida **en los dos lados, con los mismos esquemas de zod**.

**En el backend** la validación es un middleware que corre antes del controller (`middlewares/eventos.validate.js`, `profesores.validate.js`, `users.validate.js`). Si algo está mal corta con un `400` y la lista de errores, y el controller nunca se ejecuta. Además, el middleware reemplaza el body por el resultado del esquema: si el cliente manda campos de más, no llegan a la base.

**En el frontend** la validación avisa antes de mandar el pedido:

- el formulario de registro usa **react-hook-form** con `zodResolver`, que muestra el error debajo de cada campo
- los formularios de eventos y profesores usan el hook propio **`useValidacion`**, que valida el objeto completo contra el esquema y muestra los mensajes arriba del formulario (el formulario incluye un archivo de imagen, que se maneja aparte del resto de los campos)

La validación del frontend es por comodidad de quien usa la aplicación: **la que realmente protege el sistema es la del backend**, porque los atributos `required` del HTML se saltean con cualquier cliente HTTP.

---

## Decisiones de implementación

**Credenciales fuera del código.** La cadena de conexión y la clave de firma de los JWT salen del `.env`. Antes la clave estaba escrita en dos archivos distintos, con el riesgo de cambiar uno y no el otro y que dejaran de validar todos los tokens.

**Los servicios se comparten.** La capa `services/` del backend no pertenece ni a la API ni a las vistas HTML: la usan las dos, así que no hay consultas duplicadas.

**Validación del formato de ObjectId** antes de consultar, porque el driver de Mongo lanza una excepción con ids mal formados y el pedido quedaría colgado.

**Manejo de errores.** Cada controller está envuelto en `try/catch`: el detalle se registra en la consola del servidor y al cliente se le devuelve un mensaje genérico, para no exponer rutas internas ni datos de conexión.

**El rol no viaja desde el cliente.** El registro siempre crea usuarios con rol `user`. En el backend el rol se lee del token firmado, y en el frontend también: `useRol()` decodifica el JWT con `jwt-decode` en lugar de leer el rol de `localStorage`. Si se leyera de ahí, cualquiera podría editarlo desde la consola del navegador y ver la interfaz de administrador.

**Sesión vencida.** Al abrir la aplicación se revisa la fecha de expiración del token guardado: si ya venció, no se restaura la sesión y se pide iniciar sesión de nuevo.

**Estados de carga.** Las listas manejan tres estados (`loading`, `ready`, `error`) con componentes separados, así se distingue "está cargando" de "no hay datos" y de "falló la consulta".

**Borrado lógico de eventos.** `DELETE /api/eventos/:id` no borra el documento: le pone `eliminado: true`. El evento desaparece del listado, de los filtros y de los eventos del profesor, y pedirlo por su id devuelve `404`, pero sigue en la base y se puede recuperar. Su imagen tampoco se borra del disco, justamente porque el evento es recuperable.

El filtro se escribe como `{ eliminado: { $ne: true } }` y no como `{ eliminado: false }`, para que también entren los documentos viejos que todavía no tienen el campo.

Un evento borrado **no bloquea** la eliminación de su profesor: `getEventosByProfesor` aplica el mismo filtro. Si no, un evento borrado hace meses dejaría a ese profesor imposible de eliminar para siempre.

Los **profesores sí se borran físicamente**, y es a propósito: solo se pueden eliminar cuando no tienen ningún evento asociado (si no, la API responde `409`), así que no hay nada que pueda quedar apuntando a un profesor inexistente.