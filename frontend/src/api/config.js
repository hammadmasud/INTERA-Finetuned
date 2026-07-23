const API_BASE_URL = 'http://localhost:8000';
const WS_BASE_URL = 'ws://localhost:8000';

export const API_ENDPOINTS = {
    AUTH: {
        LOGIN: `${API_BASE_URL}/auth/login`,
        SIGNUP: `${API_BASE_URL}/auth/signup`,
        RESUME_UPLOAD: `${API_BASE_URL}/auth/upload/resume`,
        DELETE_ACCOUNT: (email) => `${API_BASE_URL}/auth/delete/${email}`,
    },
    INTERVIEW: {
        START: `${API_BASE_URL}/interview/start`,
        ANSWER: `${API_BASE_URL}/interview/answer`,
        SAVE: `${API_BASE_URL}/interview/save`,
        REPORT: `${API_BASE_URL}/interview/report`,
        HISTORY: (email) => `${API_BASE_URL}/interview/history/${email}`,
        CLEAR_HISTORY: (email) => `${API_BASE_URL}/interview/clear/${email}`,
    },
    UTILS: {
        STT: `${API_BASE_URL}/utils/stt`,
        TTS: `${API_BASE_URL}/utils/tts`,
        RUN_CODE: `${API_BASE_URL}/utils/run_code`,
        VALIDATE_TOPIC: `${API_BASE_URL}/utils/validate-topic`,
    },
    WEBSOCKET: {
        INTERVIEW: `${WS_BASE_URL}/ws/interview`,
    }
};
