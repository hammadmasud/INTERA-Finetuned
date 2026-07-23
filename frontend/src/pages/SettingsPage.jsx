import React, { useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { API_ENDPOINTS } from '../api/config';
import {
    Settings,
    Bell,
    Lock,
    Eye,
    Moon,
    Globe,
    Shield,
    Database,
    Trash2,
    Save,
    LogOut,
    User,
    AlertTriangle
} from 'lucide-react';

const SettingsPage = ({ user, onSignOut, showToast, darkMode, setDarkMode }) => {
    const [notifications, setNotifications] = useState(true);
    const [privacyMode, setPrivacyMode] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleClearHistory = async () => {
        if (!window.confirm('Are you sure you want to clear all your interview history? This cannot be undone.')) return;

        setLoading(true);
        try {
            await axios.delete(API_ENDPOINTS.INTERVIEW.CLEAR_HISTORY(user.email));
            showToast('History cleared successfully!', 'success');
            setTimeout(() => window.location.reload(), 1500);
        } catch (err) {
            console.error(err);
            showToast('Failed to clear history.', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteAccount = async () => {
        if (!window.confirm('CRITICAL: Are you sure you want to delete your account? All your data and history will be permanently removed.')) return;

        setLoading(true);
        try {
            await axios.delete(API_ENDPOINTS.AUTH.DELETE_ACCOUNT(user.email));
            showToast('Account deleted successfully.', 'success');
            setTimeout(() => onSignOut(), 1500);
        } catch (err) {
            console.error(err);
            showToast('Failed to delete account.', 'error');
        } finally {
            setLoading(false);
        }
    };

    const sections = [
        {
            title: 'Account Settings',
            icon: User,
            items: [
                { label: 'Full Name', value: user?.name || '', type: 'input' },
                { label: 'Email Address', value: user?.email || '', type: 'input' },
                { label: 'Password', value: '••••••••••••', type: 'password_input' },
            ]
        },
        {
            title: 'Preferences',
            icon: Settings,
            items: [
                { label: 'Dark Mode', value: darkMode, setter: setDarkMode, type: 'toggle' },
            ]
        },

        {
            title: 'Data Management',
            icon: Database,
            items: [
                { label: 'Clear All History', value: 'Delete Forever', type: 'danger', action: handleClearHistory },
                { label: 'Delete Account', value: 'Permanently Remove', type: 'danger', action: handleDeleteAccount },
            ]
        },
        {
            title: 'Session',
            icon: LogOut,
            items: [
                { label: 'Log Out', value: 'Sign Out of INTERA', type: 'button', action: onSignOut },
            ]
        }
    ];

    return (
        <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto', textAlign: 'left' }}>
            <header style={{ marginBottom: '3rem' }}>
                <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <Settings size={36} style={{ color: 'var(--primary-pastel)' }} />
                    Settings
                </h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.125rem' }}>Manage your account preferences and data security.</p>
            </header>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                {sections.map((section, idx) => (
                    <motion.section
                        key={idx}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="block-container"
                        style={{ margin: 0, padding: '2rem' }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-pastel)', paddingBottom: '1rem' }}>
                            <section.icon size={20} style={{ color: 'var(--primary-pastel)' }} />
                            <h3 style={{ fontSize: '1.25rem', margin: 0 }}>{section.title}</h3>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            {section.items.map((item, i) => (
                                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ flex: 1 }}>
                                        <p style={{ fontWeight: 'bold', margin: 0, fontSize: '0.9375rem', marginBottom: '0.5rem' }}>{item.label}</p>

                                        {item.type === 'input' || item.type === 'password_input' ? (
                                            <input
                                                type={item.type === 'password_input' ? 'password' : 'text'}
                                                value={item.value}
                                                readOnly
                                                style={{
                                                    width: '100%',
                                                    maxWidth: '300px',
                                                    padding: '0.5rem 1rem',
                                                    borderRadius: '0.5rem',
                                                    border: '1px solid var(--border-pastel)',
                                                    background: 'var(--bg-pastel)',
                                                    color: 'var(--text-muted)',
                                                    cursor: 'not-allowed'
                                                }}
                                            />
                                        ) : item.type !== 'toggle' && item.type !== 'button' && item.type !== 'danger' && (
                                            <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.875rem' }}>{item.value}</p>
                                        )}
                                    </div>

                                    {item.type === 'toggle' ? (
                                        <button
                                            onClick={() => item.setter(!item.value)}
                                            style={{
                                                width: '3.5rem',
                                                height: '1.75rem',
                                                borderRadius: '1rem',
                                                background: item.value ? 'var(--primary-pastel)' : 'var(--border-pastel)',
                                                border: 'none',
                                                position: 'relative',
                                                cursor: 'pointer',
                                                transition: 'all 0.3s ease'
                                            }}
                                        >
                                            <div style={{
                                                width: '1.25rem',
                                                height: '1.25rem',
                                                background: 'white',
                                                borderRadius: '50%',
                                                position: 'absolute',
                                                top: '0.25rem',
                                                left: item.value ? '2rem' : '0.25rem',
                                                transition: 'all 0.3s ease'
                                            }} />
                                        </button>
                                    ) : item.type === 'danger' ? (
                                        <button
                                            onClick={item.action}
                                            disabled={loading}
                                            className="btn"
                                            style={{ background: '#fee2e2', color: '#dc2626', border: '1px solid #fecaca', padding: '0.5rem 1rem', fontSize: '13px' }}
                                        >
                                            <Trash2 size={16} />
                                            {item.value}
                                        </button>
                                    ) : (item.type === 'button' || item.type === 'select') && (
                                        <button 
                                            className="btn btn-secondary" 
                                            style={{ 
                                                padding: '0.5rem 1rem', 
                                                fontSize: '13px',
                                                color: item.label === 'Log Out' ? '#ef4444' : 'inherit',
                                                borderColor: item.label === 'Log Out' ? '#fecaca' : 'var(--border-pastel)',
                                                background: item.label === 'Log Out' ? '#fef2f2' : 'var(--bg-pastel)'
                                            }}
                                            onClick={item.action}
                                        >
                                            {item.label === 'Log Out' && <LogOut size={16} style={{ marginRight: '0.5rem' }} />}
                                            {item.value}
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </motion.section>
                ))}

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                    <button className="btn btn-secondary" style={{ padding: '0.75rem 2rem' }}>Cancel</button>
                    <button className="btn btn-primary" style={{ padding: '0.75rem 2rem' }}>
                        <Save size={18} />
                        Save Changes
                    </button>
                </div>

            </div>
        </div>
    );
};

export default SettingsPage;
