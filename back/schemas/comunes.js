import z from "zod"

// las secciones validas de un evento
// las comparten el esquema, el filtro del listado y el select del formulario
export const SECCIONES = [
    "torneos",
    "examenes",
    "seminarios",
    "exhibiciones",
    "entrenamientos"
]

// un ObjectId de mongo son 24 caracteres hexadecimales
export const FORMATO_ID = /^[0-9a-fA-F]{24}$/

// las imagenes ya no se guardan adentro de la base de datos
// el archivo se sube aparte a POST /api/uploads, que lo deja en el disco
// y devuelve su direccion: eso es lo unico que llega hasta aca
//
// antes esto tambien aceptaba data:image/...;base64,... y por eso la base
// terminaba llena de imagenes convertidas a texto. ahora se rechaza a proposito
export const imagenSchema = z.string("La imagen es requerida")
    .regex(/^https?:\/\//, "La imagen tiene que ser una direccion http, subila primero")

// el id de mongo llega como texto desde la url o el formulario
export const idSchema = z.string("Tenes que elegir un profesor")
    .regex(FORMATO_ID, "El identificador no es valido")
