import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { parseResearchInteraction } from './src/utils/researchParser.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DEEP_RESEARCH_AGENT = 'deep-research-preview-04-2026';
const FOLLOWUP_MODEL = 'gemini-4-neon';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Open Settings > Secrets in AI Studio and select a billing-enabled Gemini API key to run Deep Research.'
    );
    (err as Error & { statusCode?: number }).statusCode = 400;
    throw err;
  }
  return new GoogleGenAI({ apiKey });
}

function formatApiError(error: unknown): { status: number; message: string } {
  const err = error as { status?: number; statusCode?: number; message?: string };
  const rawMessage = err?.message || 'Unexpected error communicating with Gemini Deep Research.';
  const status = err?.status || err?.statusCode || 500;

  if (
    status === 403 ||
    rawMessage.includes('PERMISSION_DENIED') ||
    rawMessage.includes('API_KEY_INVALID')
  ) {
    return {
      status: 403,
      message:
        'Access denied or invalid API key. Please verify that a valid, billing-enabled GEMINI_API_KEY is configured in Settings > Secrets.',
    };
  }

  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Rate limit or paid-tier quota exceeded. Deep Research requires a billing-enabled API key in Settings > Secrets.',
    };
  }

  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: rawMessage,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      deepResearchConfigured: Boolean(
        process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
      ),
    });
  });

  // Start a new Deep Research background task (or collaborative plan)
  app.post('/api/research/start', async (req: Request, res: Response) => {
    try {
      const { prompt, collaborativePlanning = false, includeCharts = false } = req.body ?? {};
      if (typeof prompt !== 'string' || !prompt.trim()) {
        res.status(400).json({ error: 'Research prompt is required.' });
        return;
      }

      const ai = getGeminiClient();
      const agentConfig: Record<string, unknown> = {
        type: 'deep-research',
        thinking_summaries: 'auto',
        collaborative_planning: Boolean(collaborativePlanning),
      };
      if (includeCharts) {
        agentConfig.visualization = 'auto';
      }

      const interaction = await ai.interactions.create({
        agent: DEEP_RESEARCH_AGENT,
        input: prompt.trim(),
        background: true,
        agent_config: agentConfig as never,
      });

      res.json({
        id: interaction.id,
        status: interaction.status ?? 'in_progress',
        collaborativePlanning: Boolean(collaborativePlanning),
      });
    } catch (error) {
      const formatted = formatApiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Refine a collaborative plan or approve and execute it (creates a new chained interaction ID)
  app.post('/api/research/continue', async (req: Request, res: Response) => {
    try {
      const {
        previousInteractionId,
        prompt,
        approvePlan = false,
        includeCharts = false,
      } = req.body ?? {};

      if (typeof previousInteractionId !== 'string' || !previousInteractionId.trim()) {
        res.status(400).json({ error: 'previousInteractionId is required.' });
        return;
      }

      const inputText =
        typeof prompt === 'string' && prompt.trim()
          ? prompt.trim()
          : approvePlan
            ? 'The research plan looks great. Please execute the full research report.'
            : '';

      if (!inputText) {
        res.status(400).json({ error: 'Feedback prompt is required to refine the plan.' });
        return;
      }

      const ai = getGeminiClient();
      const agentConfig: Record<string, unknown> = {
        type: 'deep-research',
        thinking_summaries: 'auto',
        collaborative_planning: !approvePlan,
      };
      if (includeCharts) {
        agentConfig.visualization = 'auto';
      }

      const interaction = await ai.interactions.create({
        agent: DEEP_RESEARCH_AGENT,
        input: inputText,
        previous_interaction_id: previousInteractionId.trim(),
        background: true,
        agent_config: agentConfig as never,
      });

      res.json({
        id: interaction.id,
        status: interaction.status ?? 'in_progress',
        collaborativePlanning: !approvePlan,
      });
    } catch (error) {
      const formatted = formatApiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Follow-up Q&A grounded in a completed research report
  app.post('/api/research/followup', async (req: Request, res: Response) => {
    try {
      const { previousInteractionId, prompt } = req.body ?? {};
      if (typeof previousInteractionId !== 'string' || !previousInteractionId.trim()) {
        res.status(400).json({ error: 'previousInteractionId is required.' });
        return;
      }
      if (typeof prompt !== 'string' || !prompt.trim()) {
        res.status(400).json({ error: 'Follow-up question is required.' });
        return;
      }

      const ai = getGeminiClient();
      const interaction = await ai.interactions.create({
        model: FOLLOWUP_MODEL,
        input: prompt.trim(),
        previous_interaction_id: previousInteractionId.trim(),
      });

      const parsed = parseResearchInteraction(interaction);
      res.json({
        id: parsed.id,
        answer: parsed.fullText,
      });
    } catch (error) {
      const formatted = formatApiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Poll a Deep Research interaction status, live steps, citations, and final report
  app.get('/api/research/:id', async (req: Request, res: Response) => {
    try {
      const interactionId = String(req.params.id ?? '').trim();
      if (!interactionId) {
        res.status(400).json({ error: 'Interaction ID is required.' });
        return;
      }

      const ai = getGeminiClient();
      const result = await ai.interactions.get(interactionId);
      const parsed = parseResearchInteraction(result);
      res.json(parsed);
    } catch (error) {
      const formatted = formatApiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Mount Vite middleware in dev, or serve static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FlowTask server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start FlowTask server:', err);
  process.exit(1);
});
