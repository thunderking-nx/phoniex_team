const express = require("express");
const multer = require("multer");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { getLiveSources, addLiveSource } = require("./mockData");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Setup uploads folder
const uploadFolder = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadFolder)) fs.mkdirSync(uploadFolder);

// Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadFolder),
  filename: (req, file, cb) => cb(null, Date.now() + "_" + file.originalname)
});
const upload = multer({ storage });

// In-memory user session mock
let users = {
  guest: { credits: 10, reports: 0, files: [] }
};

// --- Routes ---

// Upload PDF
app.post("/upload", upload.single("file"), (req, res) => {
  const user = users["guest"];
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  user.files.push(req.file.filename);
  res.json({ message: "File uploaded", filename: req.file.filename, files: user.files });
});

// Generate report
app.post("/report", (req, res) => {
  const { question } = req.body;
  const user = users["guest"];

  if (!question) return res.status(400).json({ error: "No question provided" });
  if (user.credits <= 0) return res.status(400).json({ error: "No credits left" });

  const reportText = `Summary (mock): Based on ${user.files.length} uploaded file(s) and live sources, TrustAI provides a concise evidence-backed report for: "${question}".`;

  const sources = getLiveSources().slice(0, 3);

  user.credits -= 1;
  user.reports += 1;

  res.json({
    report: reportText,
    sources,
    credits: user.credits,
    reports: user.reports
  });
});

// Get uploaded files
app.get("/files", (req, res) => {
  const user = users["guest"];
  res.json({ files: user.files });
});

// Refresh live source
app.post("/refresh", (req, res) => {
  const { title, ref } = req.body;
  addLiveSource(title || `Breaking — ${new Date().toLocaleString()}`, ref || "https://mock.news/latest");
  res.json({ message: "Live source added", sources: getLiveSources() });
});

// Serve uploaded files
app.get("/uploads/:filename", (req, res) => {
  const file = path.join(uploadFolder, req.params.filename);
  if (fs.existsSync(file)) res.sendFile(file);
  else res.status(404).json({ error: "File not found" });
});

app.listen(PORT, () => console.log(`TrustAI backend running on port ${PORT}`));
