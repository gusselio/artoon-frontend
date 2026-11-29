import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

export default function Dashboard() {
    const [productos, setProductos] = useState([]);
    const [tipoCambio, setTipoCambio] = useState(null);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const [nombre, setNombre] = useState('');
    const [precio, setPrecio] = useState('');
    const [stock, setStock] = useState('');

    const API_URL = 'https://actividad-4-psi.vercel.app/api';

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }

        const cargarProductos = async () => {
            try {
                const resProductos = await axios.get(`${API_URL}/productos`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setProductos(resProductos.data);
                setError('');
            } catch (err) {
                setError('No se pudieron cargar los productos desde la base de datos.');
            }
        };

        const cargarTipoCambio = async () => {
            try {
                // Intenta primero desde tu backend; si falla, consulta directo a Frankfurter API
                const resBackend = await axios.get(`${API_URL}/tipo-cambio`);
                if (resBackend.data?.tasa) {
                    setTipoCambio(resBackend.data.tasa);
                    return;
                }
            } catch {
                // Continúa al respaldo directo de la API externa
            }

            try {
                const resExterna = await axios.get('https://api.frankfurter.app/latest?from=USD&to=MXN');
                setTipoCambio(resExterna.data.rates.MXN);
            } catch {
                setTipoCambio(20.15); // Valor de respaldo en caso de caída de red
            }
        };

        cargarProductos();
        cargarTipoCambio();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    const crearProducto = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                `${API_URL}/productos`,
                { nombre, precio: Number(precio), stock: Number(stock) },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            
            setProductos([...productos, response.data]);
            setNombre('');
            setPrecio('');
            setStock('');
        } catch (error) {
            alert('Error al crear el producto. Revisa tus permisos.');
        }
    };

    return (
        <div className="dashboard-wrapper">
            <div className="dashboard-container">
                <header className="dashboard-header">
                    <h1>Panel <span>Artoon</span></h1>
                    <button onClick={handleLogout} className="btn-logout">Cerrar Sesión</button>
                </header>

                {error && <div style={{ color: '#fc8181', marginBottom: '20px' }}>❌ {error}</div>}

                <div className="top-widgets">
                    <div className="api-widget">
                        <h3>💹 Tipo de Cambio (API Externa)</h3>
                        <p>1 USD = {tipoCambio ? `$${Number(tipoCambio).toFixed(2)} MXN` : 'Cargando...'}</p>
                    </div>

                    <div className="crud-form">
                        <h3>🎨 Registrar Nuevo Lienzo</h3>
                        <form onSubmit={crearProducto} className="form-group">
                            <input type="text" placeholder="Personaje (ej. Calamardo)" value={nombre} onChange={e => setNombre(e.target.value)} required className="form-input" />
                            <input type="number" placeholder="Precio MXN" value={precio} onChange={e => setPrecio(e.target.value)} required className="form-input" />
                            <input type="number" placeholder="Stock" value={stock} onChange={e => setStock(e.target.value)} required className="form-input" />
                            <button type="submit" className="btn-add">Añadir</button>
                        </form>
                    </div>
                </div>

                <h2>Inventario de Kits Mini Lienzos</h2>
                <table className="artoon-table">
                    <thead>
                        <tr>
                            <th>Personaje</th>
                            <th>Precio (MXN)</th>
                            <th>Precio (USD)</th>
                            <th>Stock Disponible</th>
                        </tr>
                    </thead>
                    <tbody>
                        {productos.length > 0 ? (
                            productos.map(prod => (
                                <tr key={prod._id}>
                                    <td>{prod.nombre}</td>
                                    <td>${prod.precio}</td>
                                    <td>
                                        {tipoCambio && prod.precio 
                                            ? `$${(prod.precio / tipoCambio).toFixed(2)} USD` 
                                            : '...'}
                                    </td>
                                    <td>{prod.stock} unidades</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="4" style={{ textAlign: 'center', opacity: 0.7 }}>
                                    Tu inventario está vacío. Agrega tu primer lienzo arriba.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}