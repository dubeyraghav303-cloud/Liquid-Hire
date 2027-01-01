'use client';

import { Suspense, use, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { experimental_useObject as useObject } from '@ai-sdk/react';
import { AnimatePresence, motion } from 'framer-motion';
import { z } from 'zod';
import {
  AlertTriangle,
  ArrowLeft,
  BookmarkPlus,
  Check,
  Copy,
  Download,
  Gauge,
  Mail,
  RotateCcw,
  UserCircle,
  Wand2,
} from 'lucide-react';
import { createSupabaseBrowserClient } from '@/utils/supabase/client';
import { analyzeResumeATS } from '@/lib/atsEngine';
import { toSafeHttpUrl } from '@/lib/url';
import BauhausLoader from '@/components/motion/BauhausLoader';
import AnimatedNumber from '@/components/motion/AnimatedNumber';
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

function TailorWorkspace({ id }: { id: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [job, setJob] = useState<JobContext | null>(null);
  const [notFoundJob, setNotFoundJob] = useState(false);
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
      if (!user) {
        router.replace(`/login?next=${encodeURIComponent(`/jobs/${id}/tailor`)}`);
        return;
      }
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
            title: searchParams.get('title') || 'External Role',
            company: searchParams.get('company') || 'Unknown Company',
            description: searchParams.get('description') || '',
          };
        }
        if (!resolvedJob) {
          setNotFoundJob(true);
          return;
        }
        setJob(resolvedJob);
        return;
      }

      const { data: jobData } = await supabase.from('jobs').select('*').eq('id', id).single();
      if (jobData) {
        setJob(jobData as JobContext);
      } else {
        setNotFoundJob(true);
      }
    }
    void init();
  }, [id, router, searchParams, supabase]);

  const { object, submit, isLoading } = useObject({
    api: '/api/tailor',
    schema: tailorSchema,
    onError: (err) => {
      console.error('Tailor Error:', err);
      setErrorMsg(`Tailor failed: ${err.message || 'Unknown error'}`);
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
      .map(
        (exp) =>
          `${exp?.role ?? ''} ${exp?.company ?? ''}\n${(exp?.bullets ?? [])
            .filter(Boolean)
            .map((b) => `- ${b}`)
            .join('\n')}`
      )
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
        job_url: toSafeHttpUrl(job.url),
        ats_score: tailoredATS?.atsScore ?? baselineATS?.atsScore ?? null,
        status: 'tailored',
        tailored_resume_text: JSON.stringify(object),
      };
      const { error } = await supabase.from('applications').insert(payload);
      if (error) {
        console.error('Save to tracker failed:', error);
        setErrorMsg(`Tracker save failed: ${error.message}`);
        return;
      }
      setSavedTracker(true);
    } catch (err) {
      console.error('Save to tracker error:', err);
    }
  };

  const isPdfReady = !isLoading && Boolean(object?.professional_summary);

  if (notFoundJob) {
    return (
      <div className="max-w-xl mx-auto rounded-[32px] bg-white p-12 text-center shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5 space-y-5">
        <p className="font-hand text-2xl text-black/65">Job context missing</p>
        <h1 className="text-2xl font-semibold tracking-tight text-black">
          Select a role from Job Search to tailor your resume
        </h1>
        <p className="text-sm text-black/60">
          External job details are only kept for your active tab. Return to Jobs and pick a listing.
        </p>
        <Link
          href="/jobs"
          className="inline-flex items-center gap-2 rounded-full bg-black px-6 py-3 text-xs font-semibold text-white hover:bg-[#1e1e1e] transition-colors"
        >
          <ArrowLeft size={14} /> Back to jobs
        </Link>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="flex h-[420px] w-full items-center justify-center rounded-[32px] bg-white shadow-[0_4px_45px_rgba(0,0,0,0.05)]">
        <BauhausLoader label="Loading job details..." />
      </div>
    );
  }

  const activeATS = tailoredATS || baselineATS;

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/jobs"
          className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-black hover:text-white transition-colors"
        >
          <ArrowLeft size={14} /> Back to jobs
        </Link>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6 items-start">
      {/* LEFT: Job Context & Live ATS Diagnostics */}
      <div className="rounded-[28px] bg-white p-7 shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5 space-y-6">
        <div>
          <span className="inline-block rounded-full bg-[#bce6fa] px-3 py-1 text-[10px] font-mono uppercase text-black mb-3">
            Target role
          </span>
          <h1 className="text-2xl font-semibold tracking-[-0.025em] text-black leading-tight">
            {job.title}
          </h1>
          <p className="text-sm font-medium text-black/60 mt-1">{job.company}</p>
        </div>

        {activeATS && (
          <div className="rounded-[20px] bg-[#f7f7f5] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase text-black/60">
                <Gauge size={13} /> Live ATS diagnostics
              </span>
              {atsDelta !== null && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-mono font-semibold ${
                    atsDelta >= 0 ? 'bg-[#c4f041] text-black' : 'bg-[#fa8e66] text-black'
                  }`}
                >
                  {atsDelta >= 0 ? `+${atsDelta}` : atsDelta} pts
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-[14px] bg-white p-3 border border-black/5">
                <p className="text-[10px] font-mono uppercase text-black/50">
                  {tailoredATS ? 'Tailored' : 'Baseline'}
                </p>
                <p className="text-2xl font-semibold text-black">
                  <AnimatedNumber value={activeATS.atsScore} suffix="/100" />
                </p>
              </div>
              <div className="rounded-[14px] bg-white p-3 border border-black/5">
                <p className="text-[10px] font-mono uppercase text-black/50">Coverage</p>
                <p className="text-2xl font-semibold text-black">
                  {activeATS.keywordCoveragePct !== null ? (
                    <AnimatedNumber value={activeATS.keywordCoveragePct} suffix="%" />
                  ) : (
                    'N/A'
                  )}
                </p>
              </div>
            </div>

            {activeATS.matchedSkills.length > 0 && (
              <div>
                <p className="text-[10px] font-mono uppercase text-black/50 mb-1.5">
                  Matched ({activeATS.matchedSkills.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeATS.matchedSkills.slice(0, 8).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-[#bce6fa] px-2.5 py-0.5 text-[10px] font-medium text-black"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {activeATS.missingSkills.length > 0 && (
              <div>
                <p className="text-[10px] font-mono uppercase text-black/50 mb-1.5">
                  Missing ({activeATS.missingSkills.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeATS.missingSkills.slice(0, 8).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-[#fa8e66] px-2.5 py-0.5 text-[10px] font-medium text-black"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {activeATS.issues.length > 0 && (
              <ul className="space-y-1.5 pt-2 border-t border-black/10 text-[11px] text-black/70">
                {activeATS.issues.slice(0, 3).map((issue, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="loopsii-bullet mt-1.5" />
                    <span>{issue}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div>
          <p className="text-xs font-mono uppercase text-black/50 mb-2">Job description</p>
          <div className="max-h-[340px] overflow-y-auto rounded-[18px] bg-[#f7f7f5] p-4 text-xs text-black/75 whitespace-pre-wrap leading-relaxed">
            {job.description}
          </div>
        </div>
      </div>

      {/* RIGHT: Editor & Preview */}
      <div className="rounded-[28px] bg-white shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5 overflow-hidden flex flex-col min-h-[680px]">
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-black/10">
          <div className="flex items-center gap-2.5">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                isLoading ? 'bg-[#fa8e66] animate-pulse' : object ? 'bg-[#c4f041] ring-1 ring-black/20' : 'bg-black/25'
              }`}
            />
            <span className="text-sm font-semibold text-black">
              {isLoading ? 'Tailoring resume...' : object ? 'Tailored resume ready' : 'Resume Chameleon'}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {!object && !isLoading && (
              <button
                type="button"
                onClick={handleTailor}
                className="inline-flex items-center gap-2 rounded-full bg-black px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1e1e1e] transition-colors cursor-pointer"
              >
                <Wand2 size={14} /> Auto-tailor
              </button>
            )}
            {isPdfReady && object && (
              <>
                <button
                  type="button"
                  onClick={handleTailor}
                  className="inline-flex items-center gap-1.5 rounded-full border border-black/20 bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
                >
                  <RotateCcw size={13} /> Regenerate
                </button>
                <button
                  type="button"
                  onClick={() => void handleSaveToTracker()}
                  disabled={savedTracker}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors active:scale-[0.97] overflow-hidden ${
                    savedTracker
                      ? 'border-transparent bg-[#bce6fa] text-black cursor-default'
                      : 'border-black/20 bg-white text-black hover:bg-black hover:text-white cursor-pointer'
                  }`}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {savedTracker ? (
                      <motion.span
                        key="saved"
                        initial={{ opacity: 0, y: 5, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -5, scale: 0.9 }}
                        transition={{ duration: 0.16 }}
                        className="inline-flex items-center gap-1.5"
                      >
                        <Check size={13} /> Saved
                      </motion.span>
                    ) : (
                      <motion.span
                        key="save"
                        initial={{ opacity: 0, y: 5, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -5, scale: 0.9 }}
                        transition={{ duration: 0.16 }}
                        className="inline-flex items-center gap-1.5"
                      >
                        <BookmarkPlus size={13} /> Save to tracker
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
                <PDFDownloadLink
                  document={<TailoredPDF data={object} fullName={profileName} />}
                  fileName="Tailored_Resume.pdf"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#c4f041] px-5 py-2 text-xs font-semibold text-black hover:bg-black hover:text-white transition-colors"
                >
                  {({ loading }) => (
                    <>
                      <Download size={13} /> {loading ? 'Preparing...' : 'Download PDF'}
                    </>
                  )}
                </PDFDownloadLink>
              </>
            )}
          </div>
        </div>

        <div className="flex-1 p-6 md:p-10 bg-[#f7f7f5]">
          {!hasStarted && !isLoading && !object && (
            <div className="flex h-full min-h-[480px] items-center justify-center">
              {errorMsg ? (
                <div className="max-w-md rounded-[28px] bg-white p-8 text-center shadow-[0_4px_30px_rgba(0,0,0,0.05)] space-y-4">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#fa8e66]">
                    <AlertTriangle size={22} />
                  </div>
                  <p className="text-lg font-semibold text-black">Generation failed</p>
                  <p className="text-xs text-black/65">{errorMsg}</p>
                  <button
                    type="button"
                    onClick={() => setErrorMsg(null)}
                    className="rounded-full bg-black px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              ) : (
                <div className="max-w-md rounded-[28px] bg-white p-10 text-center shadow-[0_4px_30px_rgba(0,0,0,0.04)] space-y-4">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#e2f298]">
                    <UserCircle size={28} strokeWidth={1.8} />
                  </div>
                  <p className="text-xl font-semibold text-black">Ready to tailor</p>
                  <p className="text-sm text-black/60">
                    Click &ldquo;Auto-tailor&rdquo; to align your summary, skills, and bullets with this job description.
                  </p>
                </div>
              )}
            </div>
          )}

          {isLoading && !object && (
            <div className="flex h-full min-h-[480px] flex-col items-center justify-center gap-5">
              <div className="flex h-20 w-36 items-center justify-center rounded-full bg-white shadow-[0_4px_24px_rgba(0,0,0,0.05)] border border-black/5">
                <BauhausLoader />
              </div>
              <p className="text-lg font-semibold text-black">Tailoring your resume...</p>
              <p className="text-xs text-black/55">Matching skills and rewriting experience bullets</p>
            </div>
          )}

          {object && (
            <div className="max-w-3xl mx-auto space-y-6">
              <div className="rounded-[24px] bg-white border border-black/8 shadow-[0_4px_30px_rgba(0,0,0,0.04)] p-8 md:p-12 text-black space-y-7">
                <div className="border-b border-black/15 pb-4">
                  <h2 className="text-2xl font-semibold tracking-tight">{profileName}</h2>
                </div>

                <div>
                  <h3 className="text-[11px] font-mono uppercase tracking-[0.08em] text-black/50 mb-2">
                    Professional profile
                  </h3>
                  <p className="text-sm text-black/80 leading-relaxed">
                    {object.professional_summary}
                  </p>
                </div>

                <div>
                  <h3 className="text-[11px] font-mono uppercase tracking-[0.08em] text-black/50 mb-2">
                    Core competencies
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {object.skills_to_highlight?.map((skill, i) => (
                      <span
                        key={i}
                        className="rounded-full bg-[#f0f0f0] px-3 py-1 text-xs font-medium text-black"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-[11px] font-mono uppercase tracking-[0.08em] text-black/50 mb-4">
                    Professional experience
                  </h3>
                  <div className="space-y-6">
                    {object.experience_bullets?.map((exp, i) =>
                      exp ? (
                        <div key={i}>
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline mb-2">
                            <h4 className="text-base font-semibold text-black">{exp.role}</h4>
                            <span className="text-xs font-mono text-black/55">{exp.company}</span>
                          </div>
                          <ul className="space-y-1.5 text-sm text-black/80">
                            {exp.bullets?.map((b, j) => (
                              <li key={j} className="flex items-start gap-2.5 leading-relaxed">
                                <span className="loopsii-bullet mt-2" />
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null
                    )}
                  </div>
                </div>
              </div>

              {object.cover_letter_snippet && (
                <div className="rounded-[24px] bg-white p-7 shadow-[0_4px_30px_rgba(0,0,0,0.04)] border border-black/5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#bce6fa]">
                        <Mail size={16} />
                      </span>
                      <h3 className="text-base font-semibold text-black">Intro email snippet</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleCopySnippet()}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#c4f041] px-4 py-1.5 text-xs font-semibold text-black hover:bg-black hover:text-white active:scale-[0.97] transition-all cursor-pointer overflow-hidden"
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {copiedSnippet ? (
                          <motion.span
                            key="copied"
                            initial={{ opacity: 0, y: 5, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -5, scale: 0.9 }}
                            transition={{ duration: 0.16 }}
                            className="inline-flex items-center gap-1.5"
                          >
                            <Check size={13} /> Copied
                          </motion.span>
                        ) : (
                          <motion.span
                            key="copy"
                            initial={{ opacity: 0, y: 5, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -5, scale: 0.9 }}
                            transition={{ duration: 0.16 }}
                            className="inline-flex items-center gap-1.5"
                          >
                            <Copy size={13} /> Copy email
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>
                  </div>
                  <p className="text-sm text-black/75 leading-relaxed whitespace-pre-wrap">
                    {object.cover_letter_snippet}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}

export default function TailorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <Suspense
      fallback={
        <div className="flex h-[420px] w-full items-center justify-center rounded-[32px] bg-white shadow-[0_4px_45px_rgba(0,0,0,0.05)]">
          <BauhausLoader label="Loading job details..." />
        </div>
      }
    >
      <TailorWorkspace id={id} />
    </Suspense>
  );
}
