# ✦ SmartReply AI — Chrome Extension

AI-powered smart replies for Gmail and LinkedIn, built with Google Gemini + React.

## Features
- 🤖 Suggests 3 AI-generated replies per email/message
- 💼 4 tone options: Professional, Friendly, Concise, Empathetic
- 📋 Copy or insert replies with one click
- ⚡ Powered by Gemini 1.5 Flash (fast + free tier available)
- 🔒 API key stored locally in Chrome — never sent anywhere else

## Setup
1. `npm install`
2. `npm run build`
3. Load `dist/` folder in Chrome via `chrome://extensions` → Developer Mode → Load unpacked

## Usage
1. Open Gmail or LinkedIn
2. Click Reply or compose a message
3. Click the **✦ SmartReply** button that appears
4. Choose a tone, click "Suggest Replies"
5. Insert your favourite reply with one click

## Get a Gemini API Key
Free at: https://aistudio.google.com/app/apikey

## Tech Stack
- Chrome Extension Manifest V3
- React 18 (Popup UI)
- Vite (Build tool)
- Google Gemini 1.5 Flash API
