import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Calendar, 
    ChevronRight, 
    MessageSquare, 
    X, 
    CheckCircle2, 
    AlertCircle, 
    Trophy,
    Target,
    TrendingUp,
    Clock,
    User,
    Bot,
    FileText
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const stripReportEmojis = (report = '') => report
    .replace(/\p{Extended_Pictographic}/gu, '')
    .replace(/[\uFE0E\uFE0F]/g, '')
    .replace(/[ \t]+$/gm, '');

const HistoryPage = ({ history = [] }) => {
    const [selectedInterview, setSelectedInterview] = useState(null);

    const getStatusColor = (status) => {
        if (!status) return 'var(--text-muted)';
        const s = status.toLowerCase();
        if (s.includes('strong') || s.includes('hire') || s.includes('evaluated')) return '#10b981';
        if (s.includes('good') || s.includes('hire')) return 'var(--primary-pastel)';
        if (s.includes('potential') || s.includes('meets')) return 'var(--accent-pastel)';
        return 'var(--text-muted)';
    };

    if (selectedInterview) {
        return (
            <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
                <button 
                    onClick={() => setSelectedInterview(null)}
                    style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '0.5rem', 
                        background: 'none', 
                        border: 'none', 
                        color: 'var(--text-muted)', 
                        cursor: 'pointer',
                        marginBottom: '2rem',
                        fontSize: '1rem',
                        padding: 0
                    }}
                >
                    <X size={20} /> Back to History
                </button>

                <div className="block-container" style={{ padding: 0, overflow: 'hidden' }}>
                    <div style={{ 
                        padding: '2.5rem', 
                        background: 'linear-gradient(135deg, var(--bg-main) 0%, var(--bg-pastel) 100%)',
                        borderBottom: '1px solid var(--border-pastel)',
                        textAlign: 'left'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                            <div>
                                <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    {selectedInterview.topic}
                                    <span style={{ 
                                        fontSize: '0.875rem', 
                                        padding: '0.25rem 0.75rem', 
                                        borderRadius: '1rem', 
                                        background: 'var(--card-bg)',
                                        color: getStatusColor(selectedInterview.status),
                                        border: `1px solid ${getStatusColor(selectedInterview.status)}`,
                                        fontWeight: 600
                                    }}>
                                        {selectedInterview.status || 'Completed'}
                                    </span>
                                </h2>
                                <p style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Calendar size={16} /> {selectedInterview.date}
                                </p>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
                            <div style={{ background: 'var(--bg-pastel)', padding: '1rem', borderRadius: '0.75rem', textAlign: 'center', border: '1px solid var(--border-pastel)' }}>
                                <p style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Questions Asked</p>
                                <h4 style={{ margin: 0, color: 'var(--primary-pastel)', fontSize: '1.5rem' }}>
                                    {selectedInterview.stats?.questions_asked || (Array.isArray(selectedInterview.messages) ? selectedInterview.messages.filter(m => ['bot', 'interviewer', 'ai'].includes(m.speaker?.toLowerCase())).length : 0)}
                                </h4>
                            </div>
                            <div style={{ background: 'var(--bg-pastel)', padding: '1rem', borderRadius: '0.75rem', textAlign: 'center', border: '1px solid var(--border-pastel)' }}>
                                <p style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Your Responses</p>
                                <h4 style={{ margin: 0, color: 'var(--secondary-pastel)', fontSize: '1.5rem' }}>
                                    {selectedInterview.stats?.responses_given || (Array.isArray(selectedInterview.messages) ? selectedInterview.messages.filter(m => ['user', 'candidate', 'human'].includes(m.speaker?.toLowerCase())).length : 0)}
                                </h4>
                            </div>
                        </div>
                    </div>

                    <div style={{ padding: '2.5rem', textAlign: 'left' }}>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <FileText size={24} color="var(--primary-pastel)" />
                            Evaluation Report
                        </h3>
                        <div className="report-content evaluation-report">
                            {selectedInterview.report ? (
                                <ReactMarkdown>{stripReportEmojis(selectedInterview.report)}</ReactMarkdown>
                            ) : (
                                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                                    No detailed report available for this session.
                                </div>
                            )}
                        </div>
                    </div>

                    <div style={{ padding: '2.5rem', borderTop: '1px solid var(--border-pastel)', textAlign: 'left' }}>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <MessageSquare size={24} color="var(--primary-pastel)" />
                            Transcript
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            {Array.isArray(selectedInterview.messages) && selectedInterview.messages.length > 0 ? (
                                selectedInterview.messages.map((msg, i) => {
                                    const spk = msg.speaker?.toLowerCase() || '';
                                    const isUser = ['human', 'candidate', 'user'].includes(spk);
                                    return (
                                        <div key={i} style={{
                                            display: 'flex',
                                            gap: '1rem',
                                            flexDirection: isUser ? 'row-reverse' : 'row',
                                            alignItems: 'flex-start'
                                        }}>
                                            <div style={{
                                                width: '2.5rem',
                                                height: '2.5rem',
                                                borderRadius: '0.5rem',
                                                background: isUser ? 'var(--primary-pastel)' : 'var(--bg-pastel)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                color: isUser ? 'white' : 'var(--primary-pastel)',
                                                flexShrink: 0,
                                                border: isUser ? '2px solid var(--primary-pastel)' : '2px solid var(--border-pastel)'
                                            }}>
                                                {isUser ? <User size={18} /> : <Bot size={18} />}
                                            </div>
                                            <div style={{
                                                maxWidth: '80%',
                                                padding: '1rem 1.5rem',
                                                borderRadius: '1rem',
                                                background: isUser 
                                                    ? 'linear-gradient(135deg, var(--primary-pastel), #075985)' 
                                                    : 'var(--card-bg)',
                                                color: isUser ? 'white' : 'var(--text-main)',
                                                fontSize: '0.9375rem',
                                                lineHeight: '1.6',
                                                border: isUser 
                                                    ? '2px solid var(--primary-pastel)' 
                                                    : '2px solid var(--border-pastel)',
                                                boxShadow: isUser 
                                                    ? '0 4px 12px rgba(3, 105, 161, 0.3)' 
                                                    : 'var(--shadow-soft)'
                                            }}>
                                                <div style={{
                                                    fontSize: '0.75rem',
                                                    fontWeight: 'bold',
                                                    marginBottom: '0.5rem',
                                                    opacity: 0.8,
                                                    textTransform: 'uppercase',
                                                    letterSpacing: '0.05em'
                                                }}>
                                                    {isUser ? 'You' : 'INTERA AI'}
                                                </div>
                                                {msg.text}
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                                    No message history available for this session.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto', textAlign: 'left' }}>
            <header style={{ marginBottom: '2.5rem' }}>
                <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Interview History</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.125rem' }}>Review your past performance and interview transcripts.</p>
            </header>

            {history.length === 0 ? (
                <div className="block-container" style={{ padding: '4rem', textAlign: 'center' }}>
                    <div style={{
                        width: '4rem',
                        height: '4rem',
                        background: 'var(--bg-pastel)',
                        borderRadius: '1rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 1.5rem',
                        color: 'var(--text-muted)'
                    }}>
                        <MessageSquare size={32} />
                    </div>
                    <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>No interviews yet</h3>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Complete your first practice session to see it here.</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {history.map((item, i) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.05 }}
                            onClick={() => setSelectedInterview(item)}
                            className="block-container"
                            style={{
                                margin: 0,
                                padding: '1.5rem 2rem',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                transition: 'transform 0.2s ease',
                                border: '2px solid transparent'
                            }}
                            whileHover={{ scale: 1.01, borderColor: 'var(--primary-pastel)' }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                                <div style={{
                                    width: '3.5rem',
                                    height: '3.5rem',
                                    background: 'var(--bg-pastel)',
                                    borderRadius: '1rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'var(--primary-pastel)'
                                }}>
                                    <Target size={24} />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>{item.topic}</h3>
                                    <div style={{ display: 'flex', gap: '1.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                                            <Calendar size={14} /> {item.date}
                                        </span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                                            <MessageSquare size={14} /> {Array.isArray(item.messages) ? item.messages.length : 0} messages
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <span style={{ 
                                    fontSize: '0.75rem', 
                                    padding: '0.25rem 0.625rem', 
                                    borderRadius: '1rem', 
                                    background: 'var(--bg-pastel)',
                                    color: getStatusColor(item.status),
                                    fontWeight: 600,
                                    textTransform: 'uppercase'
                                }}>
                                    {item.status || 'Completed'}
                                </span>
                                <ChevronRight size={20} color="var(--text-muted)" />
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default HistoryPage;
