import multer from "multer"
import { v2 as cloudinary } from "cloudinary"

// ============================================================
// este es el unico archivo que sabe donde se guardan las imagenes
// el resto del backend solo recibe una direccion y la guarda como texto
//
// antes esto escribia en una carpeta del servidor, pero los hosting
// gratuitos borran el disco cada vez que el servicio se reinicia,
// asi que las imagenes subidas se perdian solas
// ============================================================

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
})

// todas las imagenes del proyecto van a esta carpeta dentro de cloudinary,
// asi no se mezclan con las de otros proyectos de la misma cuenta
const CARPETA = "taekwondo-eventos"

const TIPOS_PERMITIDOS = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]

// cinco megas es mas que suficiente para la foto de un evento
const TAMANIO_MAXIMO = 5 * 1024 * 1024

const filtro = (req, archivo, cb) => {
    if (TIPOS_PERMITIDOS.includes(archivo.mimetype)) {
        cb(null, true)
    } else {
        cb(new Error("Solo se permiten imagenes jpg, png, webp, gif o avif"))
    }
}

// memoryStorage: el archivo nunca toca el disco del servidor
// queda en memoria el rato que tarda en viajar a cloudinary
// por eso el limite de tamanio es importante, si no cualquiera podria llenar la ram
const subirImagen = multer({
    storage: multer.memoryStorage(),
    fileFilter: filtro,
    limits: { fileSize: TAMANIO_MAXIMO }
}).single("imagen")

// manda el archivo a cloudinary y devuelve la direccion donde quedo
//
// uso upload_stream y no upload porque lo que tengo es un buffer en memoria,
// no la ruta de un archivo en el disco. upload_stream no devuelve promesa,
// avisa por callback, asi que lo envuelvo para poder usarlo con await
export function guardarEnStorage(buffer) {
    return new Promise((resolve, reject) => {
        const envio = cloudinary.uploader.upload_stream(
            { folder: CARPETA, resource_type: "image" },
            (error, resultado) => {
                if (error) return reject(error)
                resolve(resultado)
            }
        )

        envio.end(buffer)
    })
}

// multer avisa de sus errores tirando una excepcion, no con el next(err) de siempre
// este wrapper los traduce a respuestas json con el codigo que corresponde
export function subirImagenConErrores(req, res, next) {
    subirImagen(req, res, (error) => {
        if (!error) return next()

        if (error.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({ message: "La imagen no puede superar los 5 MB" })
        }

        res.status(400).json({ message: error.message || "No se pudo subir la imagen" })
    })
}

// aviso temprano si falta configurar las credenciales
// es mejor enterarse al arrancar que cuando alguien intenta subir una foto
export function hayStorageConfigurado() {
    return Boolean(
        process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET
    )
}
