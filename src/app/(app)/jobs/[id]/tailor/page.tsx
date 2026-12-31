'use client';

import { use, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { experimental_useObject as useObject } from '@ai-sdk/react';
import { z } from 'zod';
import {
    AlertTriangle,
    BookmarkPlus,
    Briefcase,
    Check,
    Copy,
    Download,
    Gauge,
    Mail,
    UserCircle,
    Wand2,
} from 'lucide-react';
import { createSupabaseBrowserClient } from '@/utils/supabase/client';
import { analyzeResumeATS } from '@/lib/atsEngine';
import { PDFDownloadLink, Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

type TailorOutput = {
    professional_summary?: string;
    experience_bullets?: Array<
        | {
              company?: string;
              role?: string;
              bullets?: Array<string | undefined>;
          }
        | undefined
    >;
    skills_to_highlight?: Array<string | undefined>;
    cover_letter_snippet?: string;
};

type JobContext = {
    title: string;
    company?: string;
    location?: string;
    url?: string;
    description?: string;
};

// --- PDF Generator ---
const styles = StyleSheet.create({
    page: { flexDirection: 'column', backgroundColor: '#fff', padding: 30 },
    header: { marginBottom: 20, borderBottom: '1px solid #000', paddingBottom: 10 },
    name: { fontSize: 24, fontWeight: 'bold' },
    section: { margin: 10, padding: 10 },
    heading: { fontSize: 16, borderBottom: '1px solid #000', marginBottom: 5, paddingBottom: 2, fontWeight: 'bold' },
    text: { fontSize: 11, marginBottom: 5, lineHeight: 1.5, fontFamily: 'Helvetica' },
    bullet: { fontSize: 11, marginBottom: 3, marginLeft: 10, fontFamily: 'Helvetica' },
});

const TailoredPDF = ({ data, fullName }: { data: TailorOutput; fullName: string }) => {
    const experiences = (data?.experience_bullets ?? []).filter(
        (exp): exp is NonNullable<typeof exp> => Boolean(exp)
    );
    const skills = (data?.skills_to_highlight ?? []).filter(
        (s): s is string => typeof s === 'string' && s.trim().length > 0
    );

    return (
        <Document>
            <Page size="A4" style={styles.page}>
                <View style={styles.header}>
                    <Text style={styles.name}>{fullName || 'Candidate'}</Text>
                </View>
                <View style={styles.section}>
                    <Text style={styles.heading}>Professional Summary</Text>
                    <Text style={styles.text}>{data?.professional_summary ?? ''}</Text>
                </View>
                <View style={styles.section}>
                    <Text style={styles.heading}>Experience</Text>
                    {experiences.map((exp, i) => (
                        <View key={i} style={{ marginBottom: 10 }}>
                            <Text style={{ fontSize: 12, fontWeight: 'bold' }}>
                                {exp.role ?? 'Role'} at {exp.company ?? 'Company'}
                            </Text>
                            {(exp.bullets ?? [])
                                .filter((b): b is string => typeof b === 'string' && b.trim().length > 0)
                                .map((b, j) => (
                                    <Text key={j} style={styles.bullet}>
                                        • {b}
                                    </Text>
                                ))}
                        </View>
                    ))}
                </View>
                <View style={styles.section}>
                    <Text style={styles.heading}>Key Skills</Text>
                    <Text style={styles.text}>{skills.join(', ')}</Text>
                </View>
            </Page>
        </Document>
    );
};

// --- Zod Schema ---
const tailorSchema = z.object({
    professional_summary: z.string(),
    experience_bullets: z.array(
        z.object({
            company: z.string(),
            role: z.string(),
            bullets: z.array(z.string()),
        })
    ),
    skills_to_highlight: z.array(z.string()),
    cover_letter_snippet: z.string(),
});

export default function TailorPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const searchParams = useSearchParams();

    const [job, setJob] = useState<JobContext | null>(null);
    const [profileName, setProfileName] = useState('Candidate');
    const [profileResume, setProfileResume] = useState('');
    const [userId, setUserId] = useState<string | null>(null);
    const [hasStarted, setHasStarted] = useState(false);
    const [copiedSnippet, setCopiedSnippet] = useState(false);
    const [savedTracker, setSavedTracker] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const supabase = useMemo(() => createSupabaseBrowserClient(), []);

    useEffect(() => {
        async function init() {
            const {
                data: { user },
            } = await supabase.auth.getUser();
            if (user) {
                setUserId(user.id);
                const { data: p } = await supabase
                    .from('profiles')
                    .select('full_name, resume_text')
                    .eq('id', user.id)
                    .single();
                if (p) {
                    setProfileName(p.full_name || 'Candidate');
                    setProfileResume(p.resume_text || '');
                }
            }

            if (id === 'external') {
                let resolvedJob: JobContext | null = null;
                if (typeof window !== 'undefined') {
                    const stored = sessionStorage.getItem('temp_tailor_job');
                    if (stored) {
                        try {
                            resolvedJob = JSON.parse(stored) as JobContext;
                        } catch (e) {
                            console.error('Failed to parse stored job', e);
                        }
                    }
                }
                if (!resolvedJob && searchParams.get('title')) {
                    resolvedJob = {
                        title: searchParams.get('title') || 'Unknown Role',
                        company: searchParams.get('company') || 'Unknown Company',
                        description: searchParams.get('description') || 'No description provided.',
                    };
                }
                setJob(
                    resolvedJob || {
                        title: 'Unknown External Role',
                        company: 'External Company',
                        description: 'No job description was provided. Return to Jobs and select a role.',
                    }
                );
                return;
            }

            const { data: jobData } = await supabase.from('jobs').select('*').eq('id', id).single();
            if (jobData) {
                setJob(jobData as JobContext);
            } else {
                setJob({
                    title: 'Senior Product Engineer',
                    company: 'Tech Corp',
                    description:
                        'We are looking for a Senior Product Engineer with React, Node.js, and AI experience. Must handle high pressure environments.',
                });
            }
        }
        void init();
    }, [id, searchParams, supabase]);

    const { object, submit, isLoading } = useObject({
        api: '/api/tailor',
        schema: tailorSchema,
        onError: (err) => {
            console.error('Tailor Error:', err);
            setErrorMsg(`TAILOR FAILED: ${err.message || 'UNKNOWN ERROR'}`);
            setHasStarted(false);
        },
    });

    const baselineATS = useMemo(() => {
        if (!profileResume.trim()) return null;
        return analyzeResumeATS(profileResume, job?.description);
    }, [profileResume, job?.description]);

    const tailoredATS = useMemo(() => {
        if (isLoading || !object?.professional_summary) return null;
        const bulletsText = (object.experience_bullets ?? [])
            .filter(Boolean)
            .map((exp) => `${exp?.role ?? ''} ${exp?.company ?? ''}\n${(exp?.bullets ?? []).filter(Boolean).map((b) => `- ${b}`).join('\n')}`)
            .join('\n\n');
        const skillsText = (object.skills_to_highlight ?? []).filter(Boolean).join(', ');
        const combined = `Summary\n${object.professional_summary}\n\nSkills\n${skillsText}\n\nExperience\n${bulletsText}`;
        return analyzeResumeATS(combined, job?.description);
    }, [isLoading, object, job?.description]);

    const atsDelta =
        baselineATS && tailoredATS ? tailoredATS.atsScore - baselineATS.atsScore : null;

    const handleTailor = () => {
        if (!job) return;
        setErrorMsg(null);
        setHasStarted(true);
        setSavedTracker(false);
        submit({
            jobId: id,
            jobDescription: job.description || job.title,
        });
    };

    const handleCopySnippet = async () => {
        if (!object?.cover_letter_snippet) return;
        try {
            await navigator.clipboard.writeText(object.cover_letter_snippet);
            setCopiedSnippet(true);
            setTimeout(() => setCopiedSnippet(false), 2500);
        } catch (err) {
            console.error('Copy failed:', err);
        }
    };

    const handleSaveToTracker = async () => {
        if (!userId || !job || !object) return;
        try {
            const payload = {
                user_id: userId,
                job_id: id,
                job_title: job.title,
                company: job.company || 'Unknown Company',
                location: job.location || 'Remote',
                job_url: job.url || null,
                ats_score: tailoredATS?.atsScore ?? baselineATS?.atsScore ?? null,
                status: 'tailored',
                tailored_resume_text: JSON.stringify(object),
            };
            const { error } = await supabase.from('applications').insert(payload);
            if (error) {
                console.error('Save to tracker failed:', error);
                setErrorMsg(`TRACKER SAVE FAILED: ${error.message}`);
                return;
            }
            setSavedTracker(true);
        } catch (err) {
            console.error('Save to tracker error:', err);
        }
    };

    const isPdfReady = !isLoading && Boolean(object?.professional_summary);

    if (!job) {
        return (
            <div className="flex h-[500px] w-full items-center justify-center bg-[#FFFBED] border-8 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
                <Wand2 className="h-12 w-12 animate-spin text-black stroke-[3]" />
            </div>
        );
    }

    const activeATS = tailoredATS || baselineATS;

    return (
        <div className="flex flex-col md:flex-row border-8 border-black bg-[#FFFBED] shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] min-h-[calc(100vh-120px)] mb-10 overflow-hidden selection:bg-[#FF3366] selection:text-white">
            {/* LEFT: JOB CONTEXT & LIVE ATS DIAGNOSTICS */}
            <div className="md:w-1/3 p-6 md:p-8 border-b-8 md:border-b-0 md:border-r-8 border-black bg-white flex flex-col gap-6 z-10">
                <div>
                    <span className="bg-[#00E5FF] border-4 border-black text-black px-4 py-2 font-black uppercase tracking-widest shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] inline-block mb-6">
                        TARGET ROLE
                    </span>
                    <h1 className="text-3xl md:text-4xl font-black text-black uppercase tracking-tighter leading-none">
                        {job.title}
                    </h1>
                    <p className="text-lg font-bold text-black/70 mt-2 bg-[#EAFF00] inline-block px-2 border-2 border-black uppercase">
                        {job.company}
                    </p>
                </div>

                {/* Live Deterministic ATS Diagnostics */}
                {activeATS && (
                    <div className="border-4 border-black bg-[#FFFBED] p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4">
                        <div className="flex items-center justify-between border-b-4 border-black pb-2">
                            <span className="flex items-center gap-2 text-xs font-black uppercase text-black">
                                <Gauge size={16} strokeWidth={3} /> LIVE ATS DIAGNOSTICS
                            </span>
                            {atsDelta !== null && (
                                <span
                                    className={`border-2 border-black px-2 py-0.5 text-[10px] font-black uppercase ${
                                        atsDelta >= 0
                                            ? 'bg-[#00E5FF] text-black'
                                            : 'bg-[#FF3366] text-white'
                                    }`}
                                >
                                    {atsDelta >= 0 ? `+${atsDelta}` : atsDelta} PTS
                                </span>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="border-2 border-black bg-white p-2.5">
                                <p className="text-[10px] font-black uppercase text-black/60">
                                    {tailoredATS ? 'TAILORED ATS' : 'BASELINE ATS'}
                                </p>
                                <p className="text-2xl font-black text-black">
                                    {activeATS.atsScore}/100
                                </p>
                            </div>
                            <div className="border-2 border-black bg-white p-2.5">
                                <p className="text-[10px] font-black uppercase text-black/60">
                                    JD COVERAGE
                                </p>
                                <p className="text-2xl font-black text-black">
                                    {activeATS.keywordCoveragePct !== null
                                        ? `${activeATS.keywordCoveragePct}%`
                                        : 'N/A'}
                                </p>
                            </div>
                        </div>

                        {activeATS.matchedSkills.length > 0 && (
                            <div>
                                <p className="text-[10px] font-black uppercase text-black mb-1.5">
                                    MATCHED ({activeATS.matchedSkills.length})
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                    {activeATS.matchedSkills.slice(0, 8).map((skill) => (
                                        <span
                                            key={skill}
                                            className="border-2 border-black bg-[#00E5FF] px-2 py-0.5 text-[10px] font-black uppercase text-black"
                                        >
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {activeATS.missingSkills.length > 0 && (
                            <div>
                                <p className="text-[10px] font-black uppercase text-black mb-1.5">
                                    MISSING ({activeATS.missingSkills.length})
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                    {activeATS.missingSkills.slice(0, 8).map((skill) => (
                                        <span
                                            key={skill}
                                            className="border-2 border-black bg-[#FF3366] px-2 py-0.5 text-[10px] font-black uppercase text-white"
                                        >
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {activeATS.issues.length > 0 && (
                            <div className="border-t-2 border-black pt-2">
                                <p className="text-[10px] font-black uppercase text-black mb-1">
                                    TOP LINTER NOTES
                                </p>
                                <ul className="space-y-1 text-[11px] font-bold text-black/80">
                                    {activeATS.issues.slice(0, 3).map((issue, idx) => (
                                        <li key={idx}>• {issue}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}

                <div className="flex-1 flex flex-col">
                    <h3 className="text-xl font-black text-black uppercase tracking-tight mb-3 flex items-center gap-2">
                        <Briefcase className="stroke-[3]" size={20} /> JOB DESCRIPTION
                    </h3>
                    <div className="flex-1 overflow-y-auto max-h-[420px] border-4 border-black bg-[#FFFBED] p-5 text-xs font-bold text-black uppercase shadow-inner whitespace-pre-wrap leading-relaxed">
                        {job.description}
                    </div>
                </div>
            </div>

            {/* RIGHT: CHAMELEON EDITOR */}
            <div className="md:w-2/3 flex flex-col bg-[#FFFBED] relative">
                {/* Action Bar */}
                <div className="border-b-8 border-black bg-[#EAFF00] flex flex-col lg:flex-row items-center justify-between p-6 z-10 gap-4 shadow-sm">
                    <div className="flex items-center gap-4 bg-white border-4 border-black px-4 py-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                        <div
                            className={`w-4 h-4 border-2 border-black ${
                                isLoading
                                    ? 'bg-[#FF3366] animate-pulse'
                                    : object
                                      ? 'bg-[#00E5FF]'
                                      : 'bg-black'
                            }`}
                        />
                        <span className="text-base font-black text-black uppercase tracking-widest">
                            {isLoading
                                ? 'AI TAILORING...'
                                : object
                                  ? 'TAILORED RESUME READY'
                                  : 'RESUME CHAMELEON™'}
                        </span>
                    </div>

                    <div className="flex flex-wrap gap-3 justify-center">
                        {!object && !isLoading && (
                            <button
                                onClick={handleTailor}
                                className="flex items-center gap-2 border-4 border-black bg-[#FF3366] text-white px-6 py-3 text-base font-black uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all"
                            >
                                <Wand2 size={20} className="stroke-[3]" />
                                AUTO-TAILOR
                            </button>
                        )}
                        {isPdfReady && object && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => void handleSaveToTracker()}
                                    disabled={savedTracker}
                                    className={`flex items-center gap-2 border-4 border-black px-5 py-3 text-base font-black uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all ${
                                        savedTracker
                                            ? 'bg-[#00E5FF] text-black cursor-default'
                                            : 'bg-white text-black hover:bg-[#00E5FF] hover:shadow-none hover:translate-x-1 hover:translate-y-1'
                                    }`}
                                >
                                    {savedTracker ? (
                                        <>
                                            <Check size={20} className="stroke-[3]" /> SAVED!
                                        </>
                                    ) : (
                                        <>
                                            <BookmarkPlus size={20} className="stroke-[3]" /> SAVE TO
                                            TRACKER
                                        </>
                                    )}
                                </button>
                                <PDFDownloadLink
                                    document={<TailoredPDF data={object} fullName={profileName} />}
                                    fileName="Tailored_Resume.pdf"
                                >
                                    {({ loading }) => (
                                        <button className="flex items-center gap-2 border-4 border-black bg-black text-white px-6 py-3 text-base font-black uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-white hover:text-black hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all">
                                            <Download size={20} className="stroke-[3]" />
                                            {loading ? 'PREPARING...' : 'DOWNLOAD PDF'}
                                        </button>
                                    )}
                                </PDFDownloadLink>
                            </>
                        )}
                    </div>
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto p-4 md:p-12 relative bg-gray-100">
                    {/* Default State */}
                    {!hasStarted && !isLoading && !object && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-[#FFFBED]">
                            {errorMsg ? (
                                <div className="border-8 border-black bg-white p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] flex flex-col items-center">
                                    <div className="bg-[#FF3366] border-4 border-black p-4 mb-4 text-white">
                                        <AlertTriangle size={48} className="stroke-[3]" />
                                    </div>
                                    <p className="text-3xl font-black text-black uppercase">
                                        GENERATION FAILED
                                    </p>
                                    <p className="text-lg font-bold text-black/70 mt-2 uppercase">
                                        {errorMsg}
                                    </p>
                                    <button
                                        onClick={() => setErrorMsg(null)}
                                        className="mt-8 border-4 border-black bg-[#EAFF00] px-6 py-2 text-xl font-black text-black uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
                                    >
                                        DISMISS
                                    </button>
                                </div>
                            ) : (
                                <div className="border-8 border-black bg-white p-12 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] flex flex-col items-center hover:-translate-y-2 hover:shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] transition-all">
                                    <div className="bg-[#00E5FF] border-4 border-black p-4 mb-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                                        <UserCircle size={48} className="stroke-[3] text-black" />
                                    </div>
                                    <p className="text-4xl font-black text-black uppercase tracking-tight">
                                        READY TO TAILOR
                                    </p>
                                    <p className="text-lg font-bold text-black/70 mt-2 uppercase">
                                        CLICK &ldquo;AUTO-TAILOR&rdquo; TO REWRITE YOUR RESUME FOR
                                        THIS ROLE.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Loading State */}
                    {isLoading && !object && (
                        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#FFFBED] p-8">
                            <div className="border-8 border-black bg-white p-12 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] flex flex-col items-center">
                                <div className="bg-[#EAFF00] border-4 border-black p-6 mb-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                                    <Wand2 size={64} className="stroke-[3] text-black animate-spin" />
                                </div>
                                <h3 className="text-4xl font-black text-black uppercase tracking-tight">
                                    TAILORING RESUME...
                                </h3>
                                <p className="text-lg font-bold text-black/70 mt-2 uppercase bg-[#00E5FF] px-4 py-1 border-2 border-black animate-pulse">
                                    ANALYZING JOB DESCRIPTION &amp; MATCHING SKILLS
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Result (Professional Rendering) */}
                    {object && (
                        <div className="max-w-3xl mx-auto space-y-8">
                            <div className="bg-white border border-gray-300 shadow-md min-h-[700px] p-10 md:p-14 font-sans text-gray-900">
                                <div className="border-b-2 border-gray-900 pb-4 mb-8">
                                    <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                                        {profileName}
                                    </h1>
                                </div>

                                <div className="space-y-8">
                                    <div>
                                        <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-2 border-b border-gray-200 pb-1">
                                            Professional Profile
                                        </h2>
                                        <p className="text-sm text-gray-700 leading-relaxed">
                                            {object.professional_summary}
                                        </p>
                                    </div>

                                    <div>
                                        <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-2 border-b border-gray-200 pb-1">
                                            Core Competencies
                                        </h2>
                                        <div className="flex flex-wrap gap-x-2 gap-y-1">
                                            {object.skills_to_highlight?.map((skill, i) => (
                                                <span key={i} className="text-sm text-gray-700">
                                                    {skill}
                                                    {i < (object.skills_to_highlight?.length ?? 0) - 1
                                                        ? ','
                                                        : ''}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 border-b border-gray-200 pb-1">
                                            Professional Experience
                                        </h2>
                                        <div className="space-y-6">
                                            {object.experience_bullets?.map((exp, i) =>
                                                exp ? (
                                                    <div key={i}>
                                                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline mb-2">
                                                            <h3 className="text-base font-bold text-gray-900">
                                                                {exp.role}
                                                            </h3>
                                                            <span className="text-sm font-medium text-gray-600">
                                                                {exp.company}
                                                            </span>
                                                        </div>
                                                        <ul className="list-disc ml-5 space-y-1.5 text-sm text-gray-700">
                                                            {exp.bullets?.map((b, j) => (
                                                                <li
                                                                    key={j}
                                                                    className="pl-1 leading-relaxed"
                                                                >
                                                                    {b}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                ) : null
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {object.cover_letter_snippet && (
                                <div className="border-8 border-black bg-white shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-8 border-black bg-[#00E5FF] p-5">
                                        <div className="flex items-center gap-3">
                                            <div className="border-4 border-black bg-white p-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                                                <Mail size={20} strokeWidth={3} />
                                            </div>
                                            <h3 className="text-xl font-black uppercase text-black">
                                                INTRO EMAIL SNIPPET
                                            </h3>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => void handleCopySnippet()}
                                            className="flex items-center justify-center gap-2 border-4 border-black bg-[#EAFF00] px-4 py-2 text-sm font-black uppercase text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
                                        >
                                            {copiedSnippet ? (
                                                <>
                                                    <Check size={16} strokeWidth={3} /> COPIED
                                                </>
                                            ) : (
                                                <>
                                                    <Copy size={16} strokeWidth={3} /> COPY INTRO
                                                    EMAIL
                                                </>
                                            )}
                                        </button>
                                    </div>
                                    <div className="p-6 text-sm md:text-base font-bold text-black leading-relaxed whitespace-pre-wrap">
                                        {object.cover_letter_snippet}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
