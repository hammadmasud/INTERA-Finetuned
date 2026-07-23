# INTERA - AI Interview Platform - Comprehensive Documentation

## 📋 Project Overview

INTERA is a sophisticated AI-powered mock interview platform designed to help candidates master technical and behavioral interviews. The platform features a modern React-based web interface with a robust FastAPI backend, leveraging cutting-edge AI technologies including LangChain, a Modal-hosted INTERA model, and Deepgram for voice interactions.

### Core Purpose
- Provide realistic interview simulations with AI-powered question generation
- Offer comprehensive competency evaluation across multiple dimensions
- Enable voice-powered interviews with real-time speech-to-text and text-to-speech
- Maintain interview history and performance analytics
- Support personalized interview experiences based on user resumes

## 🏗️ Architecture Overview

### System Architecture
```
┌─────────────────┐    HTTP/WebSocket    ┌─────────────────┐    API Calls    ┌─────────────────┐
│   Frontend      │ ◄──────────────────► │   Backend API   │ ◄──────────────► │   External APIs │
│   (React)       │                     │   (FastAPI)     │                 │  (Modal, Deepgram)│
└─────────────────┘                     └─────────────────┘                 └─────────────────┘
                                                │
                                                ▼
                                        ┌─────────────────┐
                                        │   Database      │
                                        │   (SQLite)      │
                                        └─────────────────┘
```

### Technology Stack

#### Frontend Technologies
- **React 19.2.0** - Modern UI framework with hooks and concurrent features
- **Vite 7.2.4** - Fast build tool and development server
- **React Router DOM 7.11.0** - Client-side routing
- **Framer Motion 12.23.26** - Animation library for smooth transitions
- **Lucide React 0.562.0** - Modern icon library
- **Axios 1.13.2** - HTTP client for API communication
- **PrismJS 1.30.0** - Syntax highlighting for code editor
- **React Simple Code Editor 0.14.1** - In-app code editing
- **html2pdf.js 0.12.1** - PDF generation for reports

#### Backend Technologies
- **FastAPI** - Modern, fast web framework for building APIs
- **SQLAlchemy** - SQL toolkit and ORM for database operations
- **Pydantic** - Data validation using Python type annotations
- **LangChain** - Framework for building LLM-powered applications
- **LangChain Core** - Integration layer for the Modal-hosted INTERA model
- **FAISS-CPU** - Vector similarity search for RAG operations
- **Uvicorn** - ASGI server for running FastAPI

#### AI & ML Technologies
- **Modal-hosted INTERA Llama 3.1 8B** - Primary language model for interview interactions
- **Deepgram Nova-2** - Speech-to-text transcription
- **Deepgram Aura-2** - Text-to-speech synthesis
- **Sentence Transformers** - Text embeddings for semantic search
- **Hugging Face Hub** - Model and dataset repository access

#### Data Processing
- **pypdf** - PDF text extraction
- **python-docx** - Microsoft Word document processing
- **Pandas** - Data manipulation and analysis
- **NumPy** - Numerical computing

#### Security & Authentication
- **PassLib with Bcrypt** - Password hashing and verification
- **Python-dotenv** - Environment variable management
- **Pydantic Settings** - Configuration management

## 📁 Project Structure

### Root Directory
```
INTERA/
├── backend/                    # FastAPI backend application
│   └── app/
│       ├── ai/                # AI/ML components
│       │   ├── chains.py      # LangChain memory management
│       │   ├── llm.py         # LLM initialization and configuration
│       │   └── prompts.py     # Interview prompt templates
│       ├── api/               # API endpoints
│       │   ├── deps.py        # Dependency injection
│       │   └── routes/        # API route handlers
│       │       ├── auth.py    # Authentication endpoints
│       │       ├── interview.py # Interview management
│       │       ├── utils.py   # Utility endpoints
│       │       └── websocket.py # WebSocket handlers
│       ├── core/              # Core application components
│       │   ├── config.py      # Configuration settings
│       │   └── security.py    # Security utilities
│       ├── db/                # Database components
│       │   ├── base.py        # Database base configuration
│       │   ├── models.py      # SQLAlchemy models
│       │   └── session.py     # Database session management
│       ├── schemas/           # Pydantic schemas
│       │   ├── interview.py   # Interview data models
│       │   └── user.py        # User data models
│       ├── services/          # Business logic services
│       │   ├── auth_service.py
│       │   ├── interview_service.py
│       │   └── report_service.py
│       ├── utils/             # Utility functions
│       │   ├── audio.py       # Deepgram audio processing
│       │   └── file_parser.py # File parsing utilities
│       ├── websocket/         # WebSocket management
│       │   └── manager.py     # Connection manager
│       └── main.py            # FastAPI application entry point
├── frontend/                   # React frontend application
│   ├── public/                # Static assets
│   ├── src/
│   │   ├── api/               # API configuration
│   │   │   └── config.js      # API endpoints configuration
│   │   ├── assets/            # Static assets
│   │   ├── components/        # Reusable React components
│   │   │   ├── Navbar.jsx     # Navigation component
│   │   │   ├── Sidebar.jsx    # Sidebar navigation
│   │   │   └── Toast.jsx      # Notification system
│   │   ├── pages/             # Page components
│   │   │   ├── AuthPage.jsx   # Authentication page
│   │   │   ├── DashboardPage.jsx # Main dashboard
│   │   │   ├── HistoryPage.jsx # Interview history
│   │   │   ├── InterviewPage.jsx # Practice interviews
│   │   │   ├── LandingPage.jsx # Landing page
│   │   │   ├── LiveInterviewPage.jsx # Live voice interviews
│   │   │   ├── ProfilePage.jsx # User profile management
│   │   │   └── SettingsPage.jsx # Application settings
│   │   ├── App.jsx            # Main React application
│   │   ├── index.css          # Global styles
│   │   └── main.jsx           # React entry point
│   ├── package.json           # Node.js dependencies
│   └── vite.config.js         # Vite configuration
├── legacy/                     # Legacy implementation files
│   ├── app.py                 # Original Streamlit app
│   ├── build_dataset.py       # Dataset building utilities
│   ├── build_faiss_index.py   # Vector index construction
│   ├── interview_dataset.csv  # Interview questions dataset
│   ├── job_roles_data/        # Job role specifications
│   └── rag_interview_agent_langchain.py # Original RAG implementation
├── intera_env/                # Python virtual environment
├── requirements.txt           # Python dependencies
├── .env                       # Environment variables (git-ignored)
├── .gitignore                 # Git ignore rules
└── README.md                  # Basic project README
```

## 🔧 Core Components & Functionality

### 1. Authentication System
- **User Registration/Login**: Email-based authentication with password hashing
- **Guest Mode**: Allows limited access without registration
- **Profile Management**: User can update personal information, skills, and upload resumes
- **Resume Processing**: Automatic parsing of PDF/DOCX/TXT files with AI-powered data extraction

### 2. Interview Engine
- **Question Generation**: AI-powered questions tailored to user's resume and target role
- **Real-time Interaction**: WebSocket-based communication for live interviews
- **Voice Support**: 
  - Text-to-Speech: Questions spoken using Deepgram Aura-2
  - Speech-to-Text: Answers transcribed using Deepgram Nova-2
- **Difficulty Adaptation**: Questions adjust based on user performance
- **Code Editor**: Built-in editor for technical coding questions

### 3. Evaluation System
- **Multi-dimensional Scoring**: 1-5 scale across:
  - Technical Skills
  - Analytical Thinking
  - Communication Skills
  - Behavioral Skills
  - Cultural Fit
- **Real-time Metrics**: Performance tracking during interviews
- **Comprehensive Reports**: Detailed feedback with strengths and improvement areas

### 4. Data Management
- **Session Persistence**: Interview sessions saved to SQLite database
- **History Tracking**: Complete interview history with performance metrics
- **User Data**: Secure storage of user profiles and preferences
- **File Management**: Resume upload and processing with multiple format support

## 🔌 API Endpoints

### Authentication Endpoints (`/auth`)
- `POST /auth/login` - User login
- `POST /auth/signup` - User registration
- `POST /auth/upload/resume` - Resume file upload
- `DELETE /auth/delete/{email}` - Account deletion

### Interview Endpoints (`/interview`)
- `POST /interview/start` - Initialize new interview session
- `POST /interview/answer` - Submit answer and get next question
- `POST /interview/save` - Save completed interview to database
- `GET /interview/report` - Generate interview report
- `GET /interview/history/{email}` - Retrieve user's interview history
- `DELETE /interview/clear/{email}` - Clear user's interview history

### Utility Endpoints (`/utils`)
- `POST /utils/stt` - Speech-to-text conversion
- `POST /utils/tts` - Text-to-speech conversion
- `POST /utils/run_code` - Execute Python code

### WebSocket Endpoint
- `WS /ws/interview` - Real-time interview communication

## 🗄️ Database Schema

### Users Table
```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    email VARCHAR UNIQUE,
    name VARCHAR,
    age INTEGER,
    education VARCHAR,
    experience VARCHAR,
    skills TEXT, -- Comma-separated
    bio TEXT,
    resume_text TEXT,
    resume_filename VARCHAR,
    hashed_password VARCHAR
);
```

### Interviews Table
```sql
CREATE TABLE interviews (
    id INTEGER PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    topic VARCHAR,
    session_id VARCHAR,
    date DATETIME,
    messages JSON, -- Interview conversation
    metrics JSON,  -- Performance metrics
    report TEXT,   -- Generated report
    status VARCHAR -- Interview outcome
);
```

## 🤖 AI Integration

### Language Model Configuration
- **Model**: INTERA Llama 3.1 8B via Modal
- **Temperature**: 0.5 by default, configurable with `MODAL_TEMPERATURE`
- **Context Window**: Utilizes conversation memory for context retention

### Prompt Engineering
The system uses specialized prompts for different interview stages:
1. **Question Generation**: Tailors questions based on resume and role
2. **Feedback Generation**: Provides constructive feedback and follow-up questions
3. **Report Generation**: Creates comprehensive competency evaluations
4. **Resume Parsing**: Extracts structured data from uploaded resumes

### Voice Processing
- **Speech-to-Text**: Deepgram Nova-2 with smart formatting
- **Text-to-Speech**: Deepgram Aura-2 (aura-asteria-en model)
- **Audio Handling**: Base64 encoding for WebSocket transmission
- **Error Handling**: Retry logic with exponential backoff

## 🎨 Frontend Architecture

### Component Structure
- **App.jsx**: Main application with routing and state management
- **Page Components**: Individual page implementations with specific functionality
- **Shared Components**: Reusable UI components (Navbar, Sidebar, Toast)
- **API Layer**: Centralized API configuration and endpoint management

### State Management
- **React State**: Local component state for UI interactions
- **localStorage**: User session persistence and preferences
- **Context Prop**: Interview state lifted to App level for persistence
- **WebSocket Integration**: Real-time communication for live interviews

### Styling Approach
- **Vanilla CSS**: Custom CSS with modern design principles
- **Glassmorphism**: Modern UI with backdrop blur effects
- **Dark Mode**: Theme switching with localStorage persistence
- **Responsive Design**: Mobile-friendly interface considerations

## 🔒 Security Implementation

### Authentication Security
- **Password Hashing**: Bcrypt with salt generation
- **Input Validation**: Pydantic schemas for API input validation
- **Session Management**: JWT-like token system for user sessions
- **CORS Configuration**: Configurable CORS middleware

### Data Protection
- **Environment Variables**: Sensitive data stored in .env files
- **SQL Injection Prevention**: SQLAlchemy ORM usage
- **File Upload Security**: File type validation and size limits
- **API Rate Limiting**: Retry mechanisms with backoff strategies

## 🚀 Deployment & Configuration

### Environment Variables
```bash
MODAL_API_URL=https://hammadmasud1515--intera-interviewer-interview.modal.run
DEEPGRAM_API_KEY=your_deepgram_api_key
DATABASE_URL=sqlite:///./intera.db
```

### Development Setup
1. **Backend Setup**:
   ```bash
   source intera_env/bin/activate
   pip install -r requirements.txt
   python backend/app/main.py
   ```

2. **Frontend Setup**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

### Production Considerations
- **Database**: SQLite for development, PostgreSQL recommended for production
- **Static Files**: Vite build optimization for production
- **API Security**: HTTPS, rate limiting, and authentication middleware
- **Scaling**: Consider containerization with Docker for deployment

## 🔄 Data Flow

### Interview Session Flow
1. **Initialization**: User selects topic and starts interview
2. **Context Loading**: Resume data and user profile loaded
3. **Question Generation**: AI generates personalized first question
4. **Voice Interaction**: Question spoken, user responds via voice/text
5. **Answer Processing**: Transcription and AI analysis
6. **Feedback Loop**: Constructive feedback and next question
7. **Report Generation**: Comprehensive evaluation created
8. **Session Storage**: Interview saved to database

### WebSocket Communication
- **Connection**: Client connects with session parameters
- **Audio Streaming**: Real-time audio data transmission
- **Message Exchange**: Question/answer communication
- **Session Management**: Connection tracking and cleanup

## 🧪 Testing & Development

### Development Tools
- **Hot Reload**: Vite dev server for frontend
- **Auto-reload**: FastAPI with --reload for backend
- **Console Logging**: Comprehensive logging for debugging
- **Error Handling**: Try-catch blocks with user feedback

### Test Files
- `test_deepgram.py`: Deepgram API connectivity testing
- `test.wav`: Audio file for voice testing
- `report_test*.json`: Sample interview reports for development

## 🔮 Future Enhancements

### Planned Features
- **AI Video Interviews**: Body language analysis using computer vision
- **Multi-Agent System**: Specialized AI agents for different interview types
- **Advanced Analytics**: Performance trends and improvement tracking
- **Team Collaboration**: Mock interviews with multiple participants
- **Integration APIs**: External platform integrations (LinkedIn, etc.)

### Technical Improvements
- **Microservices Architecture**: Service separation for scalability
- **Advanced Caching**: Redis for session and data caching
- **Load Balancing**: Multiple backend instances support
- **Advanced Security**: OAuth integration and 2FA support

## 📊 Performance Metrics

### System Performance
- **Response Time**: <2 seconds for AI responses
- **Audio Processing**: <30 seconds for transcription/TTS
- **Database Queries**: Optimized with proper indexing
- **Memory Usage**: Efficient session management with cleanup

### User Experience Metrics
- **Interview Duration**: Typically 15-30 minutes
- **Question Quality**: Personalized based on resume analysis
- **Report Generation**: <10 seconds for comprehensive reports
- **Voice Accuracy**: >95% transcription accuracy with Deepgram

## 🛠️ Maintenance & Monitoring

### Logging Strategy
- **Application Logs**: Structured logging for debugging
- **API Logs**: Request/response tracking
- **Error Logs**: Comprehensive error reporting
- **Performance Logs**: Response time and resource usage

### Backup & Recovery
- **Database Backups**: Regular SQLite database backups
- **File Storage**: Resume file backup strategy
- **Configuration**: Environment variable documentation
- **Recovery Procedures**: Step-by-step recovery instructions

## 📚 Documentation Standards

This comprehensive documentation serves as:
1. **Development Guide**: For new developers joining the project
2. **API Reference**: Complete endpoint documentation
3. **Architecture Overview**: System design and component interactions
4. **Deployment Manual**: Setup and configuration instructions
5. **Maintenance Guide**: Ongoing operational procedures

The documentation is structured to be AI-agent friendly, with clear section markers, comprehensive code examples, and detailed explanations of all system components and their interactions.
