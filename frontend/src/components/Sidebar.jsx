import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    UserCircle,
    MessageSquare,
    Settings,
    LogOut,
    BrainCircuit,
    Menu,
    X,
    Sparkles,
    ChevronRight
} from 'lucide-react';
import { motion } from 'framer-motion';

const Sidebar = ({ user, isGuest, onSignOut }) => {
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);

    const navItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
        { icon: Sparkles, label: 'Practice Arena', path: '/practice' },
        { icon: BrainCircuit, label: 'Live Interview', path: '/live' },
        { icon: UserCircle, label: 'Profile', path: '/profile' },
        { icon: MessageSquare, label: 'History', path: '/history' },
        { icon: Settings, label: 'Settings', path: '/settings' },
    ];

    const toggleSidebar = () => setIsOpen(!isOpen);

    return (
        <>
            <button onClick={toggleSidebar} className="mobile-toggle" style={{
                background: 'var(--card-bg)',
                border: '1px solid var(--border-pastel)',
                boxShadow: 'var(--shadow-soft)',
                borderRadius: '0.75rem',
                padding: '0.75rem'
            }}>
                {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`} style={{
                background: 'var(--card-bg)',
                borderRight: '1px solid var(--border-pastel)',
                boxShadow: '10px 0 30px -15px rgba(0,0,0,0.05)'
            }}>
                <div className="sidebar-logo" onClick={() => navigate('/')} style={{ padding: '2rem 1.5rem', marginBottom: '1rem' }}>
                    <div className="logo-icon" style={{
                        width: '2.5rem',
                        height: '2.5rem',
                        background: 'linear-gradient(135deg, var(--primary-pastel) 0%, #075985 100%)',
                        borderRadius: '0.75rem',
                        boxShadow: '0 8px 16px -4px rgba(3, 105, 161, 0.4)'
                    }}>
                        <BrainCircuit size={20} />
                    </div>
                    <div className="text-left">
                        <h1 style={{ fontSize: '1.5rem', textAlign: 'left', margin: 0, fontFamily: 'Outfit', letterSpacing: '-0.02em' }}>INTERA</h1>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <Sparkles size={10} style={{ color: 'var(--primary-pastel)' }} />
                            <p style={{ fontSize: '9px', color: 'var(--primary-pastel)', fontWeight: '800', letterSpacing: '0.1em', textTransform: 'uppercase', margin: 0 }}>AI Power</p>
                        </div>
                    </div>
                </div>

                <nav className="nav-links" style={{ padding: '0 1rem' }}>
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={() => setIsOpen(false)}
                            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '1rem',
                                padding: '1rem 1.25rem',
                                borderRadius: '1rem',
                                textDecoration: 'none',
                                color: 'var(--text-muted)',
                                fontWeight: '600',
                                transition: 'all 0.2s ease',
                                marginBottom: '0.5rem'
                            }}
                        >
                            <item.icon size={20} />
                            <span style={{ flex: 1 }}>{item.label}</span>
                            <ChevronRight size={14} className="chevron" style={{ opacity: 0, transition: 'all 0.2s ease' }} />
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar-footer" style={{ padding: '1.5rem', borderTop: '1px solid var(--border-pastel)', marginTop: 'auto' }}>
                    <div className="user-profile-card" style={{
                        background: 'var(--bg-pastel)',
                        borderRadius: '1.25rem',
                        padding: '1rem',
                        marginBottom: '1rem',
                        border: '1px solid var(--border-pastel)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem'
                    }}>
                        <div className="user-avatar" style={{
                            width: '2.5rem',
                            height: '2.5rem',
                            background: 'var(--card-bg)',
                            borderRadius: '0.75rem',
                            color: 'var(--primary-pastel)',
                            fontSize: '1rem',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                        }}>
                            {isGuest ? 'G' : user?.name?.[0] || 'U'}
                        </div>
                        <div style={{ overflow: 'hidden', textAlign: 'left' }}>
                            <p style={{ fontSize: '13px', fontWeight: 'bold', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{isGuest ? 'Guest User' : user?.name}</p>
                            <p style={{ fontSize: '10px', color: 'var(--text-muted)', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{isGuest ? 'Limited Access' : user?.email}</p>
                        </div>
                    </div>

                    <button
                        onClick={onSignOut}
                        className="btn btn-secondary w-full"
                        style={{
                            border: 'none',
                            background: 'transparent',
                            color: '#ef4444',
                            fontSize: '14px',
                            fontWeight: 'bold',
                            justifyContent: 'flex-start',
                            padding: '0.75rem 1rem'
                        }}
                    >
                        <LogOut size={18} />
                        <span>Sign Out</span>
                    </button>
                </div>
            </aside>

            {isOpen && <div className="mobile-overlay" onClick={toggleSidebar} style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(0,0,0,0.2)',
                backdropFilter: 'blur(4px)',
                zIndex: 40
            }} />}

            <style>{`
                .nav-item:hover {
                    background: var(--bg-pastel) !important;
                    color: var(--text-main) !important;
                }
                .nav-item:hover .chevron {
                    opacity: 1 !important;
                    transform: translateX(4px);
                }
                .nav-item.active {
                    background: var(--primary-light) !important;
                    color: var(--primary-pastel) !important;
                }
                .nav-item.active .chevron {
                    opacity: 1 !important;
                }
                .sidebar-open {
                    transform: translateX(0) !important;
                }
            `}</style>
        </>
    );
};

export default Sidebar;
