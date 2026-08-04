import os
import sys
import json
import logging
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

app = Flask(__name__)

# Retrieve API key
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()

# Attempt to initialize Gemini API client
gemini_client = None
genai_module = None

try:
    from google import genai
    from google.genai import types
    if GEMINI_API_KEY and GEMINI_API_KEY != "YOUR_GEMINI_API_KEY_HERE":
        gemini_client = genai.Client(api_key=GEMINI_API_KEY)
        logger.info("Initialized Google GenAI SDK Client successfully.")
except Exception as e:
    logger.warning(f"Could not initialize 'google-genai' SDK: {e}. Will attempt direct REST or 'google-generativeai' fallback if needed.")

if not gemini_client:
    try:
        import google.generativeai as legacy_genai
        if GEMINI_API_KEY and GEMINI_API_KEY != "YOUR_GEMINI_API_KEY_HERE":
            legacy_genai.configure(api_key=GEMINI_API_KEY)
            genai_module = legacy_genai
            logger.info("Initialized legacy google-generativeai SDK successfully.")
    except Exception as e:
        logger.warning(f"Legacy google-generativeai SDK not available: {e}")

try:
    import requests
except ImportError:
    requests = None

import urllib.request
import urllib.parse


def _make_http_post(url, payload_dict):
    """Executes HTTP POST using requests or urllib.request fallback."""
    json_bytes = json.dumps(payload_dict).encode('utf-8')
    if requests:
        try:
            res = requests.post(url, json=payload_dict, headers={"Content-Type": "application/json"}, timeout=30)
            return res.status_code, res.json() if res.headers.get('content-type', '').startswith('application/json') else {"text": res.text}
        except Exception as ex:
            logger.warning(f"requests module post failed: {ex}")

    # Fallback to urllib.request
    req = urllib.request.Request(url, data=json_bytes, headers={"Content-Type": "application/json"}, method='POST')
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            body = resp.read().decode('utf-8')
            return resp.status, json.loads(body)
    except urllib.error.HTTPError as err:
        body = err.read().decode('utf-8')
        try:
            return err.code, json.loads(body)
        except Exception:
            return err.code, {"text": body}
    except Exception as ex:
        logger.error(f"urllib http post error: {ex}")
        return 500, {"error": {"message": str(ex)}}

def call_gemini_api(user_message, history=None):
    """
    Calls Gemini API using SDK or direct REST fallback across available models.
    Supports chat history for context-aware conversations.
    """
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return {
            "success": False,
            "error": "Gemini API key is not configured in .env file.",
            "response": "⚠️ API key is missing. Please add your GEMINI_API_KEY inside `.env` file."
        }

    # Sequence of candidate model names
    models_to_try = ["gemini-2.5-flash", "gemini-3.5-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite"]



    # Format history payload
    formatted_contents = []
    if history and isinstance(history, list):
        for item in history:
            role = "user" if item.get("role") == "user" else "model"
            content = item.get("content", "")
            if content:
                formatted_contents.append({"role": role, "parts": [{"text": content}]})
    formatted_contents.append({"role": "user", "parts": [{"text": user_message}]})

    # Method 1: Modern google.genai SDK
    if gemini_client:
        for model_name in models_to_try:
            try:
                response = gemini_client.models.generate_content(
                    model=model_name,
                    contents=formatted_contents,
                    config=types.GenerateContentConfig(
                        system_instruction="You are a helpful, professional, and intelligent AI assistant powered by Google Gemini. Provide clear, accurate, markdown-formatted responses.",
                        temperature=0.7,
                    )
                )
                if response and response.text:
                    return {"success": True, "response": response.text}
            except Exception as err:
                logger.warning(f"google.genai SDK call for model {model_name} failed: {err}")

    # Method 2: Legacy google.generativeai SDK
    if genai_module:
        for model_name in models_to_try:
            try:
                model = genai_module.GenerativeModel(model_name)
                response = model.generate_content(user_message)
                if response and response.text:
                    return {"success": True, "response": response.text}
            except Exception as err:
                logger.warning(f"google.generativeai SDK for model {model_name} failed: {err}")

    # Method 3: Direct HTTP REST API Fallback
    payload = {
        "contents": formatted_contents,
        "generationConfig": {
            "temperature": 0.7,
            "maxOutputTokens": 2048
        }
    }

    last_error_msg = "Could not connect to Gemini API."
    for model_name in models_to_try:
        rest_url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={api_key}"
        try:
            status_code, data = _make_http_post(rest_url, payload)
            if status_code == 200:
                candidates = data.get("candidates", [])
                if candidates and "content" in candidates[0]:
                    parts = candidates[0]["content"].get("parts", [])
                    if parts and "text" in parts[0]:
                        return {"success": True, "response": parts[0]["text"]}
            else:
                last_error_msg = data.get('error', {}).get('message', str(data))
                logger.warning(f"REST API for {model_name} returned status {status_code}: {last_error_msg}")
        except Exception as ex:
            logger.error(f"REST API exception for {model_name}: {ex}")
            last_error_msg = str(ex)

    return {
        "success": False,
        "error": last_error_msg,
        "response": "Something went wrong with the AI service. Please verify your Gemini API Key in `.env` and try again."
    }



@app.route('/')
def home():
    """Renders the main ChatBot web application interface."""
    return render_template('index.html')

@app.route('/chat', methods=['POST'])
def chat():
    """
    POST route to handle user chat messages.
    Receives JSON body: { "message": "...", "history": [...] }
    Returns JSON: { "response": "...", "status": "success" } or error details.
    """
    try:
        data = request.get_json()
        if not data:
            return jsonify({"status": "error", "response": "Invalid JSON request."}), 400

        user_message = data.get("message", "").strip()
        history = data.get("history", [])

        # Validate message input
        if not user_message:
            return jsonify({"status": "error", "response": "Message cannot be empty."}), 400

        if len(user_message) > 500:
            return jsonify({"status": "error", "response": "Message exceeds character limit of 500."}), 400

        # Call Gemini API service
        api_result = call_gemini_api(user_message, history)

        if api_result.get("success"):
            return jsonify({
                "status": "success",
                "response": api_result.get("response")
            }), 200
        else:
            return jsonify({
                "status": "error",
                "response": api_result.get("response"),
                "error_details": api_result.get("error")
            }), 200

    except Exception as e:
        logger.exception(f"Unhandled exception in /chat endpoint: {e}")
        return jsonify({
            "status": "error",
            "response": "Something went wrong. Please try again."
        }), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({
        "status": "healthy",
        "api_key_configured": bool(GEMINI_API_KEY and GEMINI_API_KEY != "YOUR_GEMINI_API_KEY_HERE")
    }), 200

if __name__ == '__main__':
    port = int(os.getenv("PORT", 5000))
    print(f"[*] Starting AI ChatBot Flask Server on http://127.0.0.1:{port}")
    app.run(host='0.0.0.0', port=port, debug=True)

