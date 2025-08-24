# AI Legal Assistant

A web application that uses Google's Gemini AI to translate and simplify legal documents into regional Indian languages.

## Features

- Upload PDF documents
- Translate and simplify legal text
- Support for Hindi, Bhojpuri, and Tamil
- Easy-to-understand explanations for villagers

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Get Google Gemini API Key:**
   - Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Create a new API key
   - Copy the key

3. **Set environment variable:**
   ```bash
   # Windows PowerShell
   $env:GEMINI_API_KEY="your_api_key_here"
   
   # Windows Command Prompt
   set GEMINI_API_KEY=your_api_key_here
   ```

4. **Run the server:**
   ```bash
   npm start
   ```

5. **Open in browser:**
   - Go to http://localhost:3000
   - Upload a PDF file
   - Select language
   - Click "Translate & Simplify"

## Troubleshooting

- Make sure GEMINI_API_KEY is set
- Check that all dependencies are installed
- Ensure the uploads/ folder exists
- PDF files only supported currently

## Dependencies

- Express.js - Web server
- Multer - File upload handling
- Google Generative AI - AI processing 