'use client';

import { useEffect, useMemo, useState } from 'react';
import { experimental_useObject as useObject } from '@ai-sdk/react';
import {
    AlertTriangle,
    ArrowLeft,
    Check,
    Flame,
    History,
    RotateCcw,
    Share2,
    Terminal,
    TrendingDown,
    TrendingUp,
    Upload,
} from 'lucide-react';
import { z } from 'zod';
import Link from 'next/link';
import { MAX_PDF_BYTES } from '@/lib/config';
import { createSupabaseBrowserClient } from '@/utils/supabase/client';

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

export default function RoastPage() {
    const supabase = useMemo(() => createSupabaseBrowserClient(), []);
    const [file, setFile] = useState<File | null>(null);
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
            setErrorMsg(`Roast Failed: ${err.message || 'Unknown error'}`);
        },
        onFinish: () => {
            // Refresh history if signed in
            void fetchHistory();
        },
    });

    const fetchHistory = async () => {
        try {
            const {
                data: { user },
            } = await supabase.auth.getUser();
            if (!user) return;
            const { data } = await supabase
                .from('roasts')
                .select('id, burn_score, created_at')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false })
                .limit(5);
            if (data) setRoastHistory(data as RoastHistoryRow[]);
        } catch {
            // Ignore silently for anonymous users or unmigrated tables
        }
    };

    useEffect(() => {
        void fetchHistory();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const picked = e.target.files?.[0];
        if (!picked) return;
        if (picked.size > MAX_PDF_BYTES) {
            setFile(null);
            setErrorMsg('PDF exceeds the 5MB limit. Please upload a smaller file.');
            return;
        }
        setFile(picked);
        setErrorMsg(null);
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

            const base64Data = base64.split(',')[1];
            submit({ fileBase64: base64Data });
        } catch (err) {
            console.error('File Read Error:', err);
            setErrorMsg('Failed to read file.');
        }
    };

    const getVerdict = (score: number) => {
        if (score > 80) return 'CRITICAL FAILURE';
        if (score > 50) return 'MEDIOCRE AT BEST';
        return 'SURVIVABLE';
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
            `Summary:`,
            object.roast_summary ?? '',
            points ? `\nWeak Points:\n${points}` : '',
        ].join('\n');

        try {
            if (navigator.share) {
                await navigator.share({
                    title: 'Authin Resume Roast',
                    text: shareText,
                });
                return;
            }
        } catch {
            // Fall back to clipboard if share dismissed or unsupported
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
        if (score < 50) return 'text-[#00E5FF]';
        if (score < 80) return 'text-[#EAFF00]';
        return 'text-[#FF3366]';
    };

    return (
        <div className="min-h-screen bg-[#FFFBED] text-black font-sans p-4 md:p-10 relative overflow-y-auto selection:bg-[#FF3366] selection:text-white">
            {/* Brutalist Grid Background */}
            <div
                className="pointer-events-none absolute inset-0 opacity-10"
                style={{
                    backgroundImage: 'radial-gradient(#000 2px, transparent 2px)',
                    backgroundSize: '40px 40px',
                }}
            />

            {/* Back Button */}
            <Link
                href="/dashboard"
                className="absolute top-6 left-6 z-50 flex items-center gap-2 border-4 border-black bg-white px-4 py-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all text-black"
            >
                <ArrowLeft className="w-5 h-5 stroke-[3]" />
                <span className="font-black uppercase tracking-widest text-sm">ABORT</span>
            </Link>

            <main className="max-w-5xl mx-auto relative z-10 flex flex-col items-center gap-12 pt-20 md:pt-10 pb-16">
                {/* Header */}
                <div className="text-center space-y-4 border-b-8 border-black pb-8 w-full animate-in fade-in slide-in-from-top-10 duration-700">
                    <h1 className="text-5xl md:text-8xl font-black tracking-tighter uppercase text-black hover:scale-105 transition-transform cursor-default">
                        THE{' '}
                        <span className="bg-[#FF3366] text-white px-2 md:px-4 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] md:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] inline-block hover:-rotate-3 transition-transform">
                            ROAST
                        </span>
                    </h1>
                    <p className="bg-[#EAFF00] border-4 border-black inline-block px-4 py-2 text-black font-black uppercase tracking-widest text-lg shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all">
                        BRUTAL CAREER COACHING
                    </p>
                </div>

                {/* Error Message */}
                {(error || errorMsg) && (
                    <div className="w-full max-w-2xl bg-white border-8 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] p-6 flex items-center gap-4 text-black">
                        <div className="bg-[#FF3366] p-3 border-4 border-black text-white">
                            <AlertTriangle className="w-8 h-8 stroke-[3]" />
                        </div>
                        <p className="text-xl font-black uppercase">
                            {errorMsg || 'AN UNEXPECTED ERROR OCCURRED. CHECK CONSOLE.'}
                        </p>
                    </div>
                )}

                {/* Input Zone */}
                {!isLoading && !object && (
                    <div className="w-full max-w-2xl border-8 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] md:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] p-6 md:p-12 flex flex-col items-center justify-center gap-8 hover:-translate-y-2 hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] md:hover:shadow-[20px_20px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer group">
                        <input
                            type="file"
                            accept=".pdf,application/pdf"
                            onChange={handleFileChange}
                            className="hidden"
                            id="resume-upload"
                        />
                        <label
                            htmlFor="resume-upload"
                            className="flex flex-col items-center cursor-pointer w-full"
                        >
                            <div className="border-4 border-black bg-[#EAFF00] p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] group-hover:bg-[#00E5FF] group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                                <Upload
                                    className="w-12 h-12 md:w-16 md:h-16 text-black"
                                    strokeWidth={3}
                                />
                            </div>
                            <span className="text-2xl md:text-3xl text-black mt-8 font-black uppercase tracking-tight text-center">
                                {file ? file.name : 'DROP RESUME PDF HERE'}
                            </span>
                            <span className="text-xs font-bold uppercase text-black/60 mt-2">
                                MAX 5MB PDF • GROUNDED IN DETERMINISTIC ATS CHECKS
                            </span>
                        </label>

                        {file && (
                            <button
                                onClick={() => void handleRoast()}
                                className="mt-4 px-10 py-5 bg-[#FF3366] text-white font-black uppercase text-2xl border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-1.5 hover:translate-y-1.5 active:scale-95 transition-all w-full"
                            >
                                IGNITE ROAST
                            </button>
                        )}
                    </div>
                )}

                {/* Loading State */}
                {isLoading && !object && (
                    <div className="flex flex-col items-center gap-8 border-8 border-black bg-[#EAFF00] p-16 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
                        <div className="border-4 border-black bg-white p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                            <Terminal className="w-20 h-20 text-black animate-spin" strokeWidth={3} />
                        </div>
                        <p className="text-4xl text-black font-black uppercase tracking-tight blinking-cursor">
                            SCANNING LIES...
                        </p>
                    </div>
                )}

                {/* Result View */}
                {object && (
                    <div className="w-full grid md:grid-cols-2 gap-10 animate-in fade-in slide-in-from-bottom-10 duration-700">
                        {/* Left: Burn Score */}
                        <div className="border-8 border-black bg-black p-10 flex flex-col items-center justify-center text-center relative shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] group hover:-translate-y-2 hover:shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] transition-all">
                            <div className="border-4 border-black bg-white p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] mb-8 group-hover:bg-[#FF3366] group-hover:text-white transition-colors text-black">
                                <Flame className="w-24 h-24 stroke-[3]" />
                            </div>
                            <h2 className="text-4xl font-black uppercase text-white mb-2">
                                BURN SCORE
                            </h2>
                            <div
                                className={`text-9xl font-black tracking-tighter ${burnColor(
                                    object?.burn_score ?? 0
                                )} drop-shadow-[4px_4px_0px_rgba(255,255,255,1)]`}
                            >
                                {object?.burn_score ?? 0}
                            </div>
                            <p className="bg-white border-4 border-black px-4 py-2 text-black font-black text-xl mt-8 uppercase tracking-widest shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                                {getVerdict(object?.burn_score ?? 0)}
                            </p>
                        </div>

                        {/* Right: The Breakdown */}
                        <div className="space-y-8">
                            <div className="bg-white border-8 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
                                <div className="bg-[#00E5FF] border-b-8 border-black p-6">
                                    <h3 className="text-3xl font-black text-black flex items-center gap-4 uppercase tracking-tight">
                                        <div className="bg-white border-4 border-black p-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                                            <Terminal className="w-8 h-8 stroke-[3]" />
                                        </div>
                                        SUMMARY
                                    </h3>
                                </div>
                                <div className="p-8">
                                    <p className="text-black font-bold text-xl leading-relaxed uppercase">
                                        {object.roast_summary}
                                    </p>
                                </div>
                            </div>

                            <div className="bg-white border-8 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
                                <div className="bg-[#FF3366] border-b-8 border-black p-6">
                                    <h3 className="text-3xl font-black text-white flex items-center gap-4 uppercase tracking-tight">
                                        <div className="bg-white border-4 border-black p-2 text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                                            <AlertTriangle className="w-8 h-8 stroke-[3]" />
                                        </div>
                                        WEAK POINTS
                                    </h3>
                                </div>
                                <div className="p-8">
                                    <ul className="space-y-4">
                                        {object.weak_points?.map((point, i) => (
                                            <li
                                                key={i}
                                                className="flex items-start gap-4 text-black font-bold text-lg uppercase border-l-8 border-black pl-4"
                                            >
                                                <span className="text-[#FF3366] text-3xl leading-none -mt-1 font-black">
                                                    X
                                                </span>
                                                {point}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-4">
                                <button
                                    type="button"
                                    onClick={() => void handleShare()}
                                    className="w-full py-5 bg-[#EAFF00] border-8 border-black text-black font-black text-xl uppercase flex items-center justify-center gap-3 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-2 hover:translate-y-2 transition-all"
                                >
                                    {copied ? (
                                        <>
                                            <Check className="w-7 h-7 stroke-[3]" /> COPIED!
                                        </>
                                    ) : (
                                        <>
                                            <Share2 className="w-7 h-7 stroke-[3]" /> SHARE DATA
                                        </>
                                    )}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="w-full py-5 bg-white border-8 border-black text-black font-black text-xl uppercase flex items-center justify-center gap-3 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:bg-black hover:text-white hover:shadow-none hover:translate-x-2 hover:translate-y-2 transition-all"
                                >
                                    <RotateCcw className="w-7 h-7 stroke-[3]" /> ROAST ANOTHER
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Roast History & Score Diffs (Signed-in Users) */}
                {roastHistory.length > 0 && (
                    <div className="w-full border-8 border-black bg-white shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
                        <div className="bg-[#7B61FF] border-b-8 border-black p-6 flex items-center gap-4">
                            <div className="border-4 border-black bg-white p-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                                <History className="w-7 h-7 stroke-[3] text-black" />
                            </div>
                            <div>
                                <h3 className="text-2xl md:text-3xl font-black uppercase text-white tracking-tight">
                                    ROAST HISTORY &amp; SCORE PROGRESS
                                </h3>
                                <p className="text-xs font-bold uppercase text-white/80">
                                    LOWER BURN SCORE = STRONGER RESUME
                                </p>
                            </div>
                        </div>
                        <div className="p-6 space-y-4">
                            {roastHistory.map((row, idx) => {
                                const prev = roastHistory[idx + 1];
                                const delta = prev ? prev.burn_score - row.burn_score : null; // positive = improved (burn dropped)
                                return (
                                    <div
                                        key={row.id}
                                        className="flex flex-wrap items-center justify-between gap-4 border-4 border-black bg-[#FFFBED] p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                                    >
                                        <div>
                                            <p className="text-base font-black uppercase text-black">
                                                ROAST #{roastHistory.length - idx}
                                            </p>
                                            <p className="text-xs font-bold uppercase text-black/60">
                                                {new Date(row.created_at).toLocaleDateString(undefined, {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    year: 'numeric',
                                                })}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            {delta !== null && delta !== 0 && (
                                                <span
                                                    className={`inline-flex items-center gap-1 border-2 border-black px-3 py-1 text-xs font-black uppercase ${
                                                        delta > 0
                                                            ? 'bg-[#00E5FF] text-black'
                                                            : 'bg-[#FF3366] text-white'
                                                    }`}
                                                >
                                                    {delta > 0 ? (
                                                        <>
                                                            <TrendingDown size={14} strokeWidth={3} />
                                                            IMPROVED BY {delta} PTS
                                                        </>
                                                    ) : (
                                                        <>
                                                            <TrendingUp size={14} strokeWidth={3} />
                                                            WORSE BY {Math.abs(delta)} PTS
                                                        </>
                                                    )}
                                                </span>
                                            )}
                                            <span className="border-4 border-black bg-black text-[#EAFF00] px-4 py-1 text-lg font-black uppercase">
                                                {row.burn_score}/100
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </main>

            <style jsx global>{`
                .blinking-cursor:after {
                    content: '_';
                    animation: blink 1s step-end infinite;
                }
                @keyframes blink {
                    0%,
                    100% {
                        opacity: 1;
                    }
                    50% {
                        opacity: 0;
                    }
                }
            `}</style>
        </div>
    );
}
