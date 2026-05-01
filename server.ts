import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs/promises';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import { GoogleGenerativeAI } from '@google/generative-ai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const DATA_DIR = path.join(__dirname, 'data');
const FORMS_FILE = path.join(DATA_DIR, 'forms.json');
const SUBMISSIONS_FILE = path.join(DATA_DIR, 'submissions.json');

async function ensureDataDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    try { await fs.access(FORMS_FILE); } catch { await fs.writeFile(FORMS_FILE, '[]'); }
    try { await fs.access(SUBMISSIONS_FILE); } catch { await fs.writeFile(SUBMISSIONS_FILE, '[]'); }
  } catch (err) {
    console.error('Error ensuring data dir:', err);
  }
}

async function startServer() {
  await ensureDataDir();
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  
  // Serve public files (including widget.js)
  app.use(express.static(path.join(__dirname, 'public')));

  // Helper for data access
  const readData = async (file: string) => JSON.parse(await fs.readFile(file, 'utf-8'));
  const writeData = async (file: string, data: any) => await fs.writeFile(file, JSON.stringify(data, null, 2));

  // --- API ROUTES ---

  // AI Suggestions (Improvement 3)
  app.post('/api/ai/suggest', async (req, res) => {
    try {
      const { businessType } = req.body;
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const prompt = `Suggest a short, catchy form title and 3 relevant questions for a feedback form for a ${businessType}. 
      Format as JSON: { "title": "...", "fields": [{ "label": "...", "type": "text|textarea|rating|dropdown", "required": true }] }
      Return ONLY the JSON.`;
      
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      const suggested = JSON.parse(jsonMatch ? jsonMatch[0] : text);
      res.json(suggested);
    } catch (err) {
      console.error('AI Error:', err);
      res.status(500).json({ error: 'AI Suggestion failed' });
    }
  });

  // Auth (Simulated for this demo)
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    if (email && password) {
      res.json({ token: 'mock-token', user: { email } });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  });

  // Forms
  app.get('/api/forms', async (req, res) => {
    const forms = await readData(FORMS_FILE);
    res.json(forms);
  });

  app.get('/api/forms/:id', async (req, res) => {
    const forms = await readData(FORMS_FILE);
    const form = forms.find((f: any) => f.id === req.params.id);
    if (!form) return res.status(404).json({ error: 'Form not found' });
    res.json(form);
  });

  app.post('/api/forms', async (req, res) => {
    const forms = await readData(FORMS_FILE);
    const newForm = {
      ...req.body,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    forms.push(newForm);
    await writeData(FORMS_FILE, forms);
    res.json(newForm);
  });

  app.patch('/api/forms/:id', async (req, res) => {
    const forms = await readData(FORMS_FILE);
    const index = forms.findIndex((f: any) => f.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Form not found' });
    forms[index] = { ...forms[index], ...req.body, updatedAt: new Date().toISOString() };
    await writeData(FORMS_FILE, forms);
    res.json(forms[index]);
  });

  app.delete('/api/forms/:id', async (req, res) => {
    let forms = await readData(FORMS_FILE);
    forms = forms.filter((f: any) => f.id !== req.params.id);
    await writeData(FORMS_FILE, forms);
    res.json({ success: true });
  });

  // Submissions
  app.get('/api/submissions/:formId', async (req, res) => {
    const submissions = await readData(SUBMISSIONS_FILE);
    const filtered = submissions.filter((s: any) => s.formId === req.params.formId);
    res.json(filtered);
  });

  app.post('/api/submissions', async (req, res) => {
    const submissions = await readData(SUBMISSIONS_FILE);
    
    // Improvement 4: Sentiment Analysis
    let sentiment = 'neutral';
    try {
      const { data } = req.body;
      const feedbackText = Object.values(data).find(v => typeof v === 'string' && v.length > 10);
      if (feedbackText) {
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const result = await model.generateContent(`Analyze sentiment of this feedback: "${feedbackText}". Reply with one word: POSITIVE, NEUTRAL, or NEGATIVE.`);
        sentiment = result.response.text().trim().toLowerCase();
      }
    } catch (e) { /* ignore AI errors for submissions */ }

    const newSubmission = {
      ...req.body,
      id: crypto.randomUUID(),
      submittedAt: new Date().toISOString(),
      sentiment
    };
    submissions.push(newSubmission);
    await writeData(SUBMISSIONS_FILE, submissions);
    res.json({ success: true });
  });

  // Public Form Config (for widget)
  app.get('/api/public/forms/:id', async (req, res) => {
    const forms = await readData(FORMS_FILE);
    const form = forms.find((f: any) => f.id === req.params.id);
    if (!form) return res.status(404).json({ error: 'Form not found' });
    res.json(form);
  });

  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
