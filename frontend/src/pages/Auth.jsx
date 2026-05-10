import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { LogIn, UserPlus } from 'lucide-react';

const Auth = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isLogin) {
                const res = await authAPI.login(formData.username, formData.password);
                localStorage.setItem('token', res.data.access_token);
                navigate('/dashboard');
            } else {
                await authAPI.register(formData.username, formData.password);
                setIsLogin(true); // Switch to login after successful register
                setError('Compte créé avec succès ! Connectez-vous.');
            }
        } catch (err) {
            setError(err.response?.data?.detail || "Une erreur s'est produite.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center' }}>
            <div className="glass-panel animate-fade-in" style={{ width: '400px', padding: '40px', textAlign: 'center' }}>

                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px', gap: '15px' }}>
                    <button
                        onClick={() => setIsLogin(true)}
                        style={{ background: 'transparent', border: 'none', color: isLogin ? 'var(--accent-color)' : 'var(--text-secondary)', fontSize: '1.2rem', cursor: 'pointer', fontWeight: 600, transition: 'all 0.3s' }}>
                        <LogIn size={20} style={{ marginRight: 6, verticalAlign: 'middle' }} /> Login
                    </button>
                    <span style={{ color: 'rgba(255,255,255,0.2)' }}>|</span>
                    <button
                        onClick={() => setIsLogin(false)}
                        style={{ background: 'transparent', border: 'none', color: !isLogin ? 'var(--accent-color)' : 'var(--text-secondary)', fontSize: '1.2rem', cursor: 'pointer', fontWeight: 600, transition: 'all 0.3s' }}>
                        <UserPlus size={20} style={{ marginRight: 6, verticalAlign: 'middle' }} /> Register
                    </button>
                </div>

                <p style={{ color: 'var(--text-secondary)', marginBottom: '30px' }}>
                    {isLogin ? "Accédez à votre base documentaire AI" : "Créez votre compte pour commencer"}
                </p>

                {error && <div style={{ color: '#ff4d4f', marginBottom: '15px', background: 'rgba(255,77,79,0.1)', padding: '10px', borderRadius: '8px' }}>{error}</div>}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <input
                        type="text"
                        placeholder="Username"
                        className="input-base"
                        value={formData.username}
                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        required
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        className="input-base"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        required
                    />
                    <button type="submit" className="btn-primary" style={{ marginTop: '10px' }} disabled={loading}>
                        {loading ? "Chargement..." : (isLogin ? "Se Connecter" : "S'inscrire")}
                    </button>
                </form>

            </div>
        </div>
    );
};

export default Auth;
