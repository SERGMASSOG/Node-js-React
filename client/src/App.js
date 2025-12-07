//importar useState y useffect herramientas que nos brinda react
//useState sirve para guardar los datos en memoria
//useEffect permite ejecuta las funciones cuando se cargue la pagina
import React, { useState, useEffect, useRef } from 'react';
import './App.css';

// Componente para el mensaje Modal personalizado (reemplaza alert)
const CustomModal = ({ isOpen, message, type, onClose }) => {
    if (!isOpen) return null;
    const baseClasses = "fixed inset-0 flex items-center justify-center bg-black bg-opacity-70 z-50 p-4";
    let colorClasses = "";
    let emoji = "";

    switch (type) {
        case 'success':
            colorClasses = "bg-green-700 border-green-500";
            emoji = "✅";
            break;
        case 'error':
            colorClasses = "bg-red-700 border-red-500";
            emoji = "❌";
            break;
        case 'warn':
            colorClasses = "bg-yellow-700 border-yellow-500";
            emoji = "⚠️";
            break;
        case 'info':
        default:
            colorClasses = "bg-blue-700 border-blue-500";
            emoji = "ℹ️";
            break;
    }

    return (
        <div className={baseClasses} onClick={onClose}>
            <div 
                // Usando un estilo simple para el modal para garantizar su visibilidad sin depender del CSS externo
                className={`p-6 rounded-lg shadow-2xl border-2 ${colorClasses} max-w-sm w-full transform transition-all duration-300 scale-100`}
                onClick={e => e.stopPropagation()} // Evita cerrar al hacer click dentro
            >
                <h3 className="text-xl font-bold mb-3 text-white flex items-center">
                    {emoji} <span className="ml-2">{type.charAt(0).toUpperCase() + type.slice(1)}</span>
                </h3>
                <p className="text-gray-200 mb-4">{message}</p>
                <button 
                    // Estilo de botón simple para el modal
                    style={{
                        padding: '8px 16px',
                        borderRadius: '4px',
                        backgroundColor: 'white',
                        color: '#0b1526',
                        fontWeight: '600',
                        width: '100%',
                        cursor: 'pointer'
                    }}
                    onClick={onClose}
                >
                    Entendido
                </button>
            </div>
        </div>
    );
};

function App() {

    // Estados para el formulario (Tus estados originales)
    const [nombre, setNombre] = useState("");
    const [edad, setEdad] = useState(0);
    const [pais, setPais] = useState("");
    const [cargo, setCargo] = useState("");
    const [anios, setAnios] = useState(0);
    const [salario, setSalario] = useState(0);
    const [correo, setCorreo] = useState("");
    const [telefono, setTelefono] = useState("");

    // Lista de registros (Tus estados originales)
    const [registros, setRegistros] = useState([]);
    const [editIndex, setEditIndex] = useState(null);

    // ESTADOS ADICIONALES PARA LA VISTA AVANZADA:
    // 1. Estado para el efecto de luz (Halo Effect)
    const appRef = useRef(null);
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    // 2. Estado para el Modal personalizado (reemplaza alert())
    const [modal, setModal] = useState({ isOpen: false, message: '', type: 'info' });
    const showModal = (message, type = 'info') => {
        setModal({ isOpen: true, message, type });
    };
    const closeModal = () => {
        setModal({ isOpen: false, message: '', type: 'info' });
    };

    // Lógica para el efecto de luz (Halo Effect)
    useEffect(() => {
        const handleMouseMove = (event) => {
            if (appRef.current) {
                const rect = appRef.current.getBoundingClientRect();
                setMousePosition({
                    x: event.clientX - rect.left,
                    y: event.clientY - rect.top,
                });
            }
        };

        const currentAppRef = appRef.current;
        if (currentAppRef) {
            currentAppRef.addEventListener('mousemove', handleMouseMove);
        }

        return () => {
            if (currentAppRef) {
                currentAppRef.removeEventListener('mousemove', handleMouseMove);
            }
        };
    }, []);

    useEffect(() => {
        const cargarEmpleados = async () => {
            try {
                // Implementación de retraso y reintento con backoff exponencial
                const maxRetries = 3;
                let lastError = null;

                for (let attempt = 0; attempt < maxRetries; attempt++) {
                    try {
                        const response = await fetch('http://localhost:3001/empleados');
                        if (response.ok) {
                            const data = await response.json();
                            setRegistros(data);
                            return; // Éxito, salimos de la función
                        } else {
                            // Si la respuesta no es OK pero no lanza error, tratamos como fallo
                            throw new Error(`Fallo de red con estado: ${response.status}`);
                        }
                    } catch (error) {
                        lastError = error;
                        console.error(`Intento ${attempt + 1} fallido:`, error.message);
                        if (attempt < maxRetries - 1) {
                            const delay = Math.pow(2, attempt) * 1000; // 1s, 2s, 4s
                            await new Promise(resolve => setTimeout(resolve, delay));
                        }
                    }
                }
                
                // Después de todos los reintentos
                showModal('Error al cargar los empleados después de múltiples intentos. Asegúrate de que el backend está corriendo.', 'error');
                console.error("Fallo final al cargar empleados:", lastError);


            } catch (error) {
                // Este catch es para errores fuera del bucle de reintento
                showModal('Error grave al cargar los empleados. Revisa tu conexión o el servidor.', 'error');
            }
        };

        cargarEmpleados();
    }, []);

    const registrarDatos = async () => {
        if (!nombre || edad === 0 || !pais || !cargo || anios === 0 || salario === 0 || !correo || telefono === 0) { // Agregamos la validación de correo y telefono correo || telefono === 0) {
            showModal("Por favor, complete todos los campos.", "warn");
            return;
        }

        const dataToSend = { nombre, edad, pais, cargo, anios, salario, correo, telefono };

        if (editIndex !== null) {
            // Editando un empleado existente
            try {
                const empleado = registros[editIndex]; 
                
                const response = await fetch(`http://localhost:3001/empleados/${empleado.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(dataToSend)
                });

                if (response.ok) {
                    const data = await response.json(); // Se asume que el backend devuelve el objeto actualizado
                    const nuevosRegistros = [...registros];
                    // Reemplazamos el objeto en la posición editada con la respuesta del backend
                    nuevosRegistros[editIndex] = data; 
                    setRegistros(nuevosRegistros);
                    
                    setEditIndex(null); // Salimos del modo edición
                    showModal('Empleado actualizado correctamente', 'success');
                } else {
                    showModal('Error al actualizar el empleado en el backend. Código: ' + response.status, 'error');
                }
            } catch (error) {
                showModal('Error de conexión al actualizar.', 'error');
                console.error("Error de actualización:", error);
            }
        } else {
            // Nuevo empleado
            try {
                const response = await fetch('http://localhost:3001/empleados', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(dataToSend)
                });
                
                const data = await response.json();
                if (response.ok) {
                    setRegistros([...registros, data]);
                    showModal('Empleado guardado correctamente', 'success');
                } else {
                    showModal('Error al guardar el empleado en el backend. Código: ' + response.status, 'error');
                }
            } catch (error) {
                showModal('Error de conexión al guardar.', 'error');
                console.error("Error al guardar:", error);
            }
        }

        // Limpiamos el formulario (Lógica original)
        setNombre("");
        setEdad(0);
        setPais("");
        setCargo("");
        setAnios(0);
        setSalario(0);
        setCorreo("");
        setTelefono("");
    };

    const eliminarRegistro = async (idx) => {
        
        const empleado = registros[idx];
        
        try {
            const response = await fetch(`http://localhost:3001/empleados/${empleado.id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                setRegistros(registros.filter((_, i) => i !== idx));
                if (editIndex === idx) {
                    setEditIndex(null);
                    setNombre(""); setEdad(0); setPais(""); setCargo(""); setAnios(0); setSalario(0); setCorreo(""); setTelefono("");
                }
                showModal('Empleado eliminado correctamente', 'success');
            } else {
                showModal('Error al eliminar el empleado. Código: ' + response.status, 'error');
            }

        } catch (error) {
            showModal('Error de conexión al eliminar.', 'error');
            console.error("Error al eliminar:", error);
        }
    };

    const editarRegistro = (idx) => {
        const reg = registros[idx];
        setNombre(reg.nombre);
        setEdad(reg.edad);
        setPais(reg.pais);
        setCargo(reg.cargo);
        setAnios(reg.anios);
        setSalario(reg.salario);
        setCorreo(reg.correo);
        setTelefono(reg.telefono);
        setEditIndex(idx);
    };

    return (
        <React.Fragment>
            {/* Elemento de Fondo de Malla (Para el look tecnológico) */}
            <div className="bg-advanced-grid"></div>

            {/* Contenedor principal: Se usa ref y style para el efecto de luz dinámico */}
            <div
                className="App"
                ref={appRef}
                style={{
                    // Asignar las coordenadas del ratón a las variables CSS
                    '--mouse-x': `${mousePosition.x}px`,
                    '--mouse-y': `${mousePosition.y}px`,
                }}
            >
                
                {/* Estructura Principal de Dos Columnas (main-content) */}
                <div className="main-content">
                    
                    {/* COLUMNA IZQUIERDA: Panel de Información */}
                    <div className="info-panel">
                        <h2>SISTEMA HR ALPHA</h2>
                        <div className="logo-placeholder">
                            <p>DATOS CORPORATIVOS SEGUROS</p>
                            <p>Versión 3.1.2.0</p>
                        </div>
                        <p className='text-sm mb-4' style={{color: 'var(--muted)'}}>
                            Plataforma integral para la gestión de registros de personal con énfasis en la seguridad y la usabilidad. Todos los datos están protegidos por el protocolo de cifrado BlueCore.
                        </p>
                        <p className='text-sm font-bold' style={{color: 'var(--accent)'}}>
                            Estado: Conectado a Servidor Principal (PORT 3001)
                        </p>
                    </div>

                    {/* COLUMNA DERECHA: Formulario y Tabla (right-column) */}
                    <div className="right-column">
                        
                        {/* Formulario para ingresar los datos (Card de Datos) */}
                        <div className="datos">
                            <h2 className="card-title">🚀 {editIndex !== null ? 'Modificando Registro Existente' : 'Registro de Personal'}</h2>
                            
                            <label> Nombre:
                                <input
                                    type="text"
                                    value={nombre}
                                    placeholder="Ej: Ada Lovelace"
                                    onChange={(e) => setNombre(e.target.value)}
                                />
                            </label>
                            <label> Edad:
                                <input
                                    type="number"
                                    value={edad || ''} // Usar '' si es 0 para evitar el placeholder flotante/texto
                                    placeholder="Ej: 30"
                                    min="0"
                                    onChange={(e) => setEdad(Number(e.target.value))}
                                />
                            </label>
                            <label> País:
                                <input
                                    type="text"
                                    value={pais}
                                    placeholder="Ej: COL / EUA"
                                    onChange={(e) => setPais(e.target.value)}
                                />
                            </label>
                            <label> Cargo:
                                <input
                                    type="text"
                                    value={cargo}
                                    placeholder="Ej: Ingeniero de Datos"
                                    onChange={(e) => setCargo(e.target.value)}
                                />
                            </label>
                            <label> Años de Experiencia:
                                <input
                                    type="number"
                                    value={anios || ''} // Usar '' si es 0 para evitar el placeholder flotante/texto
                                    placeholder="Ej: 5"
                                    min="0"
                                    onChange={(e) => setAnios(Number(e.target.value))}
                                />
                            </label>
                            <label> Salario:
                                <input
                                    type="number"
                                    value={salario || ''} // Usar '' si es 0 para evitar el placeholder flotante/texto
                                    placeholder="Ej: 50000"
                                    min="0"
                                    onChange={(e) => setSalario(Number(e.target.value))}
                                />
                            </label>
                            <label> Correo Electrónico:
                                <input
                                    type="email"
                                    value={correo}
                                    placeholder="Ej: ejemplo@example.com"
                                    onChange={(e) => setCorreo(e.target.value)}
                                />
                            </label>
                            <label> Teléfono:
                                <input
                                    type="tel"
                                    value={telefono}
                                    placeholder="Ej: 1234567890"
                                    onChange={(e) => setTelefono(e.target.value)}
                                />
                            </label>    

                            {/* Botón principal de acción */}
                            <button
                                className="btn-action"
                                onClick={registrarDatos}
                            >
                                {editIndex !== null ? '💾 ACTUALIZAR DATOS' : '➕ REGISTRAR NUEVO EMPLEADO'}
                            </button>
                        </div>

                        {/* Tabla con los empleados registrados */}
                        {registros.length > 0 ? (
                            <div className="tabla-container">
                                <h2 className="table-title">📊 Base de Datos Activa ({registros.length} Registros)</h2>
                                <table className="tabla-registros">
                                    <thead>
                                        <tr>
                                            <th>Nombre</th>
                                            <th>Edad</th>
                                            <th>País</th>
                                            <th>Cargo</th>
                                            <th>Años Exp.</th>
                                            <th>Salario</th>
                                            <th>Correo</th>
                                            <th>Teléfono</th>
                                            <th>Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {registros.map((reg, idx) => (
                                            <tr key={reg.id || idx} className="data-row">
                                                <td>{reg.nombre}</td>
                                                <td>{reg.edad}</td>
                                                <td>{reg.pais}</td>
                                                <td>{reg.cargo}</td>
                                                <td className="data-highlight">{reg.anios}</td>
                                                <td className="data-highlight">${reg.salario}</td>
                                                <td>{reg.correo}</td>
                                                <td>{reg.telefono}</td>
                                                <td>
                                                    <button
                                                        className="btn-editar"
                                                        onClick={() => editarRegistro(idx)}
                                                    >
                                                        ✏️
                                                    </button>
                                                    <button
                                                        className="btn-eliminar"
                                                        onClick={() => eliminarRegistro(idx)}
                                                    >
                                                        🗑️
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="tabla-container">
                                <h2 className="table-title">📊 Base de Datos Activa (0 Registros)</h2>
                                <p className="no-data-message">No hay registros activos en la base de datos. ¡Ingrese un nuevo registro! 💡</p>
                            </div>
                        )}

                    </div> {/* Cierre: right-column */}
                </div> {/* Cierre: main-content */}

            </div> {/* Cierre: App */}

            {/* Modal de Mensajes */}
            <CustomModal 
                isOpen={modal.isOpen} 
                message={modal.message} 
                type={modal.type} 
                onClose={closeModal} 
            />
        </React.Fragment>
    );
}
export default App;