import express from "express";
import multer from "multer";
import { GoogleGenerativeAI } from "@google/generative-ai";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

// Load environment variables from .env file
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const upload = multer({ dest: "uploads/" });

// Serve static files
app.use(express.static(__dirname));

// Check if API key is set
if (!process.env.GEMINI_API_KEY) {
  console.error("❌ GEMINI_API_KEY environment variable is not set!");
  console.error("Please set it like: set GEMINI_API_KEY=your_api_key_here");
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post("/process", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const filePath = req.file.path;
    const fileName = req.file.originalname;
    const language = req.body.language;
    const fileExtension = fileName.split('.').pop().toLowerCase();

    console.log(`Processing file: ${fileName} for language: ${language}`);

    // Check file type
    if (!['pdf', 'txt', 'doc', 'docx'].includes(fileExtension)) {
      return res.status(400).json({ error: "Only PDF, TXT, DOC, DOCX files are supported" });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    let fileData;
    
    if (fileExtension === 'pdf') {
      // For PDF files
      const fileContent = fs.readFileSync(filePath);
      fileData = {
        inlineData: {
          data: fileContent.toString('base64'),
          mimeType: "application/pdf"
        }
      };
    } else {
      // For text-based files (TXT, DOC, DOCX)
      const fileContent = fs.readFileSync(filePath, 'utf8');
      fileData = {
        text: fileContent
      };
    }

    // Generate simplified + translated text
    const result = await model.generateContent([
      fileData,
      { text: `Extract the text from this document, simplify it, and translate it into ${language}. 
               Provide explanation in very easy-to-understand terms for a common villager.` }
    ]);

    res.json({ text: result.response.text() });
    fs.unlinkSync(filePath); // cleanup
  } catch (err) {
    console.error("Error processing file:", err);
    
    // Handle specific Gemini errors
    if (err.message.includes("document has no pages")) {
      res.status(400).json({ error: "The uploaded file appears to be empty or corrupted. Please try a different file." });
    } else if (err.message.includes("400 Bad Request")) {
      res.status(400).json({ error: "Invalid file format or content. Please ensure the file is not empty and is in a supported format." });
    } else {
      res.status(500).json({ error: "Something went wrong: " + err.message });
    }
  }
});

// Serve the main page
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(3000, () => {
  console.log("✅ Server running on http://localhost:3000");
  console.log("📁 Make sure to set GEMINI_API_KEY environment variable");
});
