# Taekwondo Eventos

Aplicación fullstack **MERN** para administrar la cartelera de eventos de un club de taekwondo: torneos, exámenes, seminarios, exhibiciones y entrenamientos. Cada evento está a cargo de un profesor.

Según el rol con el que se entra, la aplicación muestra una cosa u otra: un usuario común ve la cartelera, y un administrador además puede dar de alta, modificar y eliminar eventos y profesores.

**Final — Aplicaciones Híbridas**
Tecnicatura Superior en Diseño y Programación Web · Escuela Da Vinci · 2026
Alumnas: **Karen Apaza** y **Tatiana Machado**

---

## 🔗 Verlo publicado

No hace falta instalar nada: la aplicación está online.

### 👉 https://taekwondo-eventos.vercel.app

> ⏳ **La primera carga puede tardar unos 40 segundos.** El backend está en el plan gratuito de Render, que apaga el servicio tras 15 minutos sin uso y lo vuelve a encender cuando llega un pedido. Después responde normal.

---

## 🔑 Cuentas para probar

La base ya tiene datos cargados (eventos, profesores y usuarios). **No hay que ejecutar ningún script.**

Cada cuenta entra a una pantalla distinta:

| Rol | Email | Contraseña |
|---|---|---|
| 👩‍💼 **Administrador** | `demo.admin@chonghong.com` | `Demo.Admin2026` |
| 👤 **Usuario** | `demo.user@chonghong.com` | `Demo.User2026` |

**Con el administrador** se ve el BackOffice: las tablas de eventos y profesores, con los botones para crear, editar y borrar. Desde la tabla de profesores, el botón **Ver eventos** abre la lista de eventos de ese profesor.

**Con el usuario** se ve el FrontOffice: la cartelera de eventos en tarjetas, sin ninguna opción de administración.

> También se puede crear una cuenta desde **Registrarse**. Las cuentas nuevas nacen siempre con rol `user`: el rol `admin` se asigna a mano en la base, para que nadie pueda darse permisos de administrador por su cuenta.

---

## 💻 Levantarlo en una computadora

Hace falta **Node.js 20.12 o superior** y los dos archivos `.env`, que **se entregan por separado** porque tienen credenciales y no se suben al repositorio.

Son **dos terminales**, una para cada proyecto.

### Terminal 1 — el backend

```bash
cd back
npm install
```

Crear el archivo `back/.env` copiando `back/.env.example` y completando los valores:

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

Levantar la API:

```bash
npm run dev
```

Queda en **http://localhost:3333**. Al arrancar avisa por consola si se conectó a la base.

### Terminal 2 — el frontend

```bash
cd front
npm install
```

Crear el archivo `front/.env` con una sola línea:

```
VITE_API_URL=http://localhost:3333/api
```

Levantar la aplicación:

```bash
npm run dev
```

Abrir 👉 **http://localhost:5173** y entrar con cualquiera de las dos cuentas de arriba.

### Si algo no arranca

| Síntoma | Qué pasa |
|---|---|
| La API no conecta a la base | Falta `MONGO_URI` en `back/.env`, o la IP no está habilitada en MongoDB Atlas |
| El sitio carga pero no muestra datos | Falta `front/.env`, o el backend no está levantado en la otra terminal |
| Subir una imagen falla | Faltan las variables `CLOUDINARY_*`. La API arranca igual y lo avisa por consola |

---

## Stack

| | |
|---|---|
| **Backend** | Node.js · Express 5 · MongoDB |
| **Frontend** | React 19 · Vite · Bootstrap 5 |
| **Imágenes** | Cloudinary |
| **Publicado en** | Render (API) · Vercel (frontend) |

El backend es una **API REST** independiente; el frontend es una aplicación de React que la consume por HTTP. Son dos proyectos separados que se levantan por su cuenta.

La API publicada se puede consultar directamente: https://taekwondo-eventos.onrender.com/api/eventos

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
