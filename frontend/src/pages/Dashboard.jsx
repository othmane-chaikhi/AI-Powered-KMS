import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { docsAPI, chatAPI } from '../services/api';
import { LogOut, UploadCloud, MessageSquare, Send, FileText } from 'lucide-react';

const Dashboard = () => {
    const navigate = useNavigate();
    const [file, setFile] = useState(null);
    const [uploadStatus, setUploadStatus] = useState('');

    const [messages, setMessages] = useState([
        { text: "Bonjour ! Je suis votre IA documentaire. Téléversez un PDF et posez-moi vos questions !", sender: 'bot' }
    ]);
    const [question, setQuestion] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };
    useEffect(scrollToBottom, [messages]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/');
    };

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleUpload = async () => {
        if (!file) return;
        setUploadStatus('Uploading et Ingestion en cours...');
        try {
            await docsAPI.upload(file);
            setUploadStatus('Document traité et vectorisé ! ✅');
        } catch (err) {
            setUploadStatus('Erreur lors de l\'upload ❌');
            console.error(err);
        }
    };

    const handleSendQuery = async (e) => {
        e.preventDefault();
        if (!question.trim()) return;

        const userMsg = { text: question, sender: 'user' };
        setMessages(prev => [...prev, userMsg]);
        setQuestion('');
        setIsTyping(true);

        try {
            const res = await chatAPI.ask(userMsg.text);
            setMessages(prev => [...prev, { text: res.data.answer, sender: 'bot' }]);
        } catch (err) {
            setMessages(prev => [...prev, { text: "Erreur lors de la communication avec l'IA. Vérifiez que votre clé OpenAI est valide côté serveur.", sender: 'bot', error: true }]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div style={{ display: 'flex', height: '100vh', background: 'var(--bg-primary)' }}>
            {/* Sidebar */}
            <div className="glass-panel" style={{ width: '280px', margin: '20px', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 40px)' }}>
                <div style={{ padding: '30px 20px', borderBottom: '1px solid var(--glass-border)' }}>
                    <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ background: 'var(--accent-gradient)', borderRadius: '8px', padding: '6px' }}><MessageSquare size={18} color="white" /></div>
                        AI KMS
                    </h2>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '5px' }}>Knowledge App</p>
                </div>

                <div style={{ flex: 1, padding: '20px', overflowY: 'auto' }}>
                    <h3 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '15px' }}>DOCUMENTS</h3>
                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '15px', borderRadius: 'var(--radius-md)', border: '1px dashed var(--glass-border)' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'center', textAlign: 'center' }}>
                            <UploadCloud size={30} color="var(--accent-color)" />
                            <label htmlFor="file-upload" style={{ cursor: 'pointer', color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                                {file ? file.name : "Glisser ou choisir un PDF"}
                            </label>
                            <input id="file-upload" type="file" accept=".pdf" onChange={handleFileChange} style={{ display: 'none' }} />
                            {file && <button onClick={handleUpload} className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.8rem' }}>Upload & Ingest</button>}
                            {uploadStatus && <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{uploadStatus}</span>}
                        </div>
                    </div>
                </div>

                <div style={{ padding: '20px', borderTop: '1px solid var(--glass-border)' }}>
                    <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', width: '100%', padding: '10px', transition: 'all 0.2s', borderRadius: '8px' }} onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                        <LogOut size={18} /> Déconnexion
                    </button>
                </div>
            </div>

            {/* Main Chat Area */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '20px 20px 20px 0', height: '100vh' }}>
                <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

                    {/* Chat header */}
                    <div style={{ padding: '20px', borderBottom: '1px solid var(--glass-border)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <FileText size={20} color="var(--accent-color)" />
                        <h3 style={{ fontWeight: 500 }}>Assistant RAG</h3>
                    </div>

                    {/* Messages */}
                    <div style={{ flex: 1, overflowY: 'auto', padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        {messages.map((msg, idx) => (
                            <div key={idx} className="animate-fade-in" style={{ display: 'flex', justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start' }}>
                                <div style={{
                                    maxWidth: '70%',
                                    padding: '16px 20px',
                                    borderRadius: '20px',
                                    backgroundColor: msg.sender === 'user' ? 'var(--accent-color)' : 'rgba(255,255,255,0.05)',
                                    border: msg.sender === 'bot' ? '1px solid var(--glass-border)' : 'none',
                                    color: msg.error ? '#ff4d4f' : 'var(--text-primary)',
                                    borderBottomRightRadius: msg.sender === 'user' ? '4px' : '20px',
                                    borderTopLeftRadius: msg.sender === 'bot' ? '4px' : '20px',
                                    lineHeight: '1.5'
                                }}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        {isTyping && (
                            <div className="animate-fade-in" style={{ display: 'flex', justifyContent: 'flex-start' }}>
                                <div style={{ padding: '16px 20px', borderRadius: '20px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)' }}>
                                    IA réfléchit...
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div style={{ padding: '20px', borderTop: '1px solid var(--glass-border)' }}>
                        <form onSubmit={handleSendQuery} style={{ display: 'flex', gap: '15px' }}>
                            <input
                                type="text"
                                className="input-base"
                                placeholder="Posez une question sur le document..."
                                value={question}
                                onChange={(e) => setQuestion(e.target.value)}
                                style={{ borderRadius: '100px', flex: 1, padding: '16px 24px' }}
                            />
                            <button type="submit" className="btn-primary" style={{ borderRadius: '100px', width: '55px', height: '55px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }} disabled={isTyping || !question.trim()}>
                                <Send size={20} />
                            </button>
                        </form>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default Dashboard;
