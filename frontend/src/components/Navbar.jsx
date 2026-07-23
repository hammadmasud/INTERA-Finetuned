import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BrainCircuit, Menu, X } from 'lucide-react';
import { motion } from 'framer-motion';

const Navbar = ({ isAuthenticated }) => {
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = React.useState(false);

    return (
        <nav style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 1000,
            background: 'var(--bg-pastel)',
            opacity: 0.95,
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid var(--border-pastel)',
            padding: '1rem 2rem'
        }}>
            <div style={{
                maxWidth: '1200px',
                margin: '0 auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
            }}>
                <div
                    onClick={() => navigate('/')}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}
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

                {/* Desktop Menu */}
                <div style={{ display: 'none', md: 'flex', alignItems: 'center', gap: '2rem' }} className="desktop-menu">
                    <a href="#features" style={{ textDecoration: 'none', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.9rem' }}>Features</a>
                    <a href="#how-it-works" style={{ textDecoration: 'none', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.9rem' }}>How it Works</a>
                    {!isAuthenticated ? (
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button
                                onClick={() => navigate('/auth', { state: { mode: 'login' } })}
                                className="btn btn-secondary"
                                style={{ padding: '0.6rem 1.5rem', fontSize: '0.9rem' }}
                            >
                                Sign In
                            </button>
                            <button
                                onClick={() => navigate('/auth', { state: { mode: 'signup' } })}
                                className="btn btn-primary"
                                style={{ padding: '0.6rem 1.5rem', fontSize: '0.9rem' }}
                            >
                                Get Started
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="btn btn-primary"
                            style={{ padding: '0.6rem 1.5rem', fontSize: '0.9rem' }}
                        >
                            Dashboard
                        </button>
                    )}
                </div>

                {/* Mobile Toggle */}
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    style={{ display: 'block', md: 'none', background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer' }}
                    className="mobile-menu-toggle"
                >
                    {isOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>

            {/* Mobile Menu Overlay */}
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        background: 'var(--card-bg)',
                        padding: '2rem',
                        borderBottom: '2px solid var(--border-pastel)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '1.5rem',
                        zIndex: 999
                    }}
                >
                    <a href="#features" onClick={() => setIsOpen(false)} style={{ textDecoration: 'none', color: 'var(--text-main)', fontWeight: '700' }}>Features</a>
                    <a href="#how-it-works" onClick={() => setIsOpen(false)} style={{ textDecoration: 'none', color: 'var(--text-main)', fontWeight: '700' }}>How it Works</a>
                    {!isAuthenticated ? (
                        <>
                            <button onClick={() => { navigate('/auth', { state: { mode: 'login' } }); setIsOpen(false); }} className="btn btn-secondary w-full">Sign In</button>
                            <button onClick={() => { navigate('/auth', { state: { mode: 'signup' } }); setIsOpen(false); }} className="btn btn-primary w-full">Get Started</button>
                        </>
                    ) : (
                        <button onClick={() => { navigate('/dashboard'); setIsOpen(false); }} className="btn btn-primary w-full">Dashboard</button>
                    )}
                </motion.div>
            )}

            <style>{`
                @media (min-width: 769px) {
                    .desktop-menu { display: flex !important; }
                    .mobile-menu-toggle { display: none !important; }
                }
            `}</style>
        </nav>
    );
};

export default Navbar;
