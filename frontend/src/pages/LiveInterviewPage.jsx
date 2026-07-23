import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BrainCircuit, Mic, MicOff, Volume2, VolumeX, Pause, Play, Send,
  ChevronRight, Clock, Wifi, WifiOff, AlertCircle, X
} from 'lucide-react';
import axios from 'axios';
import { API_ENDPOINTS } from '../api/config';

const WS_URL = API_ENDPOINTS.WEBSOCKET.INTERVIEW;
const SESSION_DURATION = 15 * 60; // 15 minutes in seconds
const SILENCE_THRESHOLD = 0.012;  // RMS silence detection level
const SILENCE_DELAY_MS = 60000;    // ms of silence before auto pause

// ─── Waveform visualiser bars ───────────────────────────────────────────────
function WaveBar({ active }) {
  return (
    <motion.span
      style={{
        display: 'inline-block', width: '3px', borderRadius: '2px',
        background: active ? 'var(--primary-pastel)' : 'var(--border-pastel)',
        margin: '0 1px',
      }}
      animate={active ? { height: ['6px', '18px', '8px', '20px', '6px'] } : { height: '6px' }}
      transition={active ? { repeat: Infinity, duration: 0.8, ease: 'easeInOut' } : {}}
    />
  );
}

// ─── Timer display ───────────────────────────────────────────────────────────
function Timer({ seconds }) {
  const m = String(Math.floor(seconds / 60)).padStart(2, '0');
  const s = String(seconds % 60).padStart(2, '0');
  const pct = ((SESSION_DURATION - seconds) / SESSION_DURATION) * 100;
  const urgent = seconds < 300;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      <Clock size={14} style={{ color: urgent ? '#ef4444' : 'var(--text-muted)' }} />
      <span style={{
        fontFamily: 'monospace', fontSize: '0.875rem', fontWeight: 700,
        color: urgent ? '#ef4444' : 'var(--text-muted)',
        letterSpacing: '0.05em',
      }}>{m}:{s}</span>
      <div style={{ width: '60px', height: '4px', background: 'var(--border-pastel)', borderRadius: '2px', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: urgent ? '#ef4444' : 'var(--primary-pastel)', borderRadius: '2px', transition: 'width 1s linear' }} />
      </div>
    </div>
  );
}

// ─── Chat bubble ─────────────────────────────────────────────────────────────
function ChatBubble({ msg, onReplay }) {
  const isUser = msg.speaker === 'candidate';
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      style={{
        display: 'flex',
        justifyContent: isUser ? 'flex-end' : 'flex-start',
        marginBottom: '0.75rem',
      }}
    >
      {!isUser && (
        <div style={{
          width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0,
          background: 'linear-gradient(135deg, var(--primary-pastel), #075985)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginRight: '0.5rem', marginTop: '4px',
        }}>
          <BrainCircuit size={16} color="white" />
        </div>
      )}
      <div style={{ maxWidth: '70%' }}>
        <div style={{
          padding: '0.85rem 1.1rem',
          borderRadius: isUser ? '1.2rem 1.2rem 0.25rem 1.2rem' : '1.2rem 1.2rem 1.2rem 0.25rem',
          background: isUser ? 'var(--primary-pastel)' : 'var(--card-bg)',
          color: isUser ? 'white' : 'var(--text-main)',
          border: isUser ? 'none' : '2px solid var(--border-pastel)',
          fontSize: '0.95rem',
          lineHeight: 1.6,
          boxShadow: 'var(--shadow-soft)',
        }}>
          {isUser ? msg.text : (msg.revealedText !== undefined ? (msg.revealedText || '▋') : msg.text)}
        </div>
        {msg.audio && !isUser && (
          <button onClick={() => onReplay(msg.audio)} style={{
            marginTop: '4px', background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--primary-pastel)', fontSize: '11px', display: 'flex',
            alignItems: 'center', gap: '3px', padding: '2px 4px',
          }}>
            <Volume2 size={12} /> Replay
          </button>
        )}
        {msg.type === 'error' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px', color: '#ef4444', fontSize: '12px' }}>
            <AlertCircle size={12} /> {msg.text}
          </div>
        )}
      </div>
      {isUser && (
        <div style={{
          width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0,
          background: 'var(--bg-pastel)', border: '2px solid var(--border-pastel)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginLeft: '0.5rem', marginTop: '4px', fontWeight: 700,
          color: 'var(--primary-pastel)', fontSize: '0.85rem',
        }}>Y</div>
      )}
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function LiveInterviewPage({ user, showToast }) {
  const [phase, setPhase] = useState('setup');   // 'setup' | 'live' | 'ended'
  const [topic, setTopic] = useState('');
  const [messages, setMessages] = useState([]);
  const [micState, setMicState] = useState('idle'); // 'idle' | 'recording' | 'paused'
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [wsStatus, setWsStatus] = useState('disconnected'); // 'connected'|'disconnected'|'error'
  const [timeLeft, setTimeLeft] = useState(SESSION_DURATION);
  const [vadActive, setVadActive] = useState(false);
  const [isStarting, setIsStarting] = useState(false);

  const isRecording = micState === 'recording';
  const isPaused = micState === 'paused';

  const audioChunksRef = useRef([]);
  const wsRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const vadFrameRef = useRef(null);
  const currentAudioRef = useRef(null);
  const timerRef = useRef(null);
  const scrollRef = useRef(null);
  const sessionIdRef = useRef(Math.random().toString(36).slice(2, 10));
  const micStateRef = useRef('idle'); // mirrors micState for closures
  const receivedInitialResponseRef = useRef(false);
  const startInFlightRef = useRef(false);

  // Auto-scroll to bottom
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  // Countdown timer
  useEffect(() => {
    if (phase !== 'live') return;
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { endSession(); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [phase]);

  // Cleanup on unmount
  useEffect(() => () => cleanup(), []);

  const cleanup = () => {
    clearInterval(timerRef.current);
    cancelAnimationFrame(vadFrameRef.current);
    clearTimeout(silenceTimerRef.current);
    // Inline mic teardown (cleanupMicrophone defined later, use refs directly)
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try { mediaRecorderRef.current.stop(); } catch (_) {}
    }
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    audioCtxRef.current?.close().catch(() => {});
    audioCtxRef.current = null;
    wsRef.current?.close();
    currentAudioRef.current?.pause();
  };

  // ── WebSocket ────────────────────────────────────────────────────────────
  const connectWS = useCallback((sid, t) => {
    const emailParam = user?.email ? `&email=${encodeURIComponent(user.email)}` : '';
    const resumeParam = user?.resume_text ? `&resume_text=${encodeURIComponent(user.resume_text.slice(0, 1500))}` : '';
    const ws = new WebSocket(`${WS_URL}?session_id=${sid}&topic=${encodeURIComponent(t)}${emailParam}${resumeParam}`);
    ws.onopen = () => setWsStatus('connected');
    ws.onclose = () => setWsStatus('disconnected');
    ws.onerror = () => {
      setWsStatus('error');
      showToast && showToast('Could not connect to the live interview server.', 'error');
    };
    ws.onmessage = (ev) => {
      try {
        const data = JSON.parse(ev.data);
        if (data.type === 'transcript') {
          setMessages(p => [...p, { speaker: 'candidate', text: data.text, id: Date.now() }]);
        } else if (data.type === 'ai_response') {
          receivedInitialResponseRef.current = true;
          const msgId = Date.now();
          if (data.audio) {
            setMessages(p => [...p, { speaker: 'ai', text: data.text, revealedText: '', audio: data.audio, id: msgId }]);
            playAudio(data.audio, data.text, msgId);
          } else {
            setMessages(p => [...p, { speaker: 'ai', text: data.text, revealedText: data.text, id: msgId }]);
          }
        } else if (data.type === 'error') {
          showToast && showToast(data.text, 'warning');
          if (!receivedInitialResponseRef.current) {
            setPhase('setup');
          }
        } else if (data.type === 'session_end') {
          // Backend signaled time is up — end gracefully
          setTimeout(() => endSession(), 1500);
        }
      } catch (e) { console.error('WS parse error', e); }
    };
    wsRef.current = ws;
  }, []);

  // ── Audio playback ────────────────────────────────────────────────────────
  const playAudio = (base64, fullText = null, msgId = null) => {
    if (!base64) return;
    try {
      currentAudioRef.current?.pause();
      const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
      const blob = new Blob([bytes], { type: 'audio/wav' });
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      currentAudioRef.current = audio;

      let interval = null;

      audio.onloadedmetadata = () => {
        if (fullText && msgId) {
          const words = fullText.split(' ');
          const totalMs = audio.duration * 1000;
          // Add a slight buffer to the total time so text finishes exactly as audio ends
          const msPerWord = (totalMs * 0.95) / words.length; 
          let wordIndex = 0;

          interval = setInterval(() => {
            wordIndex++;
            const revealed = words.slice(0, wordIndex).join(' ');
            setMessages(prev => prev.map(m =>
              m.id === msgId ? { ...m, revealedText: revealed } : m
            ));
            if (wordIndex >= words.length) clearInterval(interval);
          }, msPerWord);
        }
      };

      setIsSpeaking(true);

      audio.onended = () => {
        if (interval) clearInterval(interval);
        if (fullText && msgId) {
          setMessages(prev => prev.map(m =>
            m.id === msgId ? { ...m, revealedText: fullText } : m
          ));
        }
        setIsSpeaking(false);
        URL.revokeObjectURL(url);
        // Use ref instead of state to avoid stale closure bug
        if (micStateRef.current === 'idle') {
          startRecording();
        }
      };

      audio.onerror = (e) => {
        if (interval) clearInterval(interval);
        if (fullText && msgId) {
          setMessages(prev => prev.map(m =>
            m.id === msgId ? { ...m, revealedText: fullText } : m
          ));
        }
        console.error("Audio playback error", e);
        setIsSpeaking(false);
        URL.revokeObjectURL(url);
      };

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          if (interval) clearInterval(interval);
          if (fullText && msgId) {
            setMessages(prev => prev.map(m =>
              m.id === msgId ? { ...m, revealedText: fullText } : m
            ));
          }
          console.warn("Autoplay prevention:", error);
          setIsSpeaking(false);
        });
      }
    } catch (err) {
      console.error("Failed to play audio:", err);
      setIsSpeaking(false);
    }
  };

  const replayAudio = (base64) => { if (base64) playAudio(base64); };
  const stopAI = () => { currentAudioRef.current?.pause(); setIsSpeaking(false); };

  // ── VAD loop ──────────────────────────────────────────────────────────────
  const startVAD = (stream) => {
    if (!audioCtxRef.current) {
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      src.connect(analyser);
      analyserRef.current = analyser;
    }
    const analyser = analyserRef.current;
    const buf = new Float32Array(analyser.fftSize);

    const tick = () => {
      analyser.getFloatTimeDomainData(buf);
      const rms = Math.sqrt(buf.reduce((s, v) => s + v * v, 0) / buf.length);
      setVadActive(rms > SILENCE_THRESHOLD);
      if (rms > SILENCE_THRESHOLD) {
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = setTimeout(() => {
          if (micStateRef.current === 'recording') {
            pauseRecording();
          }
        }, SILENCE_DELAY_MS);
      }
      vadFrameRef.current = requestAnimationFrame(tick);
    };
    vadFrameRef.current = requestAnimationFrame(tick);
  };

  const sendTurn = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    cancelAnimationFrame(vadFrameRef.current);
    clearTimeout(silenceTimerRef.current);
    micStateRef.current = 'idle';
    setMicState('idle');
    setVadActive(false);
  };

  // ── Recording ─────────────────────────────────────────────────────────────
  const startRecording = async () => {
    if (wsRef.current?.readyState !== WebSocket.OPEN) return;
    if (micStateRef.current === 'recording') return;

    try {
      if (!streamRef.current) {
        streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      }

      if (micStateRef.current === 'paused' && mediaRecorderRef.current) {
        mediaRecorderRef.current.resume();
        micStateRef.current = 'recording';
        setMicState('recording');
        return;
      }

      audioChunksRef.current = [];
      const recorder = new MediaRecorder(streamRef.current, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        if (audioChunksRef.current.length === 0) return;
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });

        const reader = new FileReader();
        reader.onloadend = () => {
          const base64Audio = reader.result.split(',')[1];
          if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({ type: 'end_turn', audio: base64Audio }));
          }
        };
        reader.readAsDataURL(audioBlob);
      };

      recorder.start(100); 
      startVAD(streamRef.current);
      micStateRef.current = 'recording';
      setMicState('recording');
    } catch (err) {
      console.error('Mic error:', err);
      showToast && showToast('Microphone access denied', 'warning');
    }
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.pause();
    }
    micStateRef.current = 'paused';
    setMicState('paused');
    setVadActive(false);
    clearTimeout(silenceTimerRef.current);
  };

  const cleanupMicrophone = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    cancelAnimationFrame(vadFrameRef.current);
    clearTimeout(silenceTimerRef.current);
    audioCtxRef.current?.close().catch(() => { });
    audioCtxRef.current = null;
    micStateRef.current = 'idle';
    setMicState('idle');
    setVadActive(false);
  };

  // ── Toggle mic manually ───────────────────────────────────────────────────
  const toggleMic = () => {
    if (micStateRef.current === 'recording') {
      pauseRecording();
    } else if (micStateRef.current === 'paused' || micStateRef.current === 'idle') {
      startRecording();
    }
  };

  // ── Start session ─────────────────────────────────────────────────────────
  const startSession = async (e) => {
    e.preventDefault();
    if (!topic.trim()) return;
    if (startInFlightRef.current) return;
    startInFlightRef.current = true;
    setIsStarting(true);

    // 1. Validate topic first
    try {
      const valRes = await axios.post(API_ENDPOINTS.UTILS.VALIDATE_TOPIC, { topic: topic.trim() });
      if (!valRes.data.valid) {
        showToast && showToast(valRes.data.message, 'warning');
        setIsStarting(false);
        startInFlightRef.current = false;
        return;
      }
    } catch (err) {
      showToast && showToast('Validation failed. Please try again.', 'error');
      setIsStarting(false);
      startInFlightRef.current = false;
      return;
    }

    // 2. Prime the audio system (crucial for autoplay)
    const silentAudio = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFRm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAA==');
    silentAudio.play().catch(() => { });

    const sid = sessionIdRef.current;
    receivedInitialResponseRef.current = false;
    connectWS(sid, topic.trim());
    setPhase('live');
    setIsStarting(false);
    startInFlightRef.current = false;
    setMessages([]);
    setTimeLeft(SESSION_DURATION);

    // Note: startRecording will be called automatically after the first AI response 
    // or we can start it manually after a delay if the AI doesn't respond.
    setTimeout(() => {
      if (micStateRef.current === 'idle' && !isSpeaking) startRecording();
    }, 2500);
  };

  // ── End session ───────────────────────────────────────────────────────────
  const endSession = () => {
    clearInterval(timerRef.current);
    cleanupMicrophone();
    stopAI();
    wsRef.current?.close();
    setPhase('ended');
  };

  // ═══════════════════════════════════════════════════════════
  // RENDER: Setup screen
  // ═══════════════════════════════════════════════════════════
  if (phase === 'setup') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} style={{ width: '100%', maxWidth: '480px' }}>
          <div className="block-container" style={{ textAlign: 'center', padding: '3rem 2.5rem' }}>
            <div className="logo-icon" style={{ margin: '0 auto 1.5rem', width: '4rem', height: '4rem', background: 'linear-gradient(135deg, var(--primary-pastel), #075985)', borderRadius: '1.25rem', boxShadow: '0 12px 24px -6px rgba(3,105,161,0.4)' }}>
              <BrainCircuit size={28} color="white" />
            </div>
            <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Live AI Interview</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', fontSize: '1rem' }}>
              A real-time 15-minute conversation with INTERA. Speak naturally — silence detection handles turn-taking automatically.
            </p>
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
              {user?.resume_filename ? '✓ Resume Active for this session' : '⚠ No Resume Active - Generic Interview'}
            </div>
            <form onSubmit={startSession} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  placeholder="Interview topic  (e.g. System Design, React, Data Science)"
                  value={topic}
                  onChange={e => setTopic(e.target.value)}
                  autoFocus
                  required
                  style={{ paddingRight: '3rem' }}
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ padding: '1rem', fontSize: '1rem' }} disabled={!topic.trim() || isStarting}>
                {isStarting ? 'Starting...' : 'Start Live Session'} <ChevronRight size={18} />
              </button>
            </form>
            <p style={{ marginTop: '1.5rem', fontSize: '12px', color: 'var(--text-muted)' }}>
              🎤 Microphone required &nbsp;·&nbsp; 🔊 Speaker recommended
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════
  // RENDER: Ended screen
  // ═══════════════════════════════════════════════════════════
  if (phase === 'ended') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} style={{ width: '100%', maxWidth: '480px' }}>
          <div className="block-container" style={{ textAlign: 'center', padding: '3rem' }}>
            <div style={{ width: '4rem', height: '4rem', borderRadius: '50%', background: '#ecfdf5', border: '3px solid #6ee7b7', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
              <span style={{ fontSize: '1.75rem' }}>✓</span>
            </div>
            <h2 style={{ fontSize: '1.75rem', marginBottom: '0.75rem' }}>Session Complete</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
              Great work! Your {messages.length} exchanges have been recorded. A full evaluation report will be available in your history.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="btn btn-secondary" onClick={() => { setPhase('setup'); setTopic(''); setMessages([]); setTimeLeft(SESSION_DURATION); sessionIdRef.current = Math.random().toString(36).slice(2, 10); }}>
                New Session
              </button>
              <button className="btn btn-primary" onClick={() => window.location.href = '/history'}>
                View History
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════
  // RENDER: Live interview
  // ═══════════════════════════════════════════════════════════
  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-main, var(--bg-pastel))' }}>

      {/* ── Top bar ── */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0.875rem 1.5rem',
        background: 'var(--card-bg)', borderBottom: '2px solid var(--border-pastel)',
        boxShadow: 'var(--shadow-soft)', flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div className="logo-icon" style={{ width: '2.25rem', height: '2.25rem', borderRadius: '0.6rem', background: 'linear-gradient(135deg, var(--primary-pastel), #075985)' }}>
            <BrainCircuit size={16} color="white" />
          </div>
          <div>
            <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)' }}>{topic}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: wsStatus === 'connected' ? '#10b981' : '#ef4444', display: 'inline-block' }} />
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
                {wsStatus === 'connected' ? 'LIVE' : wsStatus.toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Timer seconds={timeLeft} />
          <button onClick={endSession} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', color: '#ef4444', borderColor: '#fecaca' }}>
            <X size={14} /> End
          </button>
        </div>
      </div>

      {/* ── Chat area ── */}
      <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: '1.5rem 1.5rem 1rem', maxWidth: '800px', width: '100%', margin: '0 auto', alignSelf: 'center' }}>
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '4rem 1rem' }}>
            <BrainCircuit size={40} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
            <p style={{ fontSize: '1rem' }}>INTERA is listening… speak after connecting.</p>
          </div>
        )}
        <AnimatePresence initial={false}>
          {messages.map(msg => (
            <ChatBubble key={msg.id} msg={msg} onReplay={replayAudio} />
          ))}
        </AnimatePresence>

        {/* AI typing / speaking indicator */}
        {isSpeaking && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary-pastel), #075985)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <BrainCircuit size={16} color="white" />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', background: 'var(--card-bg)', border: '2px solid var(--border-pastel)', padding: '0.6rem 1rem', borderRadius: '1rem 1rem 1rem 0.25rem', gap: '2px' }}>
              {[0, 1, 2, 3, 4, 5, 6].map(i => <WaveBar key={i} active={true} />)}
              <span style={{ marginLeft: '8px', fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>Speaking</span>
              <button onClick={stopAI} style={{ marginLeft: '8px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }} title="Stop AI audio">
                <VolumeX size={14} />
              </button>
            </div>
          </motion.div>
        )}
      </div>

      {/* ── Bottom controls ── */}
      <div style={{
        padding: '1rem 1.5rem 1.5rem',
        background: 'var(--card-bg)', borderTop: '2px solid var(--border-pastel)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', flexShrink: 0,
      }}>
        {/* Waveform */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2px', minWidth: '80px', justifyContent: 'center' }}>
          {[0, 1, 2, 3, 4, 5, 6].map(i => <WaveBar key={i} active={vadActive} />)}
        </div>

        {/* Play/Pause Mic Control */}
        <motion.button
          onClick={toggleMic}
          whileTap={{ scale: 0.92 }}
          style={{
            width: '64px', height: '64px', borderRadius: '50%', border: 'none',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: isRecording
              ? 'linear-gradient(135deg, #ef4444, #b91c1c)'
              : isPaused 
                ? 'linear-gradient(135deg, #f59e0b, #d97706)'
                : 'linear-gradient(135deg, var(--primary-pastel), #075985)',
            boxShadow: isRecording
              ? '0 0 0 8px rgba(239,68,68,0.15), 0 8px 20px -4px rgba(185,28,28,0.5)'
              : isPaused
                ? '0 0 0 8px rgba(245,158,11,0.15), 0 8px 20px -4px rgba(217,119,6,0.5)'
                : '0 8px 20px -4px rgba(3,105,161,0.5)',
            transition: 'all 0.25s ease',
          }}
        >
          {isRecording ? <Pause size={26} color="white" /> : isPaused ? <Play size={26} color="white" /> : <Mic size={26} color="white" />}
        </motion.button>

        {/* Send Button */}
        <AnimatePresence>
          {(isRecording || isPaused) && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={sendTurn}
              whileTap={{ scale: 0.92 }}
              style={{
                width: '48px', height: '48px', borderRadius: '50%', border: 'none',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'linear-gradient(135deg, #10b981, #059669)',
                boxShadow: '0 4px 12px -2px rgba(16,185,129,0.5)',
                color: 'white',
                marginLeft: '8px'
              }}
              title="Send Response Now"
            >
              <Send size={20} />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Status label */}
        <div style={{ minWidth: '80px', marginLeft: '8px' }}>
          <span style={{
            fontSize: '12px', fontWeight: 700, textTransform: 'uppercase',
            letterSpacing: '0.07em', color: isRecording ? '#ef4444' : isPaused ? '#f59e0b' : 'var(--text-muted)',
          }}>
            {isSpeaking ? '🔊 AI Speaking' : isRecording ? '🔴 Recording' : isPaused ? '⏸ Paused' : '🎤 Idle'}
          </span>
          {(isRecording || isPaused) && (
            <p style={{ fontSize: '10px', color: 'var(--text-muted)', margin: '2px 0 0' }}>
              {isRecording ? 'Silence auto-pauses' : 'Audio held'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
