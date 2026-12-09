// POST /api/uploads
// recibe un archivo de imagen y devuelve la direccion publica donde quedo guardado
// el que llama despues manda esa direccion en el campo img del evento o foto del profesor
const subir = (req, res) => {
    // si multer no dejo nada en req.file es porque no vino ningun archivo
    if (!req.file) {
        return res.status(400).json({ message: "No se recibio ninguna imagen" })
    }

    // armo la direccion completa para que el front la pueda usar tal cual en un <img src>
    // el front corre en otro puerto, asi que una ruta relativa no le serviria
    const base = process.env.PUBLIC_URL || `http://localhost:${process.env.PORT || 3333}`
    const url = `${base}/uploads/${req.file.filename}`

    res.status(201).json({
        url,
        nombre: req.file.filename,
        tamanio: req.file.size
    })
}

export { subir }
