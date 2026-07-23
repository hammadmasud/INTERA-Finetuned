import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Mail,
    Lock,
    User,
    ArrowRight,
    BrainCircuit,
    CheckCircle2,
    Sparkles,
    Zap,
    Trophy
} from 'lucide-react';
import axios from 'axios';
import { API_ENDPOINTS } from '../api/config';

const AuthPage = ({ setUser, showToast }) => {
    const location = useLocation();
    const [isLogin, setIsLogin] = useState(location.state?.mode !== 'signup');

    useEffect(() => {
        if (location.state?.mode) {
            setIsLogin(location.state.mode !== 'signup');
        }
    }, [location.state]);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const normalizedEmail = email.trim().toLowerCase();
        try {
            if (isLogin) {
                const formData = new FormData();
                formData.append('email', normalizedEmail);
                formData.append('password', password);

                const res = await axios.post(API_ENDPOINTS.AUTH.LOGIN, formData);

                if (res.data.success) {
                    const userData = {
                        ...res.data.user,
                        resume_text: '',
                        resume_filename: null
                    };
                    setUser(userData);
                    sessionStorage.setItem('intera_session_active', 'true');
                    navigate('/dashboard');
                    showToast(`Welcome back, ${res.data.user.name}!`, 'success');
                } else {
                    showToast(res.data.message || 'Authentication failed. Please try again.', 'error');
                }
            } else {
                const signupData = {
                    email: normalizedEmail,
                    name: name || 'New User',
                    age: 0,
                    education: '',
                    experience: '',
                    skills: [],
                    bio: '',
                    resume_text: '',
                    password: password
                };

                const res = await axios.post(API_ENDPOINTS.AUTH.SIGNUP, signupData);
                setUser(res.data.user);
                sessionStorage.setItem('intera_session_active', 'true');
                navigate('/profile');
                showToast('Account created! Let\'s set up your profile.', 'success');
            }
        } catch (err) {
            console.error(err);
            showToast('Authentication failed. Please try again.', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-pastel)' }}>
            {/* Left Side: Form */}
            <div style={{
                flex: '1',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                padding: '4rem',
                maxWidth: '600px',
                margin: '0 auto'
            }}>
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <div
                        onClick={() => navigate('/')}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '3rem', cursor: 'pointer' }}
                    >
                        <div style={{
                            width: '2.5rem',
                            height: '2.5rem',
                            background: 'var(--primary-pastel)',
                            borderRadius: '0.75rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white'
                        }}>
                            <BrainCircuit size={20} />
                        </div>
                        <span style={{ fontSize: '1.5rem', fontWeight: 'bold', fontFamily: 'Outfit' }}>INTERA</span>
                    </div>

                    <h2 style={{ fontSize: '2.5rem', marginBottom: '0.75rem', textAlign: 'left' }}>
                        {isLogin ? 'Welcome Back' : 'Get Started'}
                    </h2>
                    <p style={{ color: 'var(--text-muted)', fontWeight: '500', marginBottom: '2.5rem', fontSize: '1.125rem' }}>
                        {isLogin ? 'Sign in to continue your journey.' : 'Join 10,000+ professionals mastering interviews.'}
                    </p>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        <AnimatePresence mode="wait">
                            {!isLogin && (
                                <motion.div
                                    key="name"
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', overflow: 'hidden' }}
                                >
                                    <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Full Name</label>
                                    <div style={{ position: 'relative' }}>
                                        <User style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={20} />
                                        <input
                                            type="text"
                                            placeholder="John Doe"
                                            style={{ paddingLeft: '3rem' }}
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            required={!isLogin}
                                        />
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Email Address</label>
                            <div style={{ position: 'relative' }}>
                                <Mail style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={20} />
                                <input
                                    type="email"
                                    placeholder="name@example.com"
                                    style={{ paddingLeft: '3rem' }}
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Password</label>
                            <div style={{ position: 'relative' }}>
                                <Lock style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={20} />
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    style={{ paddingLeft: '3rem' }}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <button type="submit" className="btn btn-primary w-full" disabled={loading} style={{ padding: '1.125rem', marginTop: '1rem', fontSize: '1.125rem' }}>
                            {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
                            <ArrowRight size={20} />
                        </button>
                    </form>



                    <p style={{ textAlign: 'center', marginTop: '2.5rem', color: 'var(--text-muted)', fontSize: '0.95rem', fontWeight: '600' }}>
                        {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
                        <button
                            onClick={() => setIsLogin(!isLogin)}
                            style={{ background: 'none', border: 'none', color: 'var(--primary-pastel)', cursor: 'pointer', textDecoration: 'underline', textUnderlineOffset: '4px', fontWeight: 'bold' }}
                        >
                            {isLogin ? 'Sign Up' : 'Sign In'}
                        </button>
                    </p>
                </motion.div>
            </div>

            {/* Right Side: Visuals/Info */}
            <div className="hero-pattern auth-visuals" style={{
                flex: '1.2',
                background: 'linear-gradient(135deg, var(--primary-pastel) 0%, #075985 100%)',
                display: 'none',
                lg: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                padding: '6rem',
                color: 'white',
                position: 'relative',
                overflow: 'hidden'
            }}>
                <div style={{ position: 'relative', zIndex: 2 }}>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <h2 style={{ fontSize: '3.5rem', color: 'white', textAlign: 'left', lineHeight: 1.1, marginBottom: '2rem' }}>
                            The smartest way to <br />
                            <span style={{ opacity: 0.8 }}>prepare for interviews.</span>
                        </h2>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', marginTop: '4rem' }}>
                            <AuthFeature
                                icon={<Sparkles size={24} />}
                                title="AI-Powered Personalization"
                                description="Questions tailored to your unique background, whether technical or behavioral."
                            />
                            <AuthFeature
                                icon={<Zap size={24} />}
                                title="Real-time Feedback"
                                description="Instant insights on your accuracy and communication."
                            />
                            <AuthFeature
                                icon={<Trophy size={24} />}
                                title="Industry Standards"
                                description="Curated content from top-tier tech companies."
                            />
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 }}
                        className="glass-card"
                        style={{
                            marginTop: '5rem',
                            padding: '2rem',
                            borderRadius: '1.5rem',
                            background: 'rgba(255,255,255,0.1)',
                            border: '1px solid rgba(255,255,255,0.2)'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                            <div style={{ width: '3rem', height: '3rem', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <CheckCircle2 size={24} />
                            </div>
                            <div>
                                <p style={{ margin: 0, fontWeight: 'bold' }}>Interview Complete!</p>
                                <p style={{ margin: 0, fontSize: '0.875rem', opacity: 0.8 }}>Score: 92/100</p>
                            </div>
                        </div>
                        <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: 1.6, opacity: 0.9 }}>
                            "Your explanation of distributed systems was excellent. Consider elaborating more on data consistency trade-offs in your next session."
                        </p>
                    </motion.div>
                </div>

                {/* Decorative Circles */}
                <div style={{ position: 'absolute', top: '-10%', right: '-10%', width: '400px', height: '400px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', zIndex: 1 }} />
                <div style={{ position: 'absolute', bottom: '-5%', left: '-5%', width: '300px', height: '300px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', zIndex: 1 }} />
            </div>

            <style>{`
                @media (min-width: 1025px) {
                    .auth-visuals { display: flex !important; }
                }
                @media (max-width: 1024px) {
                    .auth-visuals { display: none !important; }
                }
            `}</style>
        </div>
    );
};

const AuthFeature = ({ icon, title, description }) => (
    <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
        <div style={{
            width: '3.5rem',
            height: '3.5rem',
            borderRadius: '1rem',
            background: 'rgba(255,255,255,0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
        }}>
            {icon}
        </div>
        <div>
            <h4 style={{ fontSize: '1.25rem', color: 'white', textAlign: 'left', marginBottom: '0.25rem' }}>{title}</h4>
            <p style={{ margin: 0, opacity: 0.8, fontSize: '1rem' }}>{description}</p>
        </div>
    </div>
);

export default AuthPage;
