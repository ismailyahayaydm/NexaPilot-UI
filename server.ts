import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { GoogleGenAI } from '@google/genai';

const execFileAsync = promisify(execFile);

const ROOT_DIR = process.cwd();
const DOWNLOADS_DIR = path.join(ROOT_DIR, 'public', 'downloads');
const VIDEO_FRAMES_DIR = path.join(ROOT_DIR, 'server-assets', 'video-frames');
const PORT = Number(process.env.PORT || 3000);

// speechMetadata and speechConfig require v1beta.
const ttsAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

const ALLOWED_DOWNLOADS: Record<string, { label: string; category: string; mime: string }> = {
  'nexapilot-ui-v1.0.0.zip': {
    label: 'NexaPilot UI Clean Source Code (v1.0.0)',
    category: 'Source Archive',
    mime: 'application/zip',
  },
  'nexapilot-ui-demo-preview.mp4': {
    label: 'HD Product Walkthrough Video (1280x800 MP4)',
    category: 'Video Demo',
    mime: 'video/mp4',
  },
  'nexapilot-ui-narrated-demo.mp4': {
    label: 'Narrated Walkthrough Video (Young Male Voice MP4)',
    category: 'Video Demo (Voiced)',
    mime: 'video/mp4',
  },
  'nexapilot-demo-script.txt': {
    label: 'Voiceover Narration Script',
    category: 'Script',
    mime: 'text/plain; charset=utf-8',
  },
  'icon-80x80.png': {
    label: 'Codester Marketplace Icon (80x80)',
    category: 'Codester Asset',
    mime: 'image/png',
  },
  'preview-590x300.png': {
    label: 'Codester Preview Banner (590x300)',
    category: 'Codester Asset',
    mime: 'image/png',
  },
  'screenshot-1-overview.png': {
    label: 'Screenshot 1 — Executive Overview (1280x800)',
    category: 'Codester Screenshot',
    mime: 'image/png',
  },
  'screenshot-2-analytics-dark.png': {
    label: 'Screenshot 2 — Analytics Dark Mode (1280x800)',
    category: 'Codester Screenshot',
    mime: 'image/png',
  },
  'screenshot-3-users-table.png': {
    label: 'Screenshot 3 — User Management Table (1280x800)',
    category: 'Codester Screenshot',
    mime: 'image/png',
  },
  'screenshot-4-invoices.png': {
    label: 'Screenshot 4 — Invoice Management (1280x800)',
    category: 'Codester Screenshot',
    mime: 'image/png',
  },
};

const NARRATION_SCENES = [
  {
    frame: 'frame-0-intro.png',
    minDur: 5.0,
    text: 'Welcome to NexaPilot UI, a modern multipurpose SaaS and business admin dashboard built with React, TypeScript, and Tailwind CSS.',
  },
  {
    frame: 'frame-1-overview.png',
    minDur: 8.0,
    text: 'On the Executive Overview, teams can monitor total revenue, active subscriptions, and monthly recurring revenue alongside interactive charts and recent orders.',
  },
  {
    frame: 'frame-2-analytics.png',
    minDur: 8.0,
    text: 'Switch effortlessly between light and dark mode on the Analytics view, featuring custom date ranges, conversion funnels, and one-click CSV exports.',
  },
  {
    frame: 'frame-3-users.png',
    minDur: 7.5,
    text: 'Manage workspace members, roles, and permissions using fast searchable data tables with instant filtering, pagination, and validated forms.',
  },
  {
    frame: 'frame-4-invoices.png',
    minDur: 7.5,
    text: 'Handle subscriptions, products, and itemized client invoices with print-ready PDF layouts and downloadable statements.',
  },
  {
    frame: 'frame-5-outro.png',
    minDur: 5.0,
    text: 'Clean, modular, and easy to customize for your next SaaS or client project. Get started with NexaPilot UI today.',
  },
];

let narrationBuildInFlight: Promise<{ sizeBytes: number }> | null = null;

async function getAudioDuration(filePath: string): Promise<number> {
  const { stdout } = await execFileAsync('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'default=noprint_wrappers=1:nokey=1',
    filePath,
  ]);
  const parsed = Number.parseFloat(stdout.trim());
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 5.0;
}

async function generateNarratedDemoVideo(): Promise<{ sizeBytes: number }> {
  if (!ttsAi) {
    throw new Error('GEMINI_API_KEY is missing');
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nexapilot-tts-'));
  try {
    const fullNarrationText = NARRATION_SCENES.map((s) => s.text).join('\n\n');

    const response = await ttsAi.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: fullNarrationText,
              speechMetadata: {
                style:
                  'Clear, natural, articulate young man presenting a modern SaaS software walkthrough with brief pauses between sections',
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Puck' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error('TTS returned empty audio for walkthrough narration');
    }

    const wavPath = path.join(tmpDir, 'narration-full.wav');
    fs.writeFileSync(wavPath, Buffer.from(base64Audio, 'base64'));
    const spokenDur = await getAudioDuration(wavPath);

    // Distribute scene durations proportionally by word count so visuals stay in sync with spoken narration
    const wordCounts = NARRATION_SCENES.map((s) => s.text.split(/\s+/).length);
    const totalWords = wordCounts.reduce((acc, n) => acc + n, 0);
    const fade = 0.5;
    const totalTimeline = Math.max(spokenDur + 1.6, 32) + fade * (NARRATION_SCENES.length - 1);
    const sceneDurations = wordCounts.map((wc) =>
      Math.max(4.5, Number(((wc / totalWords) * totalTimeline).toFixed(2)))
    );

    const ffmpegArgs: string[] = ['-y'];
    const filterParts: string[] = [];

    for (let i = 0; i < NARRATION_SCENES.length; i++) {
      const framePath = path.join(VIDEO_FRAMES_DIR, NARRATION_SCENES[i].frame);
      const dur = sceneDurations[i];
      if (i >= 1 && i <= 4) {
        const frames = Math.round(dur * 30);
        ffmpegArgs.push('-i', framePath);
        filterParts.push(
          `[${i}:v]scale=1344:840,zoompan=z='min(zoom+0.00025,1.05)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=1280x800:fps=30,format=yuv420p,setpts=PTS-STARTPTS[v${i}]`
        );
      } else {
        ffmpegArgs.push('-loop', '1', '-t', dur.toFixed(2), '-i', framePath);
        filterParts.push(`[${i}:v]fps=30,format=yuv420p,setpts=PTS-STARTPTS[v${i}]`);
      }
    }

    const totalOutputSec = sceneDurations.reduce((a, b) => a + b, 0) - fade * (NARRATION_SCENES.length - 1);
    const audioInputIdx = NARRATION_SCENES.length;
    ffmpegArgs.push('-i', wavPath);
    filterParts.push(`[${audioInputIdx}:a]aresample=48000,adelay=400|400,apad=whole_dur=${totalOutputSec.toFixed(2)}[aout]`);

    let cur = 'v0';
    let offset = sceneDurations[0] - fade;
    for (let i = 1; i < NARRATION_SCENES.length; i++) {
      const next = i < NARRATION_SCENES.length - 1 ? `m${i}` : 'vout';
      filterParts.push(`[${cur}][v${i}]xfade=transition=fade:duration=${fade}:offset=${offset.toFixed(2)}[${next}]`);
      cur = next;
      if (i < NARRATION_SCENES.length - 1) {
        offset += sceneDurations[i] - fade;
      }
    }

    fs.mkdirSync(DOWNLOADS_DIR, { recursive: true });
    const outPath = path.join(DOWNLOADS_DIR, 'nexapilot-ui-narrated-demo.mp4');

    ffmpegArgs.push(
      '-filter_complex',
      filterParts.join(';'),
      '-map',
      '[vout]',
      '-map',
      '[aout]',
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-crf',
      '20',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-movflags',
      '+faststart',
      '-shortest',
      outPath
    );

    await execFileAsync('ffmpeg', ffmpegArgs, { maxBuffer: 20 * 1024 * 1024 });
    const sizeBytes = fs.statSync(outPath).size;
    return { sizeBytes };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/downloads/manifest', (_req: Request, res: Response) => {
    const items = Object.entries(ALLOWED_DOWNLOADS)
      .map(([filename, meta]) => {
        const fullPath = path.join(DOWNLOADS_DIR, filename);
        const exists = fs.existsSync(fullPath);
        const sizeBytes = exists ? fs.statSync(fullPath).size : 0;
        return {
          filename,
          label: meta.label,
          category: meta.category,
          mime: meta.mime,
          exists,
          sizeBytes,
          downloadUrl: `/downloads/${filename}`,
          inlineUrl: `/downloads/${filename}?inline=1`,
        };
      })
      .filter((item) => item.exists);

    res.json({
      items,
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
      narratedVideoReady: fs.existsSync(path.join(DOWNLOADS_DIR, 'nexapilot-ui-narrated-demo.mp4')),
    });
  });

  app.post('/api/demo-video/narrated', async (_req: Request, res: Response) => {
    if (!ttsAi) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured in Secrets yet. Add your Gemini API key in Settings > Secrets to generate the narrated MP4 with a young male voice, or download the HD walkthrough video and voiceover script directly.',
      });
      return;
    }

    try {
      if (!narrationBuildInFlight) {
        narrationBuildInFlight = generateNarratedDemoVideo().finally(() => {
          narrationBuildInFlight = null;
        });
      }
      const result = await narrationBuildInFlight;
      res.json({
        ok: true,
        sizeBytes: result.sizeBytes,
        downloadUrl: '/downloads/nexapilot-ui-narrated-demo.mp4',
        inlineUrl: '/downloads/nexapilot-ui-narrated-demo.mp4?inline=1',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to generate narrated demo video';
      res.status(500).json({ error: message });
    }
  });

  app.get('/downloads/:filename', (req: Request, res: Response) => {
    const filename = String(req.params.filename || '');
    const meta = ALLOWED_DOWNLOADS[filename];
    if (!meta) {
      res.status(404).json({ error: 'File not found' });
      return;
    }
    const fullPath = path.join(DOWNLOADS_DIR, filename);
    if (!fs.existsSync(fullPath)) {
      res.status(404).json({ error: 'File not generated yet' });
      return;
    }
    res.setHeader('Content-Type', meta.mime);
    if (req.query.inline === '1') {
      res.sendFile(fullPath);
      return;
    }
    res.download(fullPath, filename);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NexaPilot UI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
