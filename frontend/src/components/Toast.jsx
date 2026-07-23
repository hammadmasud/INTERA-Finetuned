import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

const Toast = ({ message, type = 'info', onClose, duration = 5000 }) => {
    useEffect(() => {
        if (duration) {
            const timer = setTimeout(() => {
                onClose();
            }, duration);
            return () => clearTimeout(timer);
        }
    }, [duration, onClose]);

    const variants = {
        initial: { opacity: 0, y: 50, scale: 0.9 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: 20, scale: 0.9 }
    };

    const colors = {
        success: 'var(--primary-pastel)', // Using your theme colors
        error: '#ef4444',
        info: '#3b82f6',
        warning: '#f59e0b'
    };

    const icons = {
        success: CheckCircle,
        error: AlertCircle,
        info: Info,
        warning: AlertCircle
    };

    const Icon = icons[type];

    return (
        <motion.div
            layout
            variants={variants}
            initial="initial"
            animate="animate"
            exit="exit"
            style={{
                position: 'fixed',
                bottom: '2rem',
                right: '2rem',
                background: 'var(--card-bg)',
                padding: '1rem 1.5rem',
                borderRadius: '1rem',
                boxShadow: 'var(--shadow-soft)',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                zIndex: 9999,
                minWidth: '300px',
                border: '2px solid var(--border-pastel)',
                borderLeft: `6px solid ${colors[type]}`
            }}
        >
            <div style={{ color: colors[type] }}>
                <Icon size={24} />
            </div>
            <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontWeight: '500', color: 'var(--text-main)' }}>{message}</p>
            </div>
            <button
                onClick={onClose}
                style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-muted)',
                    padding: '0.25rem'
                }}
            >
                <X size={18} />
            </button>
        </motion.div>
    );
};

export default Toast;
