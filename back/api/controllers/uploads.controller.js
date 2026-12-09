import { guardarEnStorage } from "../../middlewares/upload.js"

// POST /api/uploads
// recibe un archivo de imagen, lo manda al storage y devuelve su direccion
// el que llama despues usa esa direccion en el campo img de un evento
// o foto de un profesor
const subir = async (req, res) => {
    // si multer no dejo nada en req.file es porque no vino ningun archivo
    if (!req.file) {
        return res.status(400).json({ message: "No se recibio ninguna imagen" })
    }

    try {
        const resultado = await guardarEnStorage(req.file.buffer)

        res.status(201).json({
            url: resultado.secure_url,
            nombre: resultado.public_id,
            tamanio: resultado.bytes
        })
    } catch (error) {
        console.error("fallo la subida al storage:", error.message)
        res.status(500).json({ message: "No se pudo guardar la imagen" })
    }
}

export { subir }
