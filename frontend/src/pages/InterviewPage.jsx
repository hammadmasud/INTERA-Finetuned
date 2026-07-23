import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Send,
    RotateCcw,
    BrainCircuit,
    User,
    Bot,
    Sparkles,
    ChevronRight,
    Info,
    BarChart3,
    Trophy,
    XCircle,
    Code,
    Play,
    Mic,
    MicOff,
    Volume2,
    VolumeX
} from 'lucide-react';
import axios from 'axios';
import { API_ENDPOINTS } from '../api/config';


const InterviewPage = ({ user, isGuest, state, setState, showToast }) => {
    const {
        topic,
        isStarted,
        isEnded,
        messages,
        metrics,
        sessionId,
        currentQuestion,
        difficulty
    } = state;

    const location = useLocation();
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [isCodeVisible, setIsCodeVisible] = useState(false);

    // Code Editor State
    const [code, setCode] = useState('// Write your solution here\nprint("Hello World")');
    const [codeOutput, setCodeOutput] = useState(null);
    const [isRunningCode, setIsRunningCode] = useState(false);
    const [codeLanguage, setCodeLanguage] = useState('python');

    const [speakingMsgId, setSpeakingMsgId] = useState(null);
    const [isRecording, setIsRecording] = useState(false);
    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);
    const currentAudioRef = useRef(null);

    const scrollRef = useRef(null);

    // Helper to update state
    const updateState = (updates) => setState(prev => ({ ...prev, ...updates }));

    const handleEndInterview = () => {
        updateState({ 
            isStarted: false, 
            isEnded: false,
            messages: [], 
            topic: '',
            metrics: { technical: 0, analytical: 0, communication: 0, behavioral: 0, score: 0 },
            currentQuestion: ''
        });
    };

    // Handle Auto-Start from Dashboard
    useEffect(() => {
        if (location.state?.autoStart && location.state?.topic) {
            // First reset the state
            updateState({
                isStarted: false,
                isEnded: false,
                messages: [],
                topic: location.state.topic,
                metrics: { technical: 0, analytical: 0, communication: 0, behavioral: 0, score: 0 },
                currentQuestion: '',
                sessionId: Math.random().toString(36).substring(7)
            });
            
            // We need to wait for state update or use the values directly in a helper
            const triggerAutoStart = async () => {
                setLoading(true);
                try {
                    const res = await axios.post(API_ENDPOINTS.INTERVIEW.START, {
                        topic: location.state.topic,
                        session_id: Math.random().toString(36).substring(7), // new session id
                        candidate_name: user?.name || (isGuest ? "Guest" : "Candidate"),
                        resume_text: user?.resume_text || ""
                    });
                    updateState({
                        isStarted: true,
                        topic: location.state.topic,
                        currentQuestion: res.data.question,
                        messages: [{ type: 'bot', text: res.data.question }]
                    });
                } catch (err) {
                    console.error('Auto-start error:', err);
                    const msg = err.response?.data?.detail || err.message || 'Unknown error';
                    showToast(msg, 'error');
                } finally {
                    setLoading(false);
                }
            };
            triggerAutoStart();
            
            // Clear location state so it doesn't re-trigger on refresh
            window.history.replaceState({}, document.title);
        }
    }, [location.state]);

    // Auto-reset session when entering Practice Arena if it was already ended
    useEffect(() => {
        if (!location.state?.autoStart && (isEnded || messages.length > 0)) {
            handleEndInterview();
        }
    }, []);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, loading]);

    const handleTTS = async (text, msgId) => {
        try {
            if (currentAudioRef.current) {
                currentAudioRef.current.pause();
                const wasThisMsg = speakingMsgId === msgId;
                setSpeakingMsgId(null);
                currentAudioRef.current = null;
                if (wasThisMsg) return; // Toggle off
            }
            
            setSpeakingMsgId(msgId);
            const res = await axios.post(API_ENDPOINTS.UTILS.TTS, { text });
            if (res.data.audio_base64) {
                const audio = new Audio(`data:audio/wav;base64,${res.data.audio_base64}`);
                currentAudioRef.current = audio;
                audio.onended = () => setSpeakingMsgId(null);
                audio.play();
            } else {
                setSpeakingMsgId(null);
            }
        } catch (err) {
            console.error('TTS failed', err);
            setSpeakingMsgId(null);
        }
    };

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            
            // Check supported mime types
            const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4';
            const recorder = new MediaRecorder(stream, { mimeType });
            
            mediaRecorderRef.current = recorder;
            audioChunksRef.current = [];

            recorder.ondataavailable = (e) => {
                if (e.data.size > 0) audioChunksRef.current.push(e.data);
            };

            recorder.onstop = async () => {
                const mimeType = mediaRecorderRef.current.mimeType;
                const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
                const reader = new FileReader();
                reader.onloadend = async () => {
                    const base64 = reader.result.split(',')[1];
                    handleSTT(base64);
                };
                reader.readAsDataURL(audioBlob);
                stream.getTracks().forEach(track => track.stop());
            };

            recorder.start();
            setIsRecording(true);
        } catch (err) {
            showToast('Microphone access denied', 'error');
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    };

    const handleSTT = async (base64) => {
        setLoading(true);
        try {
            const res = await axios.post(API_ENDPOINTS.UTILS.STT, { audio_base64: base64 });
            if (res.data.text) {
                setInput(res.data.text);
                showToast('Transcription complete', 'success');
            }
        } catch (err) {
            showToast('Transcription failed', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleRunCode = async () => {
        setIsRunningCode(true);
        setCodeOutput(null);
        try {
            const res = await axios.post(API_ENDPOINTS.UTILS.RUN_CODE, {
                language: codeLanguage,
                code: code
            });
            setCodeOutput(res.data.output || res.data.stdout || res.data.error || "No output");
        } catch (err) {
            setCodeOutput("Execution failed.");
        } finally {
            setIsRunningCode(false);
        }
    };

    const startInterview = async (e) => {
        e.preventDefault();
        if (!topic) return;
        setLoading(true);

        // Prime the audio system (crucial for autoplay)
        const silentAudio = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFRm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAA==');
        silentAudio.play().catch(() => { });

        try {
            // Validate topic first
            const valRes = await axios.post(API_ENDPOINTS.UTILS.VALIDATE_TOPIC, { topic });
            if (!valRes.data.valid) {
                showToast(valRes.data.message, 'warning');
                setLoading(false);
                return;
            }

            const res = await axios.post(API_ENDPOINTS.INTERVIEW.START, {
                topic,
                session_id: sessionId,
                candidate_name: user?.name || (isGuest ? "Guest" : "Candidate"),
                resume_text: user?.resume_text || ""
            });
            updateState({
                isStarted: true,
                currentQuestion: res.data.question,
                messages: [{ type: 'bot', text: res.data.question }]
            });
            // Editor stays closed unless manually toggled
        } catch (err) {
            console.error('Start Interview Error:', err);
            const msg = err.response?.data?.detail || err.message || 'Unknown error';
            showToast(`Failed to start interview: ${msg}`, 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const userMsg = input.trim();
        setInput('');
        updateState({ messages: [...messages, { type: 'user', text: userMsg }] });
        setLoading(true);

        try {
            const res = await axios.post(API_ENDPOINTS.INTERVIEW.ANSWER, {
                answer: userMsg,
                topic,
                session_id: sessionId,
                candidate_name: user?.name || (isGuest ? "Guest" : "Candidate"),
                resume_text: user?.resume_text || "",
                current_difficulty: difficulty || "Medium",
                current_question: currentQuestion
            });

            updateState({
                difficulty: res.data.new_difficulty || difficulty,
                messages: [
                    ...messages,
                    { type: 'user', text: userMsg },
                    ...(res.data.feedback ? [{ type: 'bot', text: res.data.feedback, isFeedback: true }] : []),
                    ...(res.data.next_question ? [{ type: 'bot', text: res.data.next_question }] : [])
                ],
                currentQuestion: res.data.next_question,
                metrics: res.data.metrics || metrics
            });
        } catch (err) {
            alert("Failed to process answer.");
        } finally {
            setLoading(false);
        }
    };

    if (!isStarted) {
        return (
            <div className="center-container" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="block-container" style={{ padding: '4rem', textAlign: 'center', maxWidth: '32rem' }}>
                    <div className="logo-icon" style={{ margin: '0 auto 2rem' }}>
                        <BrainCircuit size={40} />
                    </div>
                    <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Practice Arena</h2>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>Interview practice with real-time AI feedback and optional voice support.</p>
                    <div style={{ 
                        display: 'inline-flex', 
                        alignItems: 'center', 
                        gap: '0.5rem', 
                        padding: '0.4rem 0.8rem', 
                        borderRadius: '2rem', 
                        background: user?.resume_filename ? '#ecfdf5' : '#fef2f2', 
                        color: user?.resume_filename ? '#059669' : '#ef4444',
                        fontSize: '0.75rem',
                        fontWeight: 'bold',
                        marginBottom: '2rem',
                        border: `1px solid ${user?.resume_filename ? '#d1fae5' : '#fee2e2'}`
                    }}>
                        {user?.resume_filename ? '✓ Resume Active' : '⚠ No Resume Active'}
                    </div>
                    <form onSubmit={startInterview} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <input
                            type="text"
                            value={topic}
                            onChange={(e) => updateState({ topic: e.target.value })}
                            placeholder="e.g. Frontend Development..."
                            style={{ fontSize: '1.125rem', padding: '1rem' }}
                            autoFocus
                        />

                        <button type="submit" className="btn btn-primary" style={{ padding: '1rem' }} disabled={loading}>
                            {loading ? 'Starting...' : 'Start Practice Session'}
                            <ChevronRight size={24} />
                        </button>
                    </form>
                </motion.div>
            </div>
        );
    }

    return (
        <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-main)' }}>
            <header className="block-container" style={{ margin: '1rem', padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <Sparkles size={24} style={{ color: 'var(--primary-pastel)' }} />
                    <h3 style={{ margin: 0 }}>{topic} Practice</h3>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button onClick={() => setIsCodeVisible(!isCodeVisible)} className="btn btn-secondary">
                        <Code size={18} /> {isCodeVisible ? 'Hide Editor' : 'Show Editor'}
                    </button>
                    <button onClick={handleEndInterview} className="btn btn-secondary" style={{ color: '#dc2626' }}>
                        <XCircle size={16} /> Exit
                    </button>
                </div>
            </header>

            <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 350px', gap: '1rem', padding: '1rem', minHeight: 0 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minHeight: 0 }}>
                    {currentQuestion && (
                        <div className="block-container" style={{ margin: 0, padding: '1.5rem', background: 'var(--primary-pastel)', color: 'white', maxWidth: 'none' }}>
                            <p style={{ margin: 0, fontSize: '1.125rem', fontWeight: '500' }}>{currentQuestion}</p>
                        </div>
                    )}
                    <div className="block-container" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 0, margin: 0, overflow: 'hidden', maxWidth: 'none' }}>
                        <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
                            <AnimatePresence>
                                {messages.map((msg, i) => (
                                    <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                                        <div style={{ width: '2.5rem', height: '2.5rem', borderRadius: '0.5rem', background: msg.type === 'user' ? 'var(--primary-pastel)' : 'var(--bg-pastel)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            {msg.type === 'user' ? <User size={20} color="white" /> : <Bot size={20} />}
                                        </div>
                                        <div style={{ flex: 1, background: 'var(--bg-pastel)', padding: '1rem', borderRadius: '0.75rem', border: '1px solid var(--border-pastel)' }}>
                                            {msg.isFeedback && <div style={{ fontSize: '0.75rem', color: 'var(--primary-pastel)', fontWeight: 'bold', marginBottom: '0.25rem' }}>FEEDBACK</div>}
                                            <p style={{ margin: 0 }}>{msg.text}</p>
                                            {msg.type === 'bot' && (
                                                <button 
                                                    onClick={() => handleTTS(msg.text, i)}
                                                    style={{ 
                                                        marginTop: '0.5rem', 
                                                        background: 'none', 
                                                        border: 'none', 
                                                        cursor: 'pointer', 
                                                        color: speakingMsgId === i ? '#ef4444' : 'var(--primary-pastel)', 
                                                        display: 'flex', 
                                                        alignItems: 'center', 
                                                        gap: '0.25rem',
                                                        fontSize: '0.75rem',
                                                        fontWeight: 'bold',
                                                        padding: 0
                                                    }}
                                                >
                                                    {speakingMsgId === i ? (
                                                        <><VolumeX size={14} /> Stop</>
                                                    ) : (
                                                        <><Volume2 size={14} /> Listen</>
                                                    )}
                                                </button>
                                            )}
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                        <div style={{ padding: '1rem', borderTop: '1px solid var(--border-pastel)' }}>
                            <form onSubmit={handleSend} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                <button 
                                    type="button"
                                    onClick={isRecording ? stopRecording : startRecording}
                                    className={`btn ${isRecording ? 'btn-danger' : 'btn-secondary'}`}
                                    style={{ 
                                        borderRadius: '50%', 
                                        width: '40px', 
                                        height: '40px', 
                                        padding: 0,
                                        background: isRecording ? '#ef4444' : 'var(--bg-pastel)',
                                        color: isRecording ? 'white' : 'var(--primary-pastel)',
                                        border: isRecording ? 'none' : '1px solid var(--border-pastel)',
                                        position: 'relative'
                                    }}
                                >
                                    {isRecording ? <><div className="pulse-ring" style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '2px solid #ef4444' }} /><Mic size={20} /></> : <Mic size={20} />}
                                </button>
                                <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder={isRecording ? "Listening..." : "Type your answer..."} style={{ flex: 1 }} disabled={loading || isRecording} />
                                <button type="submit" className="btn btn-primary" disabled={!input.trim() || loading || isRecording}><Send size={20} /></button>
                            </form>
                        </div>
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className="block-container" style={{ margin: 0, padding: '1rem' }}>
                        <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0 0 1rem' }}><Info size={18} /> Tips</h4>
                        <ul style={{ paddingLeft: '1.25rem', margin: 0, fontSize: '0.875rem' }}>
                            <li>Be concise and technical.</li>
                            <li>Explain your process.</li>
                        </ul>
                    </div>
                    <div className="block-container" style={{ flex: 1, margin: 0, padding: '1.5rem' }}>
                        <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0 0 1.5rem' }}><BarChart3 size={18} /> Session Progress</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <div style={{ padding: '1rem', background: 'var(--bg-pastel)', borderRadius: '0.75rem', border: '1px solid var(--border-pastel)' }}>
                                <p style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Exchange Count</p>
                                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                                    <span style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary-pastel)' }}>
                                        {messages.filter(m => m.type === 'user').length}
                                    </span>
                                    <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Responses</span>
                                </div>
                            </div>

                            <div style={{ padding: '1rem', background: 'var(--bg-pastel)', borderRadius: '0.75rem', border: '1px solid var(--border-pastel)', marginTop: 'auto' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-pastel)', marginBottom: '0.5rem' }}>
                                    <Sparkles size={16} />
                                    <span style={{ fontSize: '12px', fontWeight: 'bold' }}>AI Insight</span>
                                </div>
                                <p style={{ fontSize: '13px', margin: 0, color: 'var(--text-main)', lineHeight: '1.5' }}>
                                    INTERA is analyzing your responses for a final narrative evaluation. Be specific and detailed in your answers.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {isCodeVisible && (
                <div style={{ height: '400px', background: '#1e293b', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ padding: '0.5rem 1rem', display: 'flex', justifyContent: 'space-between', color: 'white' }}>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <select value={codeLanguage} onChange={(e) => setCodeLanguage(e.target.value)} style={{ background: '#334155', color: 'white', border: 'none' }}>
                                <option value="python">Python</option>
                                <option value="javascript">JavaScript</option>
                            </select>
                            <button onClick={handleRunCode} disabled={isRunningCode} style={{ background: '#10b981', color: 'white', border: 'none', padding: '0.25rem 1rem', borderRadius: '4px' }}>
                                {isRunningCode ? 'Running...' : 'Run Code'}
                            </button>
                        </div>
                    </div>
                    <textarea value={code} onChange={(e) => setCode(e.target.value)} style={{ flex: 1, background: '#0f172a', color: '#e2e8f0', padding: '1rem', fontFamily: 'monospace', resize: 'none' }} />
                    <pre style={{ height: '100px', background: 'black', color: '#4ade80', padding: '1rem', margin: 0, overflowY: 'auto' }}>{codeOutput || '// Output...'}</pre>
                </div>
            )}

            <AnimatePresence>
                {loading && (
                    <div style={{ position: 'fixed', inset: 0, background: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
                        <div style={{ textAlign: 'center' }}>
                            <RotateCcw className="spin" size={40} />
                            <p>Processing...</p>
                        </div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default InterviewPage;
