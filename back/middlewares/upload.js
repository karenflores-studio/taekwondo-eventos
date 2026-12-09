import multer from "multer"
import fs from "fs"
import path from "path"

// aca se guardan los archivos que suben los administradores
// es la carpeta que express publica como estatica en main.js
const CARPETA_SUBIDAS = path.join(import.meta.dirname, "..", "public", "uploads")

// si la carpeta no existe la creo al arrancar
// pasa siempre que alguien clona el repo, porque git no versiona carpetas vacias
fs.mkdirSync(CARPETA_SUBIDAS, { recursive: true })

// los unicos tipos de archivo que acepto
const TIPOS_PERMITIDOS = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]

// cinco megas es mas que suficiente para una foto de un evento
const TAMANIO_MAXIMO = 5 * 1024 * 1024

// le digo a multer donde dejar el archivo y con que nombre
const almacenamiento = multer.diskStorage({
    destination: (req, archivo, cb) => cb(null, CARPETA_SUBIDAS),

    filename: (req, archivo, cb) => {
        // nunca uso el nombre original tal cual: dos personas pueden subir "foto.jpg"
        // y el segundo pisaria al primero. ademas el nombre original puede traer
        // caracteres raros o intentar escaparse de la carpeta con ../
        const extension = path.extname(archivo.originalname).toLowerCase()
        const unico = Date.now() + "-" + Math.round(Math.random() * 1e9)

        cb(null, unico + extension)
    }
})

// filtro que corre antes de escribir el archivo en el disco
const filtro = (req, archivo, cb) => {
    if (TIPOS_PERMITIDOS.includes(archivo.mimetype)) {
        cb(null, true)
    } else {
        cb(new Error("Solo se permiten imagenes jpg, png, webp, gif o avif"))
    }
}

// el middleware listo para usar en la ruta
// single("imagen") significa que espero un solo archivo en el campo "imagen"
export const subirImagen = multer({
    storage: almacenamiento,
    fileFilter: filtro,
    limits: { fileSize: TAMANIO_MAXIMO }
}).single("imagen")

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

export { CARPETA_SUBIDAS }
