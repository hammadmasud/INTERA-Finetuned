import React from 'react';
import { motion } from 'framer-motion';
import {
    Trophy,
    Target,
    TrendingUp,
    Calendar,
    ChevronRight,
    PlayCircle,
    Clock,
    Award,
    Sparkles,
    Zap,
    ArrowUpRight,
    Code2,
    Database,
    Layout,
    Shield,
    UserCircle,
    Users
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const DashboardPage = ({ user, isGuest, history = [] }) => {
    const navigate = useNavigate();

    const stats = [
        { label: 'Interviews Completed', value: (history?.length || 0).toString(), icon: Trophy, color: 'var(--primary-pastel)', trend: '+2 this week' },
        { label: 'Total Exchanges', value: (Array.isArray(history) ? history.reduce((acc, curr) => acc + (Array.isArray(curr.messages) ? curr.messages.length : 0), 0) : 0).toString(), icon: Target, color: 'var(--secondary-pastel)', trend: 'Active Participant' },
        { label: 'Topics Explored', value: (Array.isArray(history) ? new Set(history.map(h => h.topic)).size : 0).toString(), icon: TrendingUp, color: 'var(--accent-pastel)', trend: 'Diverse Skills' },
    ];

    const recentActivity = history.slice(0, 3);

    const quickStartTopics = [
        { name: 'React Frontend', icon: Layout, color: '#38bdf8' },
        { name: 'Python Backend', icon: Code2, color: '#0369a1' },
        { name: 'System Design', icon: Database, color: '#d97706' },
        { name: 'Security', icon: Shield, color: '#059669' },
    ];

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    return (
        <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
            {/* Premium Welcome Banner */}
            <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{
                    background: 'linear-gradient(135deg, var(--primary-pastel) 0%, #075985 100%)',
                    borderRadius: '2rem',
                    padding: '3rem',
                    color: 'white',
                    marginBottom: '3rem',
                    position: 'relative',
                    overflow: 'hidden',
                    boxShadow: '0 20px 40px -15px rgba(99, 102, 241, 0.3)'
                }}
            >
                <div style={{ position: 'relative', zIndex: 2 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                        <Sparkles size={20} />
                        <span style={{ fontWeight: 'bold', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.1em', opacity: 0.9 }}>Your AI Career Partner</span>
                    </div>
                    <h1 style={{ fontSize: '3rem', marginBottom: '1rem', color: 'white', textAlign: 'left' }}>
                        Welcome back, {isGuest ? 'Guest' : user?.name?.split(' ')[0]}!
                    </h1>
                    <p style={{ fontSize: '1.125rem', opacity: 0.9, maxWidth: '32rem', marginBottom: '2rem' }}>
                        You're doing great! You've completed {history.length} sessions so far.
                        Ready to level up your career today?
                    </p>
                    <button
                        onClick={() => navigate('/live')}
                        className="btn"
                        style={{ background: 'var(--card-bg)', color: 'var(--primary-pastel)', padding: '1rem 2rem', fontSize: '1rem' }}
                    >
                        <PlayCircle size={20} />
                        Start New Interview
                    </button>
                </div>
                {/* Decorative Elements */}
                <div style={{ position: 'absolute', top: '-20%', right: '-10%', width: '300px', height: '300px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', zIndex: 1 }} />
                <div style={{ position: 'absolute', bottom: '-10%', right: '10%', width: '150px', height: '150px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', zIndex: 1 }} />
            </motion.div>

            {/* Stats Grid */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid-responsive"
                style={{ marginBottom: '3rem' }}
            >
                {stats.map((stat, i) => (
                    <motion.div
                        key={i}
                        variants={itemVariants}
                        className="block-container"
                        style={{ margin: 0, padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem', position: 'relative', overflow: 'hidden' }}
                    >
                        <div style={{
                            width: '3.5rem',
                            height: '3.5rem',
                            background: 'var(--bg-pastel)',
                            borderRadius: '1rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: stat.color
                        }}>
                            <stat.icon size={28} />
                        </div>
                        <div style={{ textAlign: 'left' }}>
                            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: 0, fontWeight: '600' }}>{stat.label}</p>
                            <h3 style={{ fontSize: '1.75rem', margin: 0, fontFamily: 'Outfit' }}>{stat.value}</h3>
                            <p style={{ fontSize: '0.75rem', color: '#10b981', margin: 0, fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                <ArrowUpRight size={12} /> {stat.trend}
                            </p>
                        </div>
                    </motion.div>
                ))}
            </motion.div>

            {/* Quick Start Topics */}
            <section style={{ marginBottom: '3rem' }}>
                <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', textAlign: 'left' }}>Quick Practice Sessions</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                    {quickStartTopics.map((topic, i) => (
                        <motion.div
                            key={i}
                            whileHover={{ y: -5, borderColor: 'var(--primary-pastel)' }}
                            onClick={() => navigate('/practice', { state: { topic: topic.name, autoStart: true } })}
                            className="block-container"
                            style={{ margin: 0, padding: '1.5rem', cursor: 'pointer', textAlign: 'center' }}
                        >
                            <div style={{ color: topic.color, marginBottom: '1rem' }}>
                                <topic.icon size={32} />
                            </div>
                            <h4 style={{ fontSize: '1rem', margin: 0 }}>{topic.name}</h4>
                        </motion.div>
                    ))}
                </div>
            </section>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', alignItems: 'start' }}>
                {/* Recent Activity */}
                <div className="block-container" style={{ margin: 0, padding: '2rem', textAlign: 'left' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Recent Practice Sessions</h3>
                        <button onClick={() => navigate('/history')} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '13px' }}>View All History</button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {recentActivity.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '3rem' }}>
                                <Zap size={48} style={{ color: 'var(--border-pastel)', marginBottom: '1rem' }} />
                                <p style={{ color: 'var(--text-muted)' }}>No sessions yet. Start your first practice!</p>
                            </div>
                        ) : (
                            recentActivity.map((activity, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '1.25rem',
                                        background: 'var(--bg-pastel)',
                                        borderRadius: '1rem',
                                        border: '1px solid var(--border-pastel)',
                                        transition: 'all 0.2s ease'
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <div style={{
                                            width: '2.5rem',
                                            height: '2.5rem',
                                            background: 'var(--card-bg)',
                                            borderRadius: '0.75rem',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: 'var(--primary-pastel)'
                                        }}>
                                            <Calendar size={18} />
                                        </div>
                                        <div>
                                            <p style={{ fontWeight: 'bold', margin: 0 }}>{activity.topic}</p>
                                            <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>{activity.date}</p>
                                        </div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                            <span style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--primary-pastel)', background: 'var(--bg-pastel)', padding: '4px 8px', borderRadius: '4px', textTransform: 'uppercase' }}>{activity.status || 'Completed'}</span>
                                        </div>
                                        <button
                                            onClick={() => navigate('/history', { state: { sessionId: activity.session_id } })}
                                            style={{ background: 'none', border: 'none', color: 'var(--primary-pastel)', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', padding: 0, marginTop: '4px' }}
                                        >
                                            View Report <ChevronRight size={12} />
                                        </button>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </div>
                </div>

                {/* Preparation Tips & Milestones */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <div className="block-container" style={{ margin: 0, padding: '2rem', textAlign: 'left', background: 'var(--primary-light)', border: 'none' }}>
                        <h3 style={{ fontSize: '1.125rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Award size={20} style={{ color: 'var(--primary-pastel)' }} />
                            Next Milestone
                        </h3>
                        <div style={{ marginBottom: '1.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '0.75rem' }}>
                                <span style={{ fontWeight: 'bold' }}>Interview Pro</span>
                                <span style={{ color: 'var(--primary-pastel)', fontWeight: 'bold' }}>{history.length}/10 sessions</span>
                            </div>
                            <div style={{ height: '10px', background: 'var(--bg-pastel)', borderRadius: '5px', overflow: 'hidden' }}>
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${Math.min(100, (history.length / 10) * 100)}%` }}
                                    transition={{ duration: 1 }}
                                    style={{ height: '100%', background: 'var(--primary-pastel)' }}
                                />
                            </div>
                        </div>
                        <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                            Complete {10 - history.length} more sessions to unlock your "Interview Pro" badge and detailed career insights.
                        </p>
                    </div>

                    <div className="block-container" style={{ margin: 0, padding: '2rem', textAlign: 'left' }}>
                        <h3 style={{ fontSize: '1.125rem', marginBottom: '1.5rem' }}>Preparation Tips</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                            {[
                                { tip: 'Review your System Design feedback.', icon: Database },
                                { tip: 'Try a behavioral session today.', icon: Users },
                                { tip: 'Update your resume skills.', icon: UserCircle }
                            ].map((item, i) => (
                                <div key={i} style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                    <div style={{ color: 'var(--primary-pastel)', opacity: 0.7 }}><item.icon size={18} /></div>
                                    <span style={{ fontSize: '14px', color: 'var(--text-main)', fontWeight: '500' }}>{item.tip}</span>
                                </div>
                            ))}
                        </div>
                    </div>


                </div>
            </div>
        </div>
    );
};

export default DashboardPage;
