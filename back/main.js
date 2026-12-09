import express from "express"
import cors from "cors"
import path from "path"
import { cliente } from "./services/mongo.service.js"

// rutas de la api rest, es la interfaz principal del backend
import eventosApiRoutes from "./api/routes/eventos.routes.js"
import profesoresApiRoutes from "./api/routes/profesores.routes.js"
import usersApiRoutes from "./api/routes/user.routes.js"
import uploadsApiRoutes from "./api/routes/uploads.routes.js"

const app = express()
const PORT = process.env.PORT || 3333

// dejo pasar los pedidos del front de react, que corre en otro puerto
app.use(cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173"
}))

// el front manda json con los datos del evento
// el limite ahora es chico a proposito: las imagenes ya no viajan adentro del json,
// se suben aparte como archivo y lo unico que se guarda es su direccion
app.use(express.json({ limit: "100kb" }))

// publico la carpeta public tal cual esta en el disco
// gracias a esto una imagen guardada en public/uploads/foto.jpg
// se puede pedir desde el navegador como http://localhost:3333/uploads/foto.jpg
app.use(express.static(path.join(import.meta.dirname, "public")))

app.use(eventosApiRoutes)
app.use(profesoresApiRoutes)
app.use(usersApiRoutes)
app.use(uploadsApiRoutes)

// este backend es solo una api rest: todo lo que no matcheo no existe
app.use((req, res) => {
    res.status(404).json({ message: "Endpoint no encontrado" })
})

// me conecto a la base antes de levantar el servidor
// si la conexion falla no tiene sentido aceptar pedidos
cliente.connect()
    .then(() => {
        console.log("mongodb conectado - base:", process.env.DB_NAME)
        app.listen(PORT, () => console.log(`api funcionando en http://localhost:${PORT}`))
    })
    .catch(error => {
        console.error("no se pudo conectar a mongodb:", error.message)
        process.exit(1)
    })
