# 🤖 AI-ChatBot: Professional Gemini-Powered Web Application

A production-ready AI ChatBot web application built with **Python 3.12+**, **Flask**, **Google Gemini API** (`google-genai` SDK), and a **Futuristic Dark Glassmorphism UI**.

Designed to run smoothly on **Windows locally** without `fcntl` or Linux-only dependencies, and ready for **1-click deployment on Render**.

---

## ✨ Features

- 💎 **Futuristic Dark Glassmorphism UI**: Deep Black, Dark Blue, Neon Cyan, and Purple color palette with backdrop blur filters, glowing borders, and particle animations.
- ⚡ **Google Gemini API Integration**: Uses the official `google-genai` SDK (`gemini-2.5-flash` / `gemini-3.5-flash`) for fast, intelligent, context-aware responses.
- 📝 **Markdown & Code Syntax Highlighting**: Rich markdown formatting, code block rendering, language badges, and one-click copy buttons.
- 🎨 **Theme Switcher**: Instant Dark / Light Glassmorphism theme toggle with persistent state.
- 📥 **Export Conversations**: Download session history directly as a `.txt` file.
- 🔍 **Live Message Search**: Filter messages in the current conversation with instant search (`Ctrl + K`).
- ⌨️ **Keyboard Shortcuts**: `Enter` to send, `Shift + Enter` for new line, `Ctrl + Shift + L` to clear, `/` to focus input.
- 🗣️ **Text-to-Speech (TTS)**: Built-in voice audio reading for AI responses.
- 📱 **Fully Responsive**: Mobile, tablet, and desktop layout with drawer sidebar.
- ⚠️ **Resilient Error Handling**: Zero `fcntl` imports; seamless execution on Windows and Linux/Render.

---

## 📁 Folder Structure

```text
AI-ChatBot/
│
├── app.py                  # Flask Backend Server & Gemini API Integration
├── requirements.txt        # Production Dependencies
├── render.yaml             # Render Blueprint Deployment Config
├── .env.example            # Environment Variable Template
├── .gitignore              # Ignored Files (venv, .env, __pycache__)
├── README.md               # Documentation
│
├── static/
│   ├── css/
│   │   └── style.css       # Dark Glassmorphism Design System & CSS Animations
│   ├── js/
│   │   └── script.js       # Frontend Interactivity & Gemini API Fetch Logic
│   └── images/
│
└── templates/
    └── index.html          # HTML5 User Interface Template
```

---

## 🚀 Local Development (Windows / macOS / Linux)

### 1. Prerequisites

- Python 3.10+ (3.12+ recommended)
- A Google Gemini API key from [Google AI Studio](https://aistudio.google.com/)

### 2. Create Virtual Environment

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS / Linux
python3 -m venv venv
source venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env` and set your key:

```env
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
PORT=5000
```

### 5. Run Locally

Execute standard Python execution (do **NOT** run Gunicorn on Windows locally):

```bash
python app.py
```

Open your browser at:
```text
http://127.0.0.1:5000
```

---

## 🌐 Render Deployment Guide

The repository includes a pre-configured `render.yaml` blueprint.

### Automatic Blueprint Deployment

1. Push your codebase to GitHub/GitLab.
2. Log into [Render Dashboard](https://dashboard.render.com/).
3. Click **New +** -> **Blueprint**.
4. Connect your repository. Render will automatically detect `render.yaml`.
5. In the Environment Variables section, enter your `GEMINI_API_KEY`.
6. Click **Apply**.

### Manual Web Service Deployment

If creating a manual Web Service on Render:

- **Environment**: `Python`
- **Build Command**: `pip install -r requirements.txt`
- **Start Command**: `gunicorn app:app`
- **Environment Variables**:
  - `GEMINI_API_KEY`: *Your Gemini API Key*

---

## ⌨️ Keyboard Shortcuts Reference

| Action | Shortcut |
| :--- | :--- |
| **Send Message** | `Enter` |
| **New Line** | `Shift + Enter` |
| **Focus Input** | `/` |
| **Search Messages** | `Ctrl + K` |
| **Clear Conversation** | `Ctrl + Shift + L` |
| **Close Modal** | `Esc` |

---

## 🔧 Troubleshooting

- **`ModuleNotFoundError: No module named 'fcntl'`**: This project does not import `fcntl`. When running locally on Windows, execute using `python app.py` instead of `gunicorn`. Gunicorn is used exclusively as the WSGI server on Render (Linux).
- **Gemini API Error / 404 Model Not Found**: The backend includes automatic candidate fallbacks (`gemini-2.5-flash`, `gemini-3.5-flash`, `gemini-3.6-flash`). Verify your API key is correctly entered in `.env`.
