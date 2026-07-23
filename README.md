# 🎯 INTERA: Fine-Tuned AI Technical & Behavioral Interviewer

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Python 3.10+](https://img.shields.io/badge/python-3.10+-blue.svg)](https://www.python.org/downloads/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.109-green.svg)](https://fastapi.tiangolo.com/)
[![React 18](https://img.shields.io/badge/React-18.2-blue.svg)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.0-purple.svg)](https://vitejs.dev/)
[![Modal Hosting](https://img.shields.io/badge/Model-Modal_GPU-black.svg)](https://modal.com/)
[![Deepgram Voice](https://img.shields.io/badge/Voice-Deepgram_TTS%2FSTT-brightgreen.svg)](https://deepgram.com/)

**INTERA** is an end-to-end open-source AI mock interview platform powered by a **fine-tuned LLaMA-3 8B model** deployed on **Modal serverless GPU infrastructure**. It features real-time voice interactions via **Deepgram STT & TTS**, a modern **React web interface**, live audio visualization, and comprehensive post-interview feedback analytics.

---

## 🌟 Key Features

- 🧠 **Fine-Tuned LLaMA-3 8B Model**: Trained on over 1,300+ domain-specific interview scenarios spanning 10 technical and managerial job roles.
- 🎙️ **Full-Duplex Speech Engine**:
  - **Speech-to-Text (STT)**: High-accuracy real-time transcription powered by Deepgram Nova-2.
  - **Text-to-Speech (TTS)**: Natural voice synthesis using Deepgram Aura-2 (`aura-asteria-en`).
- ⚡ **Serverless GPU Execution**: Deployed on Modal with 4-bit Quantization (`BitsAndBytes`) for ultra-low latency sub-second response times.
- 📊 **Post-Interview Performance Analytics**: Instant feedback, scorecards, metric radar breakdowns, strengths, and actionable improvement recommendations.
- 🌊 **Dynamic Web Audio Visualizer**: Real-time waveform visualization during active speaking and listening states.
- 🔐 **Built-in Session Management & Security**: Session tracking, authentication routes, SQLite storage, CORS middleware, and safe environment configuration.

---

## 🏗️ Architecture Overview

```
 ┌────────────────┐          WebSocket / REST          ┌────────────────┐
 │                │ ─────────────────────────────────> │                │
 │ React Frontend │                                    │ FastAPI Server │
 │  (Vite + CSS)  │ <───────────────────────────────── │  (Python 3.10) │
 └────────────────┘                                    └────────────────┘
         │                                                     │
         │ Audio Streams                                       │ Prompts & Voice Synthesis
         ▼                                                     ▼
 ┌────────────────┐                                    ┌────────────────┐
 │ Deepgram Voice │                                    │ Modal GPU App  │
 │  (STT & TTS)   │                                    │  (LLaMA-3 8B)  │
 └────────────────┘                                    └────────────────┘
```

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, Lucide Icons, Web Audio API, Vanilla CSS Design System |
| **Backend** | FastAPI, Uvicorn, LangChain, SQLite, SQLAlchemy, Pydantic, Python-Dotenv |
| **AI / ML Model** | LLaMA-3 8B Instruct, Unsloth, HuggingFace Transformers, Modal GPU Serverless |
| **Voice Processing** | Deepgram Nova-2 (Speech-to-Text), Deepgram Aura-2 (Text-to-Speech) |

---

## 📋 Prerequisites

Before running INTERA, ensure you have installed:

- **Python**: Version `3.10` or higher
- **Node.js**: Version `18.0.0` or higher
- **npm** or **yarn**: Installed with Node.js
- **Deepgram API Key**: Free tier available at [Deepgram Console](https://console.deepgram.com)

---

## 🚀 Quick Start & Running Commands

### 1. Clone the Repository

```bash
git clone https://github.com/hammadmasud/INTERA-Finetuned.git
cd INTERA-Finetuned
```

---

### 2. Configure Environment Variables

Copy the `.env.example` file to create your local `.env`:

```bash
cp .env.example .env
```

Open `.env` in a text editor and add your API keys:

```env
# Modal Serverless Endpoint (Pre-configured)
MODAL_API_URL=https://hammadmasud1515--intera-interviewer-interview.modal.run
MODAL_MAX_TOKENS=512
MODAL_TEMPERATURE=0.5
MODAL_API_TIMEOUT=120
MODAL_API_RETRIES=2

# Add your Deepgram API Key (Required for Voice STT/TTS)
DEEPGRAM_API_KEY=your_actual_deepgram_api_key_here

# Groq API Key (Optional)
GROQ_API_KEY=your_actual_groq_api_key_here
```

---

### 3. Backend Setup & Run Commands

Open a terminal window and navigate to the project directory:

```bash
# 1. Create a Python virtual environment
python3 -m venv venv

# 2. Activate the virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows (PowerShell):
# .\venv\Scripts\Activate.ps1

# 3. Install required Python packages
pip install -r requirements.txt

# 4. Navigate into backend directory
cd backend

# 5. Start the FastAPI Uvicorn Development Server
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

> 🌐 **Backend API Running**: `http://localhost:8000`  
> 📖 **Interactive OpenAPI Docs**: `http://localhost:8000/docs`

---

### 4. Frontend Setup & Run Commands

Open a **second terminal window** and navigate to the frontend directory:

```bash
# 1. Navigate into frontend directory
cd frontend

# 2. Install Node.js dependencies
npm install

# 3. Start the Vite development server
npm run dev
```

> 🖥️ **Frontend Application Running**: `http://localhost:5173`

Open `http://localhost:5173` in your browser to launch the INTERA application!

---

## 📁 Repository Structure

```
INTERA-Finetuned/
├── backend/                        # FastAPI Backend Application
│   ├── app/
│   │   ├── ai/                     # LLM, LangChain, & RAG chains
│   │   ├── api/                    # REST & WebSocket route handlers
│   │   ├── core/                   # Security, JWT, & configuration
│   │   ├── db/                     # SQLite database models & sessions
│   │   ├── schemas/                # Pydantic request/response schemas
│   │   ├── services/               # Deepgram STT/TTS & interview services
│   │   └── main.py                 # FastAPI application entry point
│   ├── modalapp.py                 # Modal GPU serverless deployment script
│   └── migrate_db.py               # Database migration utility
├── frontend/                       # React 18 Single Page Application
│   ├── src/
│   │   ├── components/             # Reusable UI components & visualizer
│   │   ├── pages/                  # Auth, Dashboard, Live Interview pages
│   │   ├── services/               # API & WebSocket client services
│   │   ├── App.jsx                 # Main React router & app component
│   │   └── index.css               # Design system & CSS styles
│   └── package.json                # Frontend dependencies & scripts
├── Fine Tuning Data and file/      # Datasets & Fine-Tuning Artifacts
│   ├── generate_dataset.py         # Synthetic Q&A dataset generator
│   ├── master_fine_tuning_dataset.jsonl # Complete JSONL dataset (1300+ samples)
│   └── LLaMA_Interviewer_T4_Colab_Finetuning_2_2.ipynb # Fine-tuning Colab notebook
├── .env.example                    # Environment variable configuration template
├── LICENSE                         # MIT Open Source License
├── README.md                       # Documentation & run instructions
└── requirements.txt                # Python backend dependencies
```

---

## 🔬 Fine-Tuning & Model Deployment

The INTERA model is a **fine-tuned LLaMA-3 8B Instruct model** trained using QLoRA via Unsloth.

1. **Dataset Generation**: Use `Fine Tuning Data and file/generate_dataset.py` to synthesize domain-specific Q&As.
2. **Notebook Fine-Tuning**: Execute `LLaMA_Interviewer_T4_Colab_Finetuning_2_2.ipynb` in Google Colab (Free T4 GPU).
3. **Modal Deployment**: Deploy the model serverless endpoint using Modal:
   ```bash
   pip install modal
   modal setup
   modal deploy backend/modalapp.py
   ```

---

## 📄 License

Distributed under the **MIT License**. See [`LICENSE`](file:///Users/hammadmasud/Work%201/Intera/LICENSE) for more details.

---

## 🤝 Contributing

Contributions are welcome! Feel free to open an issue or submit a pull request to enhance the fine-tuned dataset, improve UI components, or optimize model latency.

Developed with ❤️ by [Hammad Masud](https://github.com/hammadmasud).
