import { Router } from "express"
import { subir } from "../controllers/uploads.controller.js"
import { validateToken, validateRol } from "../../middlewares/auth.validate.js"
import { subirImagenConErrores } from "../../middlewares/upload.js"

const router = Router()

// subir archivos es solo para admin, igual que crear o editar un evento
// el orden importa: primero chequeo quien es, recien despues escribo en el disco
// asi un desconocido no puede llenarme la carpeta de basura
router.post(
    "/api/uploads",
    [validateToken, validateRol(["admin"]), subirImagenConErrores],
    subir
)

export default router
