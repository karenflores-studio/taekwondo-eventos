import { upload } from "./api.service.js"

// subida de imagenes al storage del backend
// las paginas no necesitan saber donde se guardan: solo reciben la direccion final
//
// si algun dia las imagenes se mudan a un servicio en la nube,
// se cambia el backend y este archivo queda igual
export function useApiUploads() {

    // recibe el File que sale de un <input type="file">
    // y devuelve la direccion publica de la imagen ya guardada
    const subirImagen = async (archivo) => {
        const respuesta = await upload("/uploads", archivo)
        return respuesta.url
    }

    return { subirImagen }
}
