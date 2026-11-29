import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Login.css';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [mensaje, setMensaje] = useState('');
    const navigate = useNavigate();

    const API_URL = 'https://actividad-4-psi.vercel.app/api';

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.post(`${API_URL}/login`, { email, password });
            
            if (response.data.token) {
                localStorage.setItem('token', response.data.token);
                navigate('/dashboard');
            }
        } catch (error) {
            setMensaje(error.response?.data?.mensaje || 'Error al conectar con el servidor');
        }
    };

    return (
        <div className="login-wrapper">
            <div className="login-card">
                <h2 className="login-logo">Panel <span>Artoon</span></h2>
                
                <form onSubmit={handleLogin}>
                    <div className="input-group">
                        <input 
                            type="email" 
                            className="login-input"
                            placeholder="Correo electrónico" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required 
                        />
                    </div>
                    <div className="input-group">
                        <input 
                            type="password" 
                            className="login-input"
                            placeholder="Contraseña" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required 
                        />
                    </div>
                    
                    <button type="submit" className="login-btn">
                        Iniciar Sesión
                    </button>
                </form>

                {mensaje && <div className="error-msg">❌ {mensaje}</div>}
            </div>
        </div>
    );
}