import z from "zod"

// las secciones validas de un evento
// las usa el esquema y tambien el select del formulario, asi no se desincronizan
export const SECCIONES = [
    { slug: "torneos", nombre: "Torneos" },
    { slug: "examenes", nombre: "Exámenes" },
    { slug: "seminarios", nombre: "Seminarios" },
    { slug: "exhibiciones", nombre: "Exhibiciones" },
    { slug: "entrenamientos", nombre: "Entrenamientos" }
]

export const SLUGS_SECCIONES = SECCIONES.map(s => s.slug)

// el formulario primero sube el archivo a la api, que lo guarda en el disco
// y devuelve su direccion. lo que se valida aca es esa direccion, no la imagen
// tiene que coincidir con el mismo esquema del backend
export const imagenSchema = z.string("La imagen es requerida")
    .regex(/^https?:\/\//, "Tenes que elegir una imagen")

export const idSchema = z.string("Tenes que elegir un profesor")
    .regex(/^[0-9a-fA-F]{24}$/, "Tenes que elegir un profesor")
