import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useApiProfesores } from '../../services/profesores.service'
import TablaCargando from '../../components/TablaCargando'
import TablaError from '../../components/TablaError'

const COLUMNAS = 5

// muestra los eventos que tiene asignados un profesor
// usa el endpoint /profesores/:id/eventos, que trae al profesor y sus eventos juntos
export default function Eventos() {
    const { id } = useParams()

    const [profesor, setProfesor] = useState(null)
    const [eventos, setEventos] = useState([])
    const [total, setTotal] = useState(0)

    // tres estados posibles: mientras carga, cuando llego bien, o cuando fallo
    const [estado, setEstado] = useState('loading')

    const { getEventosDelProfesor } = useApiProfesores()

    useEffect(() => {
        cargarEventos()
    }, [id])

    const cargarEventos = () => {
        setEstado('loading')

        // un solo pedido trae las dos cosas: el profesor y su lista de eventos
        getEventosDelProfesor(id)
            .then(data => {
                setProfesor(data.profesor)
                setEventos(data.eventos)
                setTotal(data.total)
                setEstado('ready')
            })
            .catch(() => setEstado('error'))
    }

    // elijo que mostrar dentro de la tabla segun en que estado esta el pedido
    let contenido

    switch (estado) {
        case 'loading':
            contenido = <TablaCargando columnas={COLUMNAS} />
            break
        case 'ready':
            contenido = eventos.map(evento => (
                <tr key={evento._id}>
                    <td>
                        <img src={evento.img} alt={evento.nombre} />
                    </td>

                    <td>{evento.nombre}</td>

                    <td>
                        <span className="badge text-bg-secondary">
                            {evento.seccion}
                        </span>
                    </td>

                    <td>{evento.fecha}</td>

                    <td>
                        <Link
                            to={`/eventos/detalle/${evento._id}`}
                            className="btn btn-primary btn-sm"
                        >
                            Ver detalle
                        </Link>
                    </td>
                </tr>
            ))
            break
        default:
            contenido = (
                <TablaError
                    columnas={COLUMNAS}
                    mensaje="No se pudieron cargar los eventos de este profesor."
                />
            )
    }

    // si el pedido salio bien pero el profesor no tiene eventos asignados
    const sinResultados = estado === 'ready' && eventos.length === 0

    return (
        <div className="container my-4">

            <Link to="/profesores" className="btn btn-link ps-0 mb-3">
                &larr; Volver a profesores
            </Link>

            {/* la ficha del profesor viene en la misma respuesta que los eventos */}
            {profesor && (
                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-body d-flex align-items-center gap-3">
                        <img
                            src={profesor.foto}
                            alt={profesor.nombre}
                            className="profesor-ficha"
                        />

                        <div>
                            <h2 className="mb-1">{profesor.nombre}</h2>
                            <p className="text-muted mb-2">
                                {profesor.descripcion}
                            </p>
                            <span className="badge text-bg-primary">
                                {total} {total === 1 ? 'evento' : 'eventos'}
                            </span>
                        </div>
                    </div>
                </div>
            )}

            {sinResultados ? (
                <div className="card border-0 shadow-sm">
                    <div className="card-body text-center py-5">
                        <h4 className="fw-bold mb-2">
                            Este profesor no tiene eventos
                        </h4>
                        <p className="text-muted mb-4">
                            Todavía no se le asignó ningún evento.
                        </p>
                        <Link to="/eventos/nuevo" className="btn btn-primary">
                            Crear evento
                        </Link>
                    </div>
                </div>
            ) : (
                <div className="table-responsive">
                    <table className="table table-hover align-middle">
                        <thead className="table-dark">
                            <tr>
                                <th>Imagen</th>
                                <th>Nombre</th>
                                <th>Tipo</th>
                                <th>Fecha</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {contenido}
                        </tbody>
                    </table>
                </div>
            )}

        </div>
    )
}
