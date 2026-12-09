// script de una sola vez
// pasa las imagenes que estaban guardadas como base64 adentro de mongo
// a archivos reales en public/uploads, y deja en la base solo la direccion
//
// se corre con:  npm run migrar:imagenes
//
// antes de tocar nada guarda una copia completa de las dos colecciones,
// asi se puede volver atras si algo sale mal

import dns from "dns"
import fs from "fs"
import path from "path"
import { MongoClient } from "mongodb"

if (process.env.DNS_SERVERS) {
    dns.setServers(process.env.DNS_SERVERS.split(","))
}

const CARPETA_SUBIDAS = path.join(import.meta.dirname, "..", "public", "uploads")
const CARPETA_BACKUP = path.join(import.meta.dirname, "..", "..", "..", "backup-imagenes-base64")

const BASE_PUBLICA = process.env.PUBLIC_URL || `http://localhost:${process.env.PORT || 3333}`

// que coleccion tiene la imagen en que campo
const A_MIGRAR = [
    { coleccion: "eventos", campo: "img" },
    { coleccion: "profesores", campo: "foto" }
]

// del encabezado data:image/png;base64 saco la extension del archivo
const EXTENSIONES = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
    "image/avif": ".avif",
    "image/svg+xml": ".svg"
}

function kb(bytes) {
    return (bytes / 1024).toFixed(1) + " KB"
}

const cliente = new MongoClient(process.env.MONGO_URI)

try {
    await cliente.connect()
    const db = cliente.db(process.env.DB_NAME)

    fs.mkdirSync(CARPETA_SUBIDAS, { recursive: true })
    fs.mkdirSync(CARPETA_BACKUP, { recursive: true })

    const sello = new Date().toISOString().replace(/[:.]/g, "-")

    let archivosEscritos = 0
    let bytesLiberados = 0

    for (const { coleccion, campo } of A_MIGRAR) {
        const documentos = await db.collection(coleccion).find().toArray()

        // copia de seguridad antes de modificar
        const rutaBackup = path.join(CARPETA_BACKUP, `${coleccion}-${sello}.json`)
        fs.writeFileSync(rutaBackup, JSON.stringify(documentos, null, 2), "utf-8")
        console.log(`backup de ${coleccion}: ${rutaBackup}`)

        for (const documento of documentos) {
            const valor = documento[campo]

            // si no es base64 ya esta migrado o siempre fue una url
            if (typeof valor !== "string" || !valor.startsWith("data:")) continue

            const coma = valor.indexOf(",")
            const encabezado = valor.slice(5, coma)          // image/png;base64
            const tipo = encabezado.split(";")[0]            // image/png
            const extension = EXTENSIONES[tipo] || ".bin"

            // el texto base64 vuelve a ser los bytes originales de la imagen
            const bytes = Buffer.from(valor.slice(coma + 1), "base64")

            const nombre = `${coleccion}-${documento._id}${extension}`
            fs.writeFileSync(path.join(CARPETA_SUBIDAS, nombre), bytes)

            const url = `${BASE_PUBLICA}/uploads/${nombre}`

            await db.collection(coleccion).updateOne(
                { _id: documento._id },
                { $set: { [campo]: url } }
            )

            archivosEscritos++
            bytesLiberados += valor.length - url.length

            console.log(`  ${nombre}  ${kb(valor.length)} en base -> ${kb(bytes.length)} en disco`)
        }
    }

    console.log("")
    console.log(`listo: ${archivosEscritos} imagenes migradas`)
    console.log(`la base adelgazo ${kb(bytesLiberados)}`)
} catch (error) {
    console.error("fallo la migracion:", error.message)
    process.exitCode = 1
} finally {
    await cliente.close()
}
