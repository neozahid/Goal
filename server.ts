import express from 'express';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config({ path: '.env.local' });
dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.join(__dirname, '.data');
const STATE_FILE = path.join(DATA_DIR, 'portal-state.json');
const BIOMETRIC_FILE = path.join(DATA_DIR, 'biometric-punches.json');

const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(ai),
      biometricKeyRequired: Boolean(process.env.BIOMETRIC_SYNC_SECRET),
    });
  });

  app.get('/api/state', (_req, res) => {
    try {
      if (!fs.existsSync(STATE_FILE)) {
        res.json({ state: null });
        return;
      }
      const raw = fs.readFileSync(STATE_FILE, 'utf-8');
      res.json({ state: JSON.parse(raw) });
    } catch (err) {
      console.error('Failed to read portal state:', err);
      res.status(500).json({ error: 'Failed to read persisted state' });
    }
  });

  app.put('/api/state', (req, res) => {
    try {
      const payload = req.body?.state;
      if (!payload || typeof payload !== 'object') {
        res.status(400).json({ error: 'Invalid state payload' });
        return;
      }
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(STATE_FILE, JSON.stringify(payload, null, 2), 'utf-8');
      res.json({ ok: true });
    } catch (err) {
      console.error('Failed to save portal state:', err);
      res.status(500).json({ error: 'Failed to save state' });
    }
  });

  app.post('/api/ai/doubt', async (req, res) => {
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const { subject, question, studentName } = req.body as {
      subject?: string;
      question?: string;
      studentName?: string;
    };

    if (!question?.trim()) {
      res.status(400).json({ error: 'Question is required' });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: `Student: ${studentName || 'GCC Student'}\nSubject: ${subject || 'General'}\nQuestion: ${question.trim()}`,
        system_instruction:
          'You are an expert academic tuition teacher at Goal Coaching Centre (GCC Panki, Palamu, Jharkhand) teaching ONLY school tuition for Classes 6th-12th (JAC & CBSE Board). Answer clearly step-by-step in simple Hinglish/English within 5-7 concise lines.',
        store: false,
      });

      const answer = interaction.output_text?.trim();
      if (!answer) {
        res.status(502).json({ error: 'Empty response from AI tutor' });
        return;
      }
      res.json({ answer });
    } catch (err) {
      console.error('Gemini doubt error:', err);
      const message = err instanceof Error ? err.message : 'Failed to generate AI response';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/ai/generate-mcqs', async (req, res) => {
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const { topic, count = 5 } = req.body as { topic?: string; count?: number };
    if (!topic?.trim()) {
      res.status(400).json({ error: 'Topic is required' });
      return;
    }

    const safeCount = Math.min(10, Math.max(1, Number(count) || 5));

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: `Generate ${safeCount} exam-standard multiple choice questions for Indian school tuition students (Classes 6th–12th JAC Board / CBSE / NCERT) on the topic: "${topic.trim()}". Each question must have exactly 4 distinct options, the 0-based index of the correct option, and a brief clear explanation.`,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                q: { type: 'string' },
                opts: {
                  type: 'array',
                  items: { type: 'string' },
                },
                ans: { type: 'integer' },
                exp: { type: 'string' },
              },
              required: ['q', 'opts', 'ans', 'exp'],
            },
          },
        },
      });

      const raw = interaction.output_text?.trim() || '[]';
      const parsed = JSON.parse(raw);
      res.json({ questions: Array.isArray(parsed) ? parsed : [] });
    } catch (err) {
      console.error('Gemini MCQ error:', err);
      const message = err instanceof Error ? err.message : 'Failed to generate MCQs';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/ai/draft-notice', async (req, res) => {
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const { prompt, category = 'Notice' } = req.body as {
      prompt?: string;
      category?: string;
    };
    if (!prompt?.trim()) {
      res.status(400).json({ error: 'Notice topic is required' });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: `Draft an official coaching institute notice for Goal Coaching Centre (GCC Panki, Satyari Chowk, Panki, Palamu). Category: ${category}. Admin brief: "${prompt.trim()}".
Return a crisp English notice headline/title (1-2 sentences), a natural Hindi (Devanagari) translation, and a polite WhatsApp parent broadcast message.`,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              titleHi: { type: 'string' },
              whatsappBroadcast: { type: 'string' },
            },
            required: ['title', 'titleHi', 'whatsappBroadcast'],
          },
        },
      });

      const raw = interaction.output_text?.trim() || '{}';
      const parsed = JSON.parse(raw) as {
        title?: string;
        titleHi?: string;
        whatsappBroadcast?: string;
      };
      res.json({
        title: parsed.title || '',
        titleHi: parsed.titleHi || '',
        whatsappBroadcast: parsed.whatsappBroadcast || '',
      });
    } catch (err) {
      console.error('Gemini notice draft error:', err);
      const message = err instanceof Error ? err.message : 'Failed to draft notice';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/ai/lesson-plan', async (req, res) => {
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const { batch, subject, chapter } = req.body as {
      batch?: string;
      subject?: string;
      chapter?: string;
    };
    if (!chapter?.trim()) {
      res.status(400).json({ error: 'Chapter name is required' });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: `Prepare a concise classroom teaching & homework plan for Goal Coaching Centre (Panki, Jharkhand).
Batch: ${batch || 'Class 10th JAC/CBSE'}
Subject: ${subject || 'Science/Math'}
Chapter: ${chapter.trim()}
Include: 3 key exam topics/formulas, 2 high-probability board/competitive questions, and 1 quick 15-minute revision homework task.`,
        system_instruction:
          'You are an academic coordinator at GCC Panki. Keep output clear, structured, and under 140 words.',
        store: false,
      });

      const plan = interaction.output_text?.trim();
      if (!plan) {
        res.status(502).json({ error: 'Empty response from AI' });
        return;
      }
      res.json({ plan });
    } catch (err) {
      console.error('Gemini lesson-plan error:', err);
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to generate lesson plan',
      });
    }
  });

  app.post('/api/ai/analyze-results', async (req, res) => {
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const { batch, summary } = req.body as {
      batch?: string;
      summary?: string;
    };
    if (!summary?.trim()) {
      res.status(400).json({ error: 'Performance summary data is required' });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: `Analyze this batch exam performance for Goal Coaching Centre (GCC Panki) Director Md Jamshed Sir:
Batch: ${batch || 'All Batches'}
Data:\n${summary.trim()}
Provide: 1) Top performer recognition, 2) Weakest subject/students needing extra doubt clinic, 3) Concrete 7-day action plan.`,
        system_instruction:
          'Be crisp, practical, and specific to the numbers provided. Keep under 150 words.',
        store: false,
      });

      const insight = interaction.output_text?.trim();
      if (!insight) {
        res.status(502).json({ error: 'Empty response from AI' });
        return;
      }
      res.json({ insight });
    } catch (err) {
      console.error('Gemini analyze-results error:', err);
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to analyze results',
      });
    }
  });

  app.post('/api/ai/extract-students', async (req, res) => {
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const { rawText, mimeType, dataBase64 } = req.body as {
      rawText?: string;
      mimeType?: string;
      dataBase64?: string;
    };

    if (!rawText?.trim() && (!dataBase64 || !mimeType)) {
      res.status(400).json({ error: 'Upload an image/PDF or paste student register text.' });
      return;
    }

    try {
      const instruction =
        'Extract all tuition student admission/register rows accurately. Normalize batch to academic tuition batches (e.g., Class 6th–7th Tuition, Class 8th Tuition, Class 9th Tuition, Class 10th Board (JAC/CBSE), Class 11th Science (PCM/PCB), Class 12th Science (PCM), Class 12th Science (PCB)). Extract 10-digit phone numbers where visible. Omit header/total rows.';

      const inputContent =
        dataBase64 && mimeType
          ? [
              {
                type: 'text' as const,
                text: `${instruction}${rawText?.trim() ? `\nExtra context: ${rawText.trim()}` : ''}`,
              },
              mimeType === 'application/pdf'
                ? {
                    type: 'document' as const,
                    mime_type: 'application/pdf' as const,
                    data: dataBase64,
                  }
                : {
                    type: 'image' as const,
                    mime_type: mimeType as 'image/png' | 'image/jpeg' | 'image/webp',
                    data: dataBase64,
                  },
            ]
          : `${instruction}\n\nRegister Text:\n${rawText?.trim()}`;

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: inputContent,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              students: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    fatherName: { type: 'string' },
                    motherName: { type: 'string' },
                    batch: { type: 'string' },
                    section: { type: 'string' },
                    phone: { type: 'string' },
                    gender: { type: 'string' },
                    admissionNo: { type: 'string' },
                  },
                  required: ['name'],
                },
              },
            },
            required: ['students'],
          },
        },
      });

      const raw = interaction.output_text?.trim() || '{"students":[]}';
      const parsed = JSON.parse(raw) as { students?: unknown[] };
      res.json({ students: Array.isArray(parsed.students) ? parsed.students : [] });
    } catch (err) {
      console.error('Gemini extract-students error:', err);
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to extract students from document',
      });
    }
  });

  app.get('/api/biometric/punches', (_req, res) => {
    try {
      if (!fs.existsSync(BIOMETRIC_FILE)) {
        res.json({ punches: [] });
        return;
      }
      const raw = fs.readFileSync(BIOMETRIC_FILE, 'utf-8');
      const punches = JSON.parse(raw);
      res.json({ punches: Array.isArray(punches) ? punches : [] });
    } catch (err) {
      console.error('Failed to read biometric punches:', err);
      res.status(500).json({ error: 'Failed to read biometric log' });
    }
  });

  app.post('/api/biometric/sync', (req, res) => {
    const requiredSecret = process.env.BIOMETRIC_SYNC_SECRET?.trim();
    if (requiredSecret) {
      const provided = String(req.headers['x-biometric-sync-key'] || '').trim();
      if (provided !== requiredSecret) {
        res.status(401).json({ error: 'Invalid X-Biometric-Sync-Key header' });
        return;
      }
    }

    const { punches } = req.body as {
      punches?: Array<{ rollNo?: string; timestamp?: string; deviceId?: string; status?: string }>;
    };
    if (!Array.isArray(punches) || punches.length === 0) {
      res.status(400).json({ error: 'Expected non-empty punches array' });
      return;
    }

    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      let existing: Array<{
        id: string;
        rollNo: string;
        timestamp: string;
        deviceId: string;
        status: 'Present' | 'Late';
      }> = [];
      if (fs.existsSync(BIOMETRIC_FILE)) {
        const raw = fs.readFileSync(BIOMETRIC_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) existing = parsed;
      }

      const normalized = punches
        .filter((p) => p && String(p.rollNo || '').trim())
        .map((p, idx) => ({
          id: `bio-${Date.now()}-${idx}`,
          rollNo: String(p.rollNo).trim().toUpperCase(),
          timestamp: p.timestamp ? String(p.timestamp) : new Date().toISOString(),
          deviceId: p.deviceId ? String(p.deviceId) : 'ZK-GCC-GATE-01',
          status: (p.status === 'Late' ? 'Late' : 'Present') as 'Present' | 'Late',
        }));

      const next = [...normalized, ...existing].slice(0, 300);
      fs.writeFileSync(BIOMETRIC_FILE, JSON.stringify(next, null, 2), 'utf-8');
      res.json({ ok: true, accepted: normalized.length, punches: next.slice(0, 50) });
    } catch (err) {
      console.error('Failed to save biometric punches:', err);
      res.status(500).json({ error: 'Failed to store biometric punches' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GCC Panki Portal running at http://localhost:${PORT}`);
  });
}

startServer();
