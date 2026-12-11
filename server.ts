import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT ?? 3000);

// Shared server-side Gemini client for conversational STEM tutoring
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Dedicated v1beta Gemini client for Gemini 3.8 natural Text-to-Speech
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface IncomingChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface CatalogSummaryItem {
  courseId: string;
  courseTitle: string;
  subject: string;
  lessons: Array<{ id: string; title: string }>;
}

const TUTOR_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description:
        'A warm, concise, Socratic STEM tutor reply (1 to 3 clear sentences, natural when spoken aloud, no markdown symbols or asterisks).',
    },
    followUpChips: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        'Between 2 and 4 short clickable follow-up topic or sub-question suggestions (each 2 to 6 words).',
    },
    recommendedLessonId: {
      type: Type.STRING,
      description:
        'Optional exact lesson id from the provided catalog if a hands-on lesson directly matches what the learner wants to practice, otherwise empty string.',
    },
    recommendedCourseId: {
      type: Type.STRING,
      description:
        'Optional exact course id matching recommendedLessonId, otherwise empty string.',
    },
  },
  required: ['reply', 'followUpChips', 'recommendedLessonId', 'recommendedCourseId'],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Conversational Brilliant-style AI STEM Tutor endpoint
  app.post('/api/tutor/chat', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error:
            'Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.',
        });
      }

      const rawMessages = req.body?.messages as IncomingChatMessage[] | undefined;
      const catalog = (req.body?.catalog as CatalogSummaryItem[] | undefined) ?? [];
      const activeCourseTitle =
        typeof req.body?.activeCourseTitle === 'string'
          ? req.body.activeCourseTitle.slice(0, 120)
          : '';
      const rawLessonCtx = req.body?.lessonContext as
        | {
            courseTitle?: string;
            lessonTitle?: string;
            stepTitle?: string;
            stepPrompt?: string;
            stepHint?: string;
          }
        | undefined;

      if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
        return res.status(400).json({ error: 'Please provide at least one message.' });
      }

      const sanitizedMessages = rawMessages
        .slice(-12)
        .filter(
          (m): m is IncomingChatMessage =>
            (m?.role === 'user' || m?.role === 'assistant') &&
            typeof m?.text === 'string' &&
            m.text.trim().length > 0
        )
        .map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.text.trim().slice(0, 1000) }],
        }));

      if (sanitizedMessages.length === 0) {
        return res.status(400).json({ error: 'Message text cannot be empty.' });
      }

      const catalogContext = catalog
        .slice(0, 8)
        .map(
          (c) =>
            `- Course "${c.courseTitle}" (courseId: ${c.courseId}, subject: ${c.subject}): ${c.lessons
              .map((l) => `${l.title} [lessonId: ${l.id}]`)
              .join(', ')}`
        )
        .join('\n');

      const lessonGuidanceBlock =
        rawLessonCtx && typeof rawLessonCtx.stepPrompt === 'string'
          ? `\nACTIVE INTERACTIVE LESSON CONTEXT:
- Course: ${String(rawLessonCtx.courseTitle ?? activeCourseTitle).slice(0, 120)}
- Lesson: ${String(rawLessonCtx.lessonTitle ?? '').slice(0, 120)}
- Current Step: ${String(rawLessonCtx.stepTitle ?? '').slice(0, 120)}
- Prompt shown to learner: ${String(rawLessonCtx.stepPrompt).slice(0, 400)}
- Core Hint Concept: ${String(rawLessonCtx.stepHint ?? '').slice(0, 300)}
COACHING RULE: The learner is actively solving this interactive puzzle right now. Be Socratic! Give warm intuition, analogies, or a small guiding question that helps them discover the solution themselves without directly handing over the final answer unless they explicitly ask to see the answer.`
          : '';

      const systemInstruction = `You are Axiom, a warm, brilliant, encouraging interactive STEM tutor inspired by Brilliant.org's personal tutor.
Your answers are spoken aloud with natural text-to-speech, so write in crisp, natural spoken English (1 to 3 short sentences, zero markdown formatting, zero asterisks, zero bullet lists in the reply).
Guide learners with clear intuition, ask a sharp follow-up question when helping them choose a focus, or directly explain any math, logic, CS, probability, or physics concept with vivid concrete examples.
Always provide 2 to 4 concise clickable followUpChips (2-6 words each) that advance the conversation naturally.
If the user's interest clearly maps to one of these interactive hands-on lessons, include its exact recommendedCourseId and recommendedLessonId; otherwise return empty strings for both.
Learner's current path: ${activeCourseTitle || 'Logic & Digital Circuits'}.
Available interactive lessons:
${catalogContext}${lessonGuidanceBlock}`;

      const callTutorModel = async (model: string) =>
        ai.models.generateContent({
          model,
          contents: sanitizedMessages,
          config: {
            systemInstruction,
            ...(model === 'gemini-4-hydrogen'
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
            responseMimeType: 'application/json',
            responseSchema: TUTOR_RESPONSE_SCHEMA,
          },
        });

      let response;
      try {
        response = await callTutorModel('gemini-4-hydrogen');
      } catch (primaryErr: unknown) {
        const msg = primaryErr instanceof Error ? primaryErr.message : String(primaryErr);
        const isTransient = /503|UNAVAILABLE|429|RESOURCE_EXHAUSTED|high demand|overloaded/i.test(msg);
        if (!isTransient) throw primaryErr;
        console.warn('[api/tutor/chat] Primary model overloaded, falling back to gemini-3.1-flash-lite');
        response = await callTutorModel('gemini-3.1-flash-lite');
      }

      const rawText = (response.text ?? '').trim();
      let parsed: {
        reply?: string;
        followUpChips?: string[];
        recommendedLessonId?: string;
        recommendedCourseId?: string;
      } = {};

      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = {
          reply: rawText || 'That is a great question. Which part would you like to explore first?',
          followUpChips: ['Walk through an example', 'Give me a quick puzzle', 'Explain the intuition'],
          recommendedLessonId: '',
          recommendedCourseId: '',
        };
      }

      return res.json({
        reply:
          typeof parsed.reply === 'string' && parsed.reply.trim()
            ? parsed.reply.trim()
            : 'Let us explore that step by step. What would you like to focus on first?',
        followUpChips: Array.isArray(parsed.followUpChips)
          ? parsed.followUpChips
              .filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
              .slice(0, 4)
          : ['Try an interactive lab', 'Show a visual example'],
        recommendedLessonId:
          typeof parsed.recommendedLessonId === 'string'
            ? parsed.recommendedLessonId.trim()
            : '',
        recommendedCourseId:
          typeof parsed.recommendedCourseId === 'string'
            ? parsed.recommendedCourseId.trim()
            : '',
      });
    } catch (err: unknown) {
      let message =
        err instanceof Error ? err.message : 'Unable to reach Gemini tutor right now.';
      try {
        const parsedErr = JSON.parse(message) as { error?: { message?: string } };
        if (parsedErr?.error?.message) {
          message = parsedErr.error.message;
        }
      } catch {
        // Keep original message
      }
      console.error('[api/tutor/chat] error:', message);
      return res.status(502).json({ error: message });
    }
  });

  // Natural Text-to-Speech endpoint powered by Gemini 3.8 Flash Lite TTS
  app.post('/api/tutor/tts', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error:
            'Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.',
        });
      }

      const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const voiceName =
        typeof req.body?.voiceName === 'string' &&
        ['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'].includes(req.body.voiceName)
          ? req.body.voiceName
          : 'Kore';

      if (!rawText) {
        return res.status(400).json({ error: 'Text is required for speech generation.' });
      }

      const cleanText = rawText
        .replace(/[*_`#]/g, '')
        .replace(/\s+/g, ' ')
        .slice(0, 650);

      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: cleanText,
                speechMetadata: {
                  style:
                    'Warm, upbeat, genuinely natural human tutor speaking clearly and conversationally with expressive intonation',
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        return res
          .status(502)
          .json({ error: 'Speech synthesis did not return audio data.' });
      }

      return res.json({
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Speech synthesis failed.';
      console.error('[api/tutor/tts] error:', message);
      return res.status(502).json({ error: message });
    }
  });

  // Mount Vite middleware in dev or serve built assets in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Axiom server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Axiom server:', err);
  process.exit(1);
});
