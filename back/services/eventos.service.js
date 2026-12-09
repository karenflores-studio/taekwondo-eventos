import { ObjectId } from "mongodb"
import { db } from "./mongo.service.js"

// el evento guarda solo el profesorId: la relacion sigue siendo por referencia
// pero al leer traigo tambien los datos del profesor, resueltos por mongo
//
// esto es un $lookup, el equivalente al JOIN de sql:
//   from         de que coleccion traigo
//   localField   que campo tengo yo
//   foreignField con cual lo comparo del otro lado
//   as           donde lo pego en el resultado
//
// antes esto lo hacia el front, pidiendo el profesor en un segundo viaje al servidor
function etapasProfesor(campos) {
    return [
        {
            $lookup: {
                from: "profesores",
                localField: "profesorId",
                foreignField: "_id",
                as: "profesor",
                // el pipeline de adentro recorta que campos del profesor me traigo
                pipeline: [{ $project: campos }]
            }
        },
        // $lookup siempre devuelve un array, porque en general podria matchear varios
        // como cada evento tiene un solo profesor, lo desarmo para que quede un objeto
        // preserveNullAndEmptyArrays hace que un evento sin profesor no desaparezca
        { $unwind: { path: "$profesor", preserveNullAndEmptyArrays: true } }
    ]
}

// en el listado alcanza con el nombre y la foto: no tiene sentido mandar la
// descripcion completa del profesor repetida en cada fila de la tabla
const PROFESOR_RESUMIDO = { nombre: 1, foto: 1 }

// en el detalle si muestro todos los datos del profesor
const PROFESOR_COMPLETO = { nombre: 1, foto: 1, descripcion: 1 }

// los eventos no se borran de la base: se marcan con eliminado = true
// este filtro es el que los deja afuera de todas las consultas
//
// uso $ne: true y no eliminado: false a proposito, porque asi tambien entran
// los documentos viejos que todavia no tienen el campo
export const NO_ELIMINADOS = { eliminado: { $ne: true } }

export async function getEventos(seccion, profesor) {
    let filtro = { ...NO_ELIMINADOS }

    if (seccion) filtro.seccion = seccion
    if (profesor) filtro.profesorId = new ObjectId(profesor)

    return await db.collection("eventos").aggregate([
        { $match: filtro },
        ...etapasProfesor(PROFESOR_RESUMIDO)
    ]).toArray()
}

export async function getEventoById(id) {
    // aggregate devuelve siempre una lista, aunque el $match traiga un solo documento
    const resultado = await db.collection("eventos").aggregate([
        // el filtro de eliminados va tambien aca: si no, un evento borrado
        // se podria seguir viendo escribiendo su direccion a mano
        { $match: { _id: new ObjectId(id), ...NO_ELIMINADOS } },
        ...etapasProfesor(PROFESOR_COMPLETO)
    ]).toArray()

    return resultado[0] || null
}

export async function saveEvento(evento) {

    if (evento.profesorId) {
        evento.profesorId = new ObjectId(evento.profesorId)
    }

    // lo dejo escrito aunque el filtro funcione igual sin el campo,
    // asi el documento guardado se parece a lo que dice la documentacion
    evento.eliminado = false

    await db.collection("eventos").insertOne(evento)

    return evento
}

export async function updateEvento(id, evento) {

    if (evento.profesorId) {
        evento.profesorId = new ObjectId(evento.profesorId)
    }

    await db.collection("eventos").updateOne(
        { _id: new ObjectId(id) },
        { $set: evento }
    )
}

// borrado logico: el documento se queda en la base con una marca
// asi se puede recuperar, y la imagen que tiene asociada sigue sirviendo
export async function deleteEvento(id) {

    await db.collection("eventos").updateOne(
        { _id: new ObjectId(id) },
        { $set: { eliminado: true } }
    )
}