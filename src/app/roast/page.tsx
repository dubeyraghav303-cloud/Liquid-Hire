'use client';

import { useEffect, useMemo, useState } from 'react';
import { experimental_useObject as useObject } from '@ai-sdk/react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Check,
  Flame,
  History,
  Play,
  RotateCcw,
  Share2,
  TrendingDown,
  TrendingUp,
  Upload,
} from 'lucide-react';
import { z } from 'zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MAX_PDF_BYTES } from '@/lib/config';
import { createSupabaseBrowserClient } from '@/utils/supabase/client';
import AdaptiveAppShell from '@/components/AdaptiveAppShell';
import BauhausLoader from '@/components/motion/BauhausLoader';
import AnimatedNumber from '@/components/motion/AnimatedNumber';

const roastSchema = z.object({
  roast_summary: z.string(),
  burn_score: z.number(),
  weak_points: z.array(z.string()),
});

type RoastHistoryRow = {
  id: string;
  burn_score: number;
  created_at: string;
};

function RoastContent({
  isAuthenticated,
  userId,
}: {
  isAuthenticated: boolean;
  userId: string | null;
}) {
  const router = useRouter();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [roastHistory, setRoastHistory] = useState<RoastHistoryRow[]>([]);

  const { object, submit, isLoading, error } = useObject({
    api: '/api/roast',
    schema: roastSchema,
    id: `roast-${resetKey}`,
    onError: (err) => {
      console.error('Roast Error:', err);
      setErrorMsg(`Roast failed: ${err.message || 'Unknown error'}`);
    },
    onFinish: () => {
      void fetchHistory();
    },
  });

  const fetchHistory = async () => {
    try {
      const uid = userId || (await supabase.auth.getUser()).data.user?.id;
      if (!uid) return;
      const { data } = await supabase
        .from('roasts')
        .select('id, burn_score, created_at')
        .eq('user_id', uid)
        .order('created_at', { ascending: false })
        .limit(5);
      if (data) setRoastHistory(data as RoastHistoryRow[]);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      void fetchHistory();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, userId]);

  const validateAndSetFile = (picked?: File | null) => {
    if (!picked) return;
    if (picked.type !== 'application/pdf' && !picked.name.toLowerCase().endsWith('.pdf')) {
      setFile(null);
      setErrorMsg('Please upload a PDF file (.pdf).');
      return;
    }
    if (picked.size > MAX_PDF_BYTES) {
      setFile(null);
      setErrorMsg('PDF exceeds the 5MB limit. Please upload a smaller file.');
      return;
    }
    setFile(picked);
    setErrorMsg(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    validateAndSetFile(e.target.files?.[0]);
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    validateAndSetFile(e.dataTransfer.files?.[0]);
  };

  const handleRoast = async () => {
    if (!file) return;
    setErrorMsg(null);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (err) => reject(err);
      });
      submit({ fileBase64: base64.split(',')[1] });
    } catch (err) {
      console.error('File Read Error:', err);
      setErrorMsg('Failed to read file.');
    }
  };

  const getVerdict = (score: number) => {
    if (score > 80) return 'Needs serious work';
    if (score > 50) return 'Mediocre at best';
    return 'Survivable';
  };

  const handleShare = async () => {
    if (!object) return;
    const score = object.burn_score ?? 0;
    const points = (object.weak_points ?? [])
      .filter(Boolean)
      .map((p) => `- ${p}`)
      .join('\n');
    const shareText = [
      `AUTHIN RESUME ROAST`,
      `Burn Score: ${score}/100 (${getVerdict(score)})`,
      ``,
      object.roast_summary ?? '',
      points ? `\nWeak Points:\n${points}` : '',
    ].join('\n');

    try {
      if (navigator.share) {
        await navigator.share({ title: 'Authin Resume Roast', text: shareText });
        return;
      }
    } catch {
      // fall back to clipboard
    }

    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Clipboard copy failed:', err);
      setErrorMsg('Could not copy roast summary to clipboard.');
    }
  };

  const handleReset = () => {
    setFile(null);
    setErrorMsg(null);
    setCopied(false);
    setResetKey((k) => k + 1);
  };

  const burnColor = (score: number) => {
    if (score < 50) return 'text-[#bce6fa]';
    if (score < 80) return 'text-[#c4f041]';
    return 'text-[#fa8e66]';
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      {!isAuthenticated && (
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-black hover:text-white transition-colors"
        >
          <ArrowLeft size={14} /> Back home
        </Link>
      )}

      {/* Header */}
      <div className="text-center space-y-2 pb-2">
        <p className="font-hand text-3xl text-black/70">Brutal career coaching</p>
        <h1 className="text-5xl md:text-6xl font-semibold tracking-[-0.035em] text-black">
          The Roast
        </h1>
        <p className="text-sm text-black/65 max-w-md mx-auto pt-1">
          Grounded in deterministic ATS checks. Upload a PDF to get your honest burn score and weak points.
        </p>
      </div>

      {(error || errorMsg) && (
        <div className="max-w-2xl mx-auto rounded-[20px] bg-[#fa8e66] p-5 flex items-center gap-3 text-black">
          <AlertTriangle size={20} className="shrink-0" />
          <p className="text-sm font-medium">
            {errorMsg || 'An unexpected error occurred. Please try again.'}
          </p>
        </div>
      )}

      {/* Upload Zone */}
      {!isLoading && !object && (
        <div className="max-w-xl mx-auto rounded-[32px] bg-white p-8 md:p-12 shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5 flex flex-col items-center gap-6">
          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
            className="sr-only peer"
            id="resume-upload"
          />
          <label
            htmlFor="resume-upload"
            onDragOver={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsDragging(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsDragging(false);
            }}
            onDrop={handleDrop}
            className={`flex flex-col items-center cursor-pointer w-full text-center rounded-[24px] border-2 border-dashed p-8 transition-colors group peer-focus-visible:ring-2 peer-focus-visible:ring-black peer-focus-visible:ring-offset-2 ${
              isDragging
                ? 'border-black bg-[#e2f298]/50'
                : 'border-black/15 hover:border-black/40 hover:bg-[#f7f7f5]'
            }`}
          >
            <div className="h-16 w-16 rounded-full bg-[#c4f041] flex items-center justify-center group-hover:scale-105 transition-transform">
              <Upload size={26} className="text-black" strokeWidth={2} />
            </div>
            <span className="text-xl font-semibold tracking-tight text-black mt-6">
              {file ? file.name : 'Drop your resume PDF here'}
            </span>
            <span className="text-xs font-mono text-black/60 uppercase mt-2">
              {isDragging ? 'Release to upload PDF' : 'or click to browse · Max 5MB · PII redacted'}
            </span>
          </label>

          {file && (
            <button
              type="button"
              onClick={() => void handleRoast()}
              className="w-full rounded-full bg-black py-3.5 text-sm font-semibold text-white hover:bg-[#1e1e1e] active:scale-[0.98] transition-all cursor-pointer"
            >
              Ignite roast
            </button>
          )}
        </div>
      )}

      {/* Loading */}
      {isLoading && !object && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md mx-auto rounded-[32px] bg-[#c4f041] p-12 text-center shadow-[0_4px_45px_rgba(0,0,0,0.05)] space-y-5"
        >
          <div className="mx-auto flex h-20 w-36 items-center justify-center rounded-full bg-white shadow-sm">
            <BauhausLoader />
          </div>
          <p className="text-xl font-semibold tracking-tight text-black">
            Scanning your resume...
          </p>
          <p className="text-xs font-medium text-black/65">
            Checking quantified impact, keywords &amp; passive phrasing
          </p>
        </motion.div>
      )}

      {/* Results */}
      {object && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-[0.8fr_1.2fr] gap-6 items-start">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-[32px] bg-[#111111] text-white p-10 flex flex-col items-center justify-center text-center min-h-[360px] shadow-[0_8px_40px_rgba(0,0,0,0.12)]"
            >
              <Flame size={36} className="text-[#fa8e66] mb-4" strokeWidth={1.8} />
              <span className="text-[10px] font-mono uppercase tracking-[0.08em] text-white/60">
                Burn score
              </span>
              <p className={`text-8xl font-semibold tracking-[-0.05em] mt-2 ${burnColor(object.burn_score ?? 0)}`}>
                <AnimatedNumber value={object.burn_score ?? 0} />
              </p>
              <span className="mt-5 rounded-full bg-white/10 px-4 py-1 text-xs font-mono uppercase text-white/85">
                {getVerdict(object.burn_score ?? 0)}
              </span>
            </motion.div>

            <div className="space-y-5">
              <div className="rounded-[28px] bg-white p-7 shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5">
                <p className="font-hand text-xl text-black/65 mb-1">Summary</p>
                <p className="text-base text-black/85 leading-relaxed">{object.roast_summary}</p>
              </div>

              <div className="rounded-[28px] bg-white p-7 shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5">
                <p className="font-hand text-xl text-black/65 mb-3">Weak points</p>
                <ul className="divide-y divide-black/10">
                  {object.weak_points?.map((point, i) => (
                    <li key={i} className="flex items-start gap-3 py-3 text-sm text-black/85">
                      <span className="loopsii-bullet mt-2" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => void handleShare()}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#c4f041] py-3 text-xs font-semibold text-black hover:bg-black hover:text-white active:scale-[0.98] transition-all cursor-pointer overflow-hidden"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {copied ? (
                      <motion.span
                        key="copied"
                        initial={{ opacity: 0, y: 6, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.9 }}
                        transition={{ duration: 0.16 }}
                        className="inline-flex items-center gap-2"
                      >
                        <Check size={14} /> Copied!
                      </motion.span>
                    ) : (
                      <motion.span
                        key="share"
                        initial={{ opacity: 0, y: 6, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.9 }}
                        transition={{ duration: 0.16 }}
                        className="inline-flex items-center gap-2"
                      >
                        <Share2 size={14} /> Share result
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-black/20 bg-white py-3 text-xs font-semibold text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
                >
                  <RotateCcw size={14} /> Roast another
                </button>
              </div>
            </div>
          </div>

          {/* Post-roast Next Steps */}
          <div className="rounded-[28px] bg-white p-6 md:p-7 shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-hand text-xl text-black/65 leading-none">Fix it now</p>
              <p className="text-base font-semibold text-black mt-1">
                {isAuthenticated
                  ? 'Turn these weak points into a tailored resume or mock session.'
                  : 'Create a free account to tailor your resume, track scores, and practice.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              {isAuthenticated ? (
                <>
                  <Link
                    href="/jobs"
                    className="inline-flex items-center gap-1.5 rounded-full bg-black px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1e1e1e] transition-colors"
                  >
                    <Briefcase size={13} /> Tailor for a job
                  </Link>
                  <button
                    type="button"
                    onClick={() => router.push(`/interview/${crypto.randomUUID()}`)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-black/20 bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
                  >
                    <Play size={13} /> Mock interview
                  </button>
                </>
              ) : (
                <Link
                  href="/login?mode=signup"
                  className="inline-flex items-center gap-1.5 rounded-full bg-black px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1e1e1e] transition-colors"
                >
                  Save progress free <ArrowUpRight size={13} />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Roast History */}
      {roastHistory.length > 0 && (
        <div className="rounded-[28px] bg-white p-7 shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5 space-y-5">
          <div className="flex items-baseline justify-between pb-3 border-b border-black/10">
            <div className="flex items-center gap-2.5">
              <History size={18} />
              <h3 className="text-lg font-semibold text-black">Roast history &amp; progress</h3>
            </div>
            <span className="text-[10px] font-mono uppercase text-black/55">
              Lower burn = better
            </span>
          </div>

          <div className="divide-y divide-black/10">
            {roastHistory.map((row, idx) => {
              const prev = roastHistory[idx + 1];
              const delta = prev ? prev.burn_score - row.burn_score : null;
              return (
                <div key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                  <div>
                    <p className="text-sm font-semibold text-black">
                      Roast #{roastHistory.length - idx}
                    </p>
                    <p className="text-[11px] font-mono text-black/55">
                      {new Date(row.created_at).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    {delta !== null && delta !== 0 && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-mono ${
                          delta > 0 ? 'bg-[#c4f041] text-black' : 'bg-[#fa8e66] text-black'
                        }`}
                      >
                        {delta > 0 ? (
                          <>
                            <TrendingDown size={11} /> Improved {delta} pts
                          </>
                        ) : (
                          <>
                            <TrendingUp size={11} /> Worse {Math.abs(delta)} pts
                          </>
                        )}
                      </span>
                    )}
                    <span className="rounded-full bg-black text-white px-3 py-1 text-xs font-mono">
                      {row.burn_score}/100
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function RoastPage() {
  return (
    <AdaptiveAppShell>
      {({ isAuthenticated, userId }) => (
        <RoastContent isAuthenticated={isAuthenticated} userId={userId} />
      )}
    </AdaptiveAppShell>
  );
}
