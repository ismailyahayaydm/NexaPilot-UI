import React, { useCallback, useEffect, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Download,
  FileText,
  Film,
  Image as ImageIcon,
  Mic,
  Volume2,
} from 'lucide-react';
import { Alert, Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui';
import { useToast } from '../../contexts/ToastContext';

interface ManifestItem {
  filename: string;
  label: string;
  category: string;
  mime: string;
  exists: boolean;
  sizeBytes: number;
  downloadUrl: string;
  inlineUrl: string;
}

interface ManifestResponse {
  items: ManifestItem[];
  hasGeminiKey: boolean;
  narratedVideoReady: boolean;
}

function formatBytes(bytes: number): string {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const SCRIPT_SCENES = [
  {
    scene: '01 · Intro',
    text: 'Welcome to NexaPilot UI, a modern multipurpose SaaS and business admin dashboard built with React, TypeScript, and Tailwind CSS.',
  },
  {
    scene: '02 · Executive Overview',
    text: 'On the Executive Overview, teams can monitor total revenue, active subscriptions, and monthly recurring revenue alongside interactive charts and recent orders.',
  },
  {
    scene: '03 · Analytics & Dark Mode',
    text: 'Switch effortlessly between light and dark mode on the Analytics view, featuring custom date ranges, conversion funnels, and one-click CSV exports.',
  },
  {
    scene: '04 · Users & Data Tables',
    text: 'Manage workspace members, roles, and permissions using fast searchable data tables with instant filtering, pagination, and validated forms.',
  },
  {
    scene: '05 · Billing & Invoices',
    text: 'Handle subscriptions, products, and itemized client invoices with print-ready PDF layouts and downloadable statements.',
  },
  {
    scene: '06 · Outro',
    text: 'Clean, modular, and easy to customize for your next SaaS or client project. Get started with NexaPilot UI today.',
  },
];

export function DownloadsPage() {
  const { toast } = useToast();
  const [manifest, setManifest] = useState<ManifestResponse | null>(null);
  const [generatingVoiceVideo, setGeneratingVoiceVideo] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [activeVideoMode, setActiveVideoMode] = useState<'preview' | 'narrated'>('preview');

  const fetchManifest = useCallback(async () => {
    try {
      const res = await fetch('/api/downloads/manifest');
      if (!res.ok) return;
      const data = (await res.json()) as ManifestResponse;
      setManifest(data);
      if (data.narratedVideoReady) {
        setActiveVideoMode('narrated');
      }
    } catch {
      // Fallback gracefully if static preview is opened without API
    }
  }, []);

  useEffect(() => {
    fetchManifest();
  }, [fetchManifest]);

  const findItem = (filename: string) =>
    manifest?.items.find((item) => item.filename === filename);

  const zipItem = findItem('nexapilot-ui-v1.0.0.zip');
  const previewVideoItem = findItem('nexapilot-ui-demo-preview.mp4');
  const narratedVideoItem = findItem('nexapilot-ui-narrated-demo.mp4');
  const scriptItem = findItem('nexapilot-demo-script.txt');
  const iconItem = findItem('icon-80x80.png');
  const bannerItem = findItem('preview-590x300.png');

  const screenshotFiles = [
    {
      filename: 'screenshot-1-overview.png',
      title: 'Screenshot 1 — Executive Overview',
      subtitle: '1280×800 PNG · Light theme overview, KPIs, Recharts & transactions',
    },
    {
      filename: 'screenshot-2-analytics-dark.png',
      title: 'Screenshot 2 — Analytics Dark Mode',
      subtitle: '1280×800 PNG · Dark mode funnel, revenue curves & daily telemetry',
    },
    {
      filename: 'screenshot-3-users-table.png',
      title: 'Screenshot 3 — User Management Table',
      subtitle: '1280×800 PNG · TanStack sorting, status filters & pagination',
    },
    {
      filename: 'screenshot-4-invoices.png',
      title: 'Screenshot 4 — Invoice Management',
      subtitle: '1280×800 PNG · Itemized client billing & print-ready PDF modal',
    },
  ];

  const handleGenerateNarratedVideo = async () => {
    setVoiceError(null);
    setGeneratingVoiceVideo(true);
    try {
      const res = await fetch('/api/demo-video/narrated', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        setVoiceError(data.error || 'Could not generate narrated video.');
        toast({
          variant: 'error',
          title: 'Voice generation needs API key',
          description: data.error || 'Check Settings > Secrets for GEMINI_API_KEY.',
        });
        return;
      }
      await fetchManifest();
      setActiveVideoMode('narrated');
      toast({
        variant: 'success',
        title: 'Narrated demo video ready',
        description: 'Your MP4 with a young male voiceover is ready to play and download.',
      });
    } catch {
      setVoiceError('Network error while generating narrated demo video.');
    } finally {
      setGeneratingVoiceVideo(false);
    }
  };

  const currentVideoSrc =
    activeVideoMode === 'narrated' && manifest?.narratedVideoReady
      ? '/downloads/nexapilot-ui-narrated-demo.mp4?inline=1'
      : '/downloads/nexapilot-ui-demo-preview.mp4?inline=1';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Download Box &amp; Demo Video
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Direct one-click downloads for your clean NexaPilot UI source archive, Codester marketplace images, and HD walkthrough video.
        </p>
      </div>

      {/* Primary Package + Marketplace Branding */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                <Archive className="h-5 w-5" />
              </div>
              <div>
                <CardTitle>Clean Source Code Package (v1.0.0)</CardTitle>
                <CardDescription className="mt-1">
                  Ready for Codester Main File upload — React 19, TypeScript, Tailwind CSS v4, 12+ pages, cover photo, and documentation.
                </CardDescription>
              </div>
            </div>
            <Badge variant="success">Verified Clean</Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
              <div>
                <p className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                  nexapilot-ui-v1.0.0.zip
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  69 source files · Excludes node_modules &amp; build artifacts ·{' '}
                  <span className="font-mono">{formatBytes(zipItem?.sizeBytes || 4052742)}</span>
                </p>
              </div>
              <a
                href="/downloads/nexapilot-ui-v1.0.0.zip"
                download="nexapilot-ui-v1.0.0.zip"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--np-accent)] px-4 text-sm font-medium text-[var(--np-accent-contrast)] shadow-xs transition-opacity hover:opacity-90"
              >
                <Download className="h-4 w-4" />
                Download ZIP Package
              </a>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Marketplace Icon &amp; Preview Banner</CardTitle>
            <CardDescription>
              Human-crafted Codester listing artwork sized to exact marketplace specs.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src="/downloads/icon-80x80.png?inline=1"
                  alt="NexaPilot UI 80x80 icon"
                  className="h-11 w-11 rounded-lg border border-slate-200 object-cover dark:border-slate-700 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                    icon-80x80.png
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    80×80 PNG · {formatBytes(iconItem?.sizeBytes || 4157)}
                  </p>
                </div>
              </div>
              <a
                href="/downloads/icon-80x80.png"
                download="icon-80x80.png"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </a>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src="/downloads/preview-590x300.png?inline=1"
                  alt="NexaPilot UI 590x300 preview banner"
                  className="h-11 w-20 rounded-lg border border-slate-200 object-cover dark:border-slate-700 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                    preview-590x300.png
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    590×300 PNG · {formatBytes(bannerItem?.sizeBytes || 64352)}
                  </p>
                </div>
              </div>
              <a
                href="/downloads/preview-590x300.png"
                download="preview-590x300.png"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </a>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Walkthrough Video Demo + Young Male Voiceover */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <Film className="h-5 w-5" />
            </div>
            <div>
              <CardTitle>Product Walkthrough Video (1280×800 HD MP4)</CardTitle>
              <CardDescription>
                Preview and download the 42-second NexaPilot UI walkthrough video, or render the narrated edition with a clear young male voice.
              </CardDescription>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {manifest?.narratedVideoReady && (
              <Badge variant="success" className="gap-1">
                <CheckCircle2 className="h-3 w-3" />
                Voiceover Ready
              </Badge>
            )}
          </div>
        </CardHeader>

        <CardContent className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-3">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950 dark:border-slate-800">
              <video
                key={currentVideoSrc}
                src={currentVideoSrc}
                controls
                playsInline
                poster="/downloads/preview-590x300.png?inline=1"
                className="aspect-[16/10] w-full object-contain"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="/downloads/nexapilot-ui-demo-preview.mp4"
                download="nexapilot-ui-demo-preview.mp4"
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Download className="h-3.5 w-3.5" />
                Download HD Video ({formatBytes(previewVideoItem?.sizeBytes || 5510140)})
              </a>

              {manifest?.narratedVideoReady && narratedVideoItem ? (
                <a
                  href="/downloads/nexapilot-ui-narrated-demo.mp4"
                  download="nexapilot-ui-narrated-demo.mp4"
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--np-accent)] px-3.5 text-xs font-medium text-[var(--np-accent-contrast)] hover:opacity-90"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Download Narrated Video ({formatBytes(narratedVideoItem.sizeBytes)})
                </a>
              ) : (
                <Button
                  size="sm"
                  onClick={handleGenerateNarratedVideo}
                  loading={generatingVoiceVideo}
                  leftIcon={<Mic className="h-3.5 w-3.5" />}
                >
                  Generate Narrated Video (Young Male Voice)
                </Button>
              )}

              <a
                href="/downloads/nexapilot-demo-script.txt"
                download="nexapilot-demo-script.txt"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <FileText className="h-3.5 w-3.5" />
                Script ({formatBytes(scriptItem?.sizeBytes || 950)})
              </a>
            </div>

            {voiceError && (
              <Alert
                variant="warning"
                title="Gemini Voiceover Key Needed"
              >
                {voiceError}
              </Alert>
            )}
          </div>

          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Scene-by-Scene Voiceover Script
              </p>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                Voice: Puck (Young Male)
              </span>
            </div>
            <div className="mt-3 space-y-3 max-h-[340px] overflow-y-auto pr-1">
              {SCRIPT_SCENES.map((item) => (
                <div key={item.scene} className="space-y-1">
                  <p className="text-xs font-semibold text-[var(--np-accent)]">
                    {item.scene}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    &ldquo;{item.text}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 4 Codester Screenshots */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <ImageIcon className="h-5 w-5 text-slate-500" />
            <div>
              <CardTitle>Codester Gallery Screenshots (1280×800 PNG)</CardTitle>
              <CardDescription>
                Four crisp showcase screenshots ready to upload directly to your marketplace listing.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {screenshotFiles.map((shot) => {
              const info = findItem(shot.filename);
              return (
                <div
                  key={shot.filename}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <img
                    src={`/downloads/${shot.filename}?inline=1`}
                    alt={shot.title}
                    className="aspect-[16/10] w-full border-b border-slate-200 object-cover dark:border-slate-800"
                  />
                  <div className="flex items-center justify-between gap-3 p-3.5">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {shot.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                        {shot.subtitle} {info ? `· ${formatBytes(info.sizeBytes)}` : ''}
                      </p>
                    </div>
                    <a
                      href={`/downloads/${shot.filename}`}
                      download={shot.filename}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 shrink-0"
                    >
                      <Download className="h-3.5 w-3.5" />
                      PNG
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
