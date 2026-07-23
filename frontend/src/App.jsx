import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import ProfilePage from './pages/ProfilePage';
import LiveInterviewPage from './pages/LiveInterviewPage';
import InterviewPage from './pages/InterviewPage';
import DashboardPage from './pages/DashboardPage';
import HistoryPage from './pages/HistoryPage';
import SettingsPage from './pages/SettingsPage';
import Sidebar from './components/Sidebar';
import Toast from './components/Toast';
import axios from 'axios';
import { API_ENDPOINTS } from './api/config';

function App() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('intera_user');
    if (!savedUser) return null;
    const parsed = JSON.parse(savedUser);
    
    // Check if this is a fresh browser session
    const isNewSession = !sessionStorage.getItem('intera_session_active');
    
    if (isNewSession) {
      sessionStorage.setItem('intera_session_active', 'true');
      return { ...parsed, resume_text: '', resume_filename: null };
    }
    
    // It's just a page refresh, keep the resume
    return parsed;
  });
  const [isGuest, setIsGuest] = useState(false);
  const [history, setHistory] = useState([]);
  const [toast, setToast] = useState(null);
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('intera_dark_mode') === 'true';
  });

  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
    localStorage.setItem('intera_dark_mode', darkMode);
  }, [darkMode]);

  const showToast = (message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
  };

  const closeToast = () => {
    setToast(null);
  };

  // Persist user to localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('intera_user', JSON.stringify(user));
      // Fetch history when user is set and has an email
      if (user.email) {
        fetchHistory(user.email);
      }
    } else {
      localStorage.removeItem('intera_user');
      setHistory([]); // Clear history on logout
    }
  }, [user]);

  const fetchHistory = async (email) => {
    if (!email) return;
    try {
      const res = await axios.get(API_ENDPOINTS.INTERVIEW.HISTORY(email));
      if (res.data && Array.isArray(res.data.history)) {
        setHistory(res.data.history.reverse()); // Show newest first
      }
    } catch (err) {
      console.error('Failed to fetch history:', err);
      // Don't show toast here to avoid spamming on load, but log it
    }
  };

  // Lifted Interview State for Persistence
  const [interviewState, setInterviewState] = useState({
    topic: '',
    isStarted: false,
    isEnded: false,
    messages: [],
    metrics: { technical: 0, analytical: 0, communication: 0, behavioral: 0, score: 0 },
    sessionId: Math.random().toString(36).substring(7),
    report: null,
    currentQuestion: '',
    difficulty: 'Medium',
    useMic: false,
    useSpeech: false
  });

  const saveToHistory = async (session) => {
    // 1. Update local state for immediate feedback (optimistic update)
    const newEntry = {
      ...session,
      id: Date.now(), // Temporary ID
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    };

    // Update local state immediately so user sees it
    setHistory(prev => [newEntry, ...prev]);

    // 2. Persist to backend
    if (user?.email) {
      try {
        await axios.post(API_ENDPOINTS.INTERVIEW.SAVE, {
          email: user.email,
          topic: session.topic,
          session_id: session.sessionId,
          messages: session.messages,
          metrics: session.metrics,
          report: session.report || "Report generation failed, but session saved.",
          status: session.status || "Strong Hire"
        });
        console.log('Interview persisted to DB');
        showToast('Interview saved to history', 'success');

        // 3. Fetch fresh history from DB to ensure consistency (and get real IDs)
        fetchHistory(user.email);
      } catch (err) {
        console.error('Failed to persist interview:', err);
        showToast('Failed to save to database. Data is local only.', 'warning');
      }
    }
  };

  const handleSignOut = () => {
    setUser(null);
    setIsGuest(false);
    setHistory([]);
    setInterviewState({
      topic: '',
      isStarted: false,
      isEnded: false,
      messages: [],
      metrics: { technical: 0, analytical: 0, communication: 0, behavioral: 0, score: 0 },
      sessionId: Math.random().toString(36).substring(7),
      report: null,
      currentQuestion: '',
      difficulty: 'Medium',
      useMic: false,
      useSpeech: false
    });
    showToast('Signed out successfully', 'info');
  };

  const isAuthenticated = user || isGuest;

  return (
    <Router>
      <div className="app-container">
        {isAuthenticated && <Sidebar user={user} isGuest={isGuest} onSignOut={handleSignOut} />}
        <main className={`main-content ${isAuthenticated ? 'with-sidebar' : ''}`}>
          <Routes>
            <Route path="/" element={<LandingPage setIsGuest={setIsGuest} isAuthenticated={isAuthenticated} />} />
            <Route path="/auth" element={<AuthPage setUser={setUser} showToast={showToast} />} />
            <Route
              path="/dashboard"
              element={isAuthenticated ? <DashboardPage user={user} isGuest={isGuest} history={history} /> : <Navigate to="/" />}
            />
            <Route
              path="/profile"
              element={isAuthenticated ? <ProfilePage user={user} setUser={setUser} showToast={showToast} /> : <Navigate to="/" />}
            />
            {/* Added History Route */}
            <Route
              path="/history"
              element={isAuthenticated ? <HistoryPage history={history} /> : <Navigate to="/" />}
            />
            <Route
              path="/settings"
              element={isAuthenticated ? <SettingsPage user={user} onSignOut={handleSignOut} showToast={showToast} darkMode={darkMode} setDarkMode={setDarkMode} /> : <Navigate to="/" />}
            />
            <Route
              path="/live"
              element={isAuthenticated ? (
                <LiveInterviewPage
                  user={user}
                  isGuest={isGuest}
                  state={interviewState}
                  setState={setInterviewState}
                  onSave={saveToHistory}
                  showToast={showToast}
                />
              ) : <Navigate to="/" />}
            />
            <Route
              path="/practice"
              element={isAuthenticated ? (
                <InterviewPage
                  user={user}
                  isGuest={isGuest}
                  state={interviewState}
                  setState={setInterviewState}
                  onSave={saveToHistory}
                  showToast={showToast}
                />
              ) : <Navigate to="/" />}
            />
            <Route path="*" element={<Navigate to={isAuthenticated ? "/dashboard" : "/"} />} />
          </Routes>
        </main>

        <AnimatePresence>
          {toast && (
            <Toast
              key={toast.id}
              message={toast.message}
              type={toast.type}
              onClose={closeToast}
            />
          )}
        </AnimatePresence>
      </div>
    </Router>
  );
}

export default App;
