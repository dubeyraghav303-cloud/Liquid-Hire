"use client";

import { Suspense, use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import Webcam from "react-webcam";
import {
  AlertTriangle,
  ChevronDown,
  Headphones,
  MessageSquare,
  Mic,
  MicOff,
  PhoneOff,
  RotateCcw,
  Send,
  ShieldAlert,
  Square,
  Video,
  VideoOff,
  Volume2,
} from "lucide-react";
import { useProctoring } from "@/hooks/useProctoring";
import { createSupabaseBrowserClient } from "@/utils/supabase/client";
import { computeSpeechMetrics } from "@/lib/speechAnalytics";

type HistoryItem = { role: "user" | "model"; content: string };

type SpeechRecognitionEventLike = {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
};

type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function InterviewRoom({ interviewId }: { interviewId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefillRole = searchParams.get("role") || "";

  const webcamRef = useRef<Webcam | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const lastVolUpdateRef = useRef<number>(0);
  const hasTimedOutRef = useRef(false);
  const answerStartTimeRef = useRef<number>(Date.now());
  const answerLogsRef = useRef<Array<{ text: string; durationSec: number }>>([]);

  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);

  const [resumeText, setResumeText] = useState("");
  const [jobRole, setJobRole] = useState("");
  const [currentQuestion, setCurrentQuestion] = useState("Preparing your first question...");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [userId, setUserId] = useState<string | null>(null);

  const [stageIndex, setStageIndex] = useState(0);
  const [totalStages, setTotalStages] = useState(5);
  const [stageLabel, setStageLabel] = useState("INTRO & BACKGROUND");
  const [rubricHint, setRubricHint] = useState(
    "Focus on a crisp 60s pitch, relevant experience, and motivation."
  );
  const [interviewMode, setInterviewMode] = useState<
    "ai_pro" | "ai_trial" | "deterministic_free" | null
  >(null);
  const [upgradeRequired, setUpgradeRequired] = useState(false);

  const [micOn, setMicOn] = useState(true);
  const [videoOn, setVideoOn] = useState(true);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isEnding, setIsEnding] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [manualRole, setManualRole] = useState(prefillRole);
  const [userTranscript, setUserTranscript] = useState("");
  const [typedAnswer, setTypedAnswer] = useState("");
  const [showTypeBox, setShowTypeBox] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [interviewComplete, setInterviewComplete] = useState(false);
  const [lastFailedTurn, setLastFailedTurn] = useState<{
    priorHistory: HistoryItem[];
    answer: string;
  } | null>(null);
  const [showTranscriptLog, setShowTranscriptLog] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [silenceCountdown, setSilenceCountdown] = useState<number | null>(null);
  const [currentVolume, setCurrentVolume] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15 * 60);
  const [videoEl, setVideoEl] = useState<HTMLVideoElement | null>(null);
  const [proctorWarnings, setProctorWarnings] = useState(0);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [liveMetrics, setLiveMetrics] = useState(() =>
    computeSpeechMetrics([], 0, 0, "INTRO & BACKGROUND")
  );

  const micOnRef = useRef(micOn);
  const isAiSpeakingRef = useRef(isAiSpeaking);
  const isListeningRef = useRef(isListening);
  const jobRoleRef = useRef(jobRole);
  const historyRef = useRef(history);
  const resumeTextRef = useRef(resumeText);
  const userTranscriptRef = useRef(userTranscript);
  const isSubmittingRef = useRef(false);
  const lastProctorMsgRef = useRef("");
  const proctorWarningsRef = useRef(0);
  const tabSwitchesRef = useRef(0);
  const stageLabelRef = useRef(stageLabel);

  useEffect(() => {
    micOnRef.current = micOn;
  }, [micOn]);
  useEffect(() => {
    isAiSpeakingRef.current = isAiSpeaking;
  }, [isAiSpeaking]);
  useEffect(() => {
    isListeningRef.current = isListening;
  }, [isListening]);
  useEffect(() => {
    jobRoleRef.current = jobRole;
  }, [jobRole]);
  useEffect(() => {
    historyRef.current = history;
  }, [history]);
  useEffect(() => {
    resumeTextRef.current = resumeText;
  }, [resumeText]);
  useEffect(() => {
    userTranscriptRef.current = userTranscript;
  }, [userTranscript]);
  useEffect(() => {
    if (showRoleModal || !jobRole || isEnding) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [showRoleModal, jobRole, isEnding]);
  useEffect(() => {
    proctorWarningsRef.current = proctorWarnings;
    setLiveMetrics(
      computeSpeechMetrics(
        answerLogsRef.current,
        proctorWarnings,
        tabSwitchesRef.current,
        stageLabelRef.current
      )
    );
  }, [proctorWarnings]);
  useEffect(() => {
    tabSwitchesRef.current = tabSwitches;
    setLiveMetrics(
      computeSpeechMetrics(
        answerLogsRef.current,
        proctorWarningsRef.current,
        tabSwitches,
        stageLabelRef.current
      )
    );
  }, [tabSwitches]);
  useEffect(() => {
    stageLabelRef.current = stageLabel;
  }, [stageLabel]);

  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const proctorState = useProctoring({ videoElement: videoEl });

  useEffect(() => {
    if (proctorState.isCheating && proctorState.warningMessage !== lastProctorMsgRef.current) {
      lastProctorMsgRef.current = proctorState.warningMessage;
      setProctorWarnings((count) => count + 1);
    } else if (!proctorState.isCheating) {
      lastProctorMsgRef.current = "";
    }
  }, [proctorState.isCheating, proctorState.warningMessage]);

  useEffect(() => {
    if (showRoleModal || !jobRole || isEnding) return;
    const handleVisibility = () => {
      if (document.hidden) {
        setTabSwitches((count) => count + 1);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [showRoleModal, jobRole, isEnding]);

  const analyzeVolume = useCallback(function tick() {
    if (!analyserRef.current || !dataArrayRef.current) return;
    analyserRef.current.getByteFrequencyData(dataArrayRef.current);

    let sum = 0;
    for (let i = 0; i < dataArrayRef.current.length; i++) {
      sum += dataArrayRef.current[i];
    }
    const average = sum / dataArrayRef.current.length;
    const now = performance.now();
    if (now - lastVolUpdateRef.current >= 100) {
      lastVolUpdateRef.current = now;
      setCurrentVolume(average);
    }

    rafIdRef.current = requestAnimationFrame(tick);
  }, []);

  const initAudioAnalysis = useCallback(
    (stream: MediaStream) => {
      try {
        if (audioContextRef.current && audioContextRef.current.state !== "closed") {
          return;
        }
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        const source = ctx.createMediaStreamSource(stream);
        source.connect(analyser);

        audioContextRef.current = ctx;
        analyserRef.current = analyser;
        sourceRef.current = source;
        dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);

        if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = requestAnimationFrame(analyzeVolume);
      } catch (err) {
        console.error("Failed to initialize audio analysis:", err);
      }
    },
    [analyzeVolume]
  );

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setIsListening(false);
    isListeningRef.current = false;
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    setSilenceCountdown(null);
  }, []);

  const startListening = useCallback(() => {
    if (!recognitionRef.current || isListeningRef.current) return;
    try {
      answerStartTimeRef.current = Date.now();
      recognitionRef.current.start();
      setIsListening(true);
      isListeningRef.current = true;
      const stream = webcamRef.current?.video?.srcObject as MediaStream | null;
      if (stream) initAudioAnalysis(stream);
    } catch {
      // ignore
    }
  }, [initAudioAnalysis]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const win = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionLike;
        webkitSpeechRecognition?: new () => SpeechRecognitionLike;
      };
      const SpeechRecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

      if (!SpeechRecognitionCtor) {
        setSpeechSupported(false);
      } else {
        const recognition = new SpeechRecognitionCtor();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "en-US";

        recognition.onresult = (event) => {
          let fullTranscript = "";
          for (let i = 0; i < event.results.length; ++i) {
            fullTranscript += event.results[i][0].transcript;
          }
          if (fullTranscript.trim()) {
            setUserTranscript(fullTranscript);
          }
        };

        recognition.onend = () => {
          setIsListening(false);
          isListeningRef.current = false;
          if (micOnRef.current && !isAiSpeakingRef.current && jobRoleRef.current) {
            try {
              recognition.start();
              setIsListening(true);
              isListeningRef.current = true;
            } catch {
              // ignore
            }
          }
        };

        recognitionRef.current = recognition;
      }
    }

    return () => {
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = null;
      }
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      if (recognitionRef.current) {
        recognitionRef.current.onend = null;
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
      }
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      if (audioContextRef.current && audioContextRef.current.state !== "closed") {
        audioContextRef.current.close().catch(() => undefined);
      }
      audioContextRef.current = null;
      analyserRef.current = null;
      sourceRef.current = null;
      dataArrayRef.current = null;
    };
  }, []);

  const speak = useCallback(
    (text: string) => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.onstart = () => {
          setIsAiSpeaking(true);
          isAiSpeakingRef.current = true;
          stopListening();
        };
        utterance.onend = () => {
          setIsAiSpeaking(false);
          isAiSpeakingRef.current = false;
          answerStartTimeRef.current = Date.now();
        };
        utterance.onerror = () => {
          setIsAiSpeaking(false);
          isAiSpeakingRef.current = false;
          answerStartTimeRef.current = Date.now();
        };
        window.speechSynthesis.speak(utterance);
      } else {
        setIsAiSpeaking(false);
        answerStartTimeRef.current = Date.now();
      }
    },
    [stopListening]
  );

  const startInterview = useCallback(
    async (
      resume: string,
      role: string,
      priorHistory: HistoryItem[],
      currentAnswer: string
    ) => {
      setIsAiSpeaking(true);
      isAiSpeakingRef.current = true;
      setLastFailedTurn(null);
      try {
        const res = await fetch("/api/interview/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            resume_text: resume || "Resume not provided.",
            job_role: role,
            history: priorHistory,
            current_answer: currentAnswer,
          }),
        });
        if (!res.ok) throw new Error(`Interview API error (${res.status})`);
        const payload = await res.json();
        if (typeof payload?.stage_index === "number") setStageIndex(payload.stage_index);
        if (typeof payload?.total_stages === "number") setTotalStages(payload.total_stages);
        if (payload?.stage_label) setStageLabel(payload.stage_label);
        if (payload?.rubric_hint) setRubricHint(payload.rubric_hint);
        if (typeof payload?.interview_complete === "boolean") {
          setInterviewComplete(payload.interview_complete);
        }
        if (
          payload?.interview_mode === "ai_pro" ||
          payload?.interview_mode === "ai_trial" ||
          payload?.interview_mode === "deterministic_free"
        ) {
          setInterviewMode(payload.interview_mode);
        }
        if (typeof payload?.upgrade_required === "boolean") {
          setUpgradeRequired(payload.upgrade_required);
        }

        if (payload?.next_question) {
          setCurrentQuestion(payload.next_question);
          setHistory((prev) => [...prev, { role: "model", content: payload.next_question }]);
          speak(payload.next_question);
        } else {
          setIsAiSpeaking(false);
          isAiSpeakingRef.current = false;
        }
      } catch (err) {
        console.error("Failed to call interview API:", err);
        setLastFailedTurn({ priorHistory, answer: currentAnswer });
        setCurrentQuestion("Could not fetch the next question due to a network hiccup.");
        setIsAiSpeaking(false);
        isAiSpeakingRef.current = false;
      }
    },
    [speak]
  );

  const handleUserAnswer = useCallback(
    async (answer: string) => {
      const cleaned = answer.trim();
      if (!cleaned || isSubmittingRef.current) return;
      isSubmittingRef.current = true;
      stopListening();

      try {
        const durationSec = Math.max(1, Math.round((Date.now() - answerStartTimeRef.current) / 1000));
        answerLogsRef.current = [...answerLogsRef.current, { text: cleaned, durationSec }];
        setLiveMetrics(
          computeSpeechMetrics(
            answerLogsRef.current,
            proctorWarningsRef.current,
            tabSwitchesRef.current,
            stageLabelRef.current
          )
        );

        setUserTranscript("");
        userTranscriptRef.current = "";
        setTypedAnswer("");
        setSilenceCountdown(null);

        const priorHistory = historyRef.current;
        setHistory((prev) => [...prev, { role: "user", content: cleaned }]);

        setCurrentQuestion("Thinking...");
        await startInterview(resumeTextRef.current, jobRoleRef.current, priorHistory, cleaned);
      } finally {
        isSubmittingRef.current = false;
      }
    },
    [startInterview, stopListening]
  );

  const resetSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    setSilenceCountdown(4);

    silenceTimerRef.current = setTimeout(() => {
      const latest = userTranscriptRef.current;
      if (latest.trim()) {
        void handleUserAnswer(latest);
      }
    }, 3500);
  }, [handleUserAnswer]);

  useEffect(() => {
    if (isListening && userTranscript.trim()) {
      resetSilenceTimer();
    }
  }, [isListening, userTranscript, resetSilenceTimer]);

  useEffect(() => {
    if (isAiSpeaking || !micOn || !jobRole) {
      stopListening();
    } else {
      startListening();
    }
  }, [isAiSpeaking, micOn, jobRole, startListening, stopListening]);

  useEffect(() => {
    if (silenceCountdown === null || silenceCountdown <= 0) return;
    const t = setTimeout(() => setSilenceCountdown((c) => (c !== null ? c - 1 : null)), 1000);
    return () => clearTimeout(t);
  }, [silenceCountdown]);

  const toggleMic = () => {
    const nextMicState = !micOn;
    if (!nextMicState && userTranscript.trim()) {
      void handleUserAnswer(userTranscript);
    }
    setMicOn(nextMicState);
  };

  useEffect(() => {
    const stream = webcamRef.current?.video?.srcObject as MediaStream | null;
    if (stream) {
      stream.getAudioTracks().forEach((t) => (t.enabled = micOn));
      stream.getVideoTracks().forEach((t) => (t.enabled = videoOn));
      if (micOn) initAudioAnalysis(stream);
    }
  }, [micOn, videoOn, videoEl, initAudioAnalysis]);

  useEffect(() => {
    const init = async () => {
      const { data: userData } = await supabase.auth.getUser();
      const uid = userData.user?.id;
      if (!uid) {
        router.replace(`/login?next=${encodeURIComponent(`/interview/${interviewId}`)}`);
        return;
      }
      setUserId(uid);

      const { data: profile } = await supabase
        .from("profiles")
        .select("resume_text, target_role")
        .eq("id", uid)
        .maybeSingle();

      setResumeText(profile?.resume_text ?? "");
      if (!prefillRole && profile?.target_role) {
        setManualRole(String(profile.target_role));
      }
      setShowRoleModal(true);
    };
    void init();
  }, [supabase, router, interviewId, prefillRole]);

  const requestMicrophone = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
        video: true,
      });
      stream.getTracks().forEach((t) => t.stop());
      setMicOn(true);
      setVideoOn(true);
    } catch (err) {
      console.error("Mic/Cam permission denied", err);
      setMicOn(false);
      setVideoOn(false);
    }
  };

  const handleRoleSubmit = async () => {
    const role = manualRole.trim() || "Software Engineer";
    setJobRole(role);
    jobRoleRef.current = role;
    answerStartTimeRef.current = Date.now();
    setShowRoleModal(false);
    await requestMicrophone();
    await startInterview(resumeText, role, [], "START_INTERVIEW");
  };

  const saveTranscript = useCallback(async (): Promise<boolean> => {
    if (!userId) return false;

    const finalHistory = historyRef.current;
    const hasUserAnswer = finalHistory.some((m) => m.role === "user");
    if (!hasUserAnswer) return false;

    const finalMetrics = computeSpeechMetrics(
      answerLogsRef.current,
      proctorWarningsRef.current,
      tabSwitchesRef.current,
      stageLabelRef.current
    );

    let score = 0;
    let summary = "No summary generated.";
    let jsonReport: unknown[] = [];

    try {
      const res = await fetch("/api/interview/end", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          interview_id: UUID_REGEX.test(interviewId) ? interviewId : undefined,
          history: finalHistory,
          job_role: jobRoleRef.current,
          resume_text: resumeTextRef.current,
          metrics_json: finalMetrics,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.saved === true) {
          return true;
        }
        score = data.score ?? 0;
        summary = data.summary ?? "No summary generated.";
        jsonReport = data.json_report ?? [];
      }
    } catch (err) {
      console.error("Error generating score/summary from interview API:", err);
    }

    try {
      const basePayload: Record<string, unknown> = {
        user_id: userId,
        transcript: finalHistory,
        job_role: jobRoleRef.current,
        score,
        summary,
        json_report: jsonReport,
      };
      if (UUID_REGEX.test(interviewId)) {
        basePayload.id = interviewId;
      }

      const { error } = await supabase
        .from("interviews")
        .upsert({ ...basePayload, metrics_json: finalMetrics }, { onConflict: "id" });

      if (error) {
        const { error: fallbackErr } = await supabase
          .from("interviews")
          .upsert(basePayload, { onConflict: "id" });
        if (fallbackErr) {
          console.error("Supabase Save Error:", fallbackErr);
          return false;
        }
      }
      return true;
    } catch (dbError) {
      console.error("Unexpected DB saving error:", dbError);
      return false;
    }
  }, [interviewId, supabase, userId]);

  const handleUserMedia = (stream: MediaStream) => {
    if (webcamRef.current?.video) {
      setVideoEl(webcamRef.current.video);
    }
    initAudioAnalysis(stream);
    if (audioContextRef.current?.state === "suspended") {
      void audioContextRef.current.resume();
    }
  };

  useEffect(() => {
    if (showRoleModal || !jobRole || isEnding) return;

    if (timeLeft > 0) {
      const t = setTimeout(() => setTimeLeft((l) => Math.max(0, l - 1)), 1000);
      return () => clearTimeout(t);
    }

    if (timeLeft === 0 && !hasTimedOutRef.current) {
      hasTimedOutRef.current = true;
      void (async () => {
        setIsEnding(true);
        stopListening();
        const saved = await saveTranscript();
        if (saved) {
          router.push(`/report/${interviewId}`);
        } else {
          router.push("/dashboard");
        }
      })();
    }
  }, [timeLeft, showRoleModal, jobRole, isEnding, saveTranscript, router, stopListening]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const progressPct = Math.round(((stageIndex + 1) / Math.max(1, totalStages)) * 100);

  return (
    <div className="relative max-w-6xl mx-auto space-y-5">
      {/* Top Studio Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-hand text-xl text-black/65 leading-none">Live studio</p>
          <h1 className="text-2xl font-semibold tracking-[-0.025em] text-black">
            {jobRole || "Mock Interview"}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {proctorWarnings > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fa8e66] px-3.5 py-1.5 text-xs font-semibold text-black">
              <ShieldAlert size={14} /> {proctorWarnings}{" "}
              {proctorWarnings === 1 ? "flag" : "flags"}
            </span>
          )}
          <div className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-1.5 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
            <span
              className={`font-mono text-sm font-medium ${
                timeLeft < 60 ? "text-[#d9461f] animate-pulse" : "text-black"
              }`}
            >
              {formatTime(timeLeft)}
            </span>
            <span className="text-[10px] font-mono uppercase text-black/50">left</span>
          </div>
        </div>
      </div>

      {/* Role Modal */}
      <AnimatePresence>
        {showRoleModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-sm p-4"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              onSubmit={(e) => {
                e.preventDefault();
                void handleRoleSubmit();
              }}
              className="w-full max-w-md rounded-[32px] bg-white p-8 shadow-[0_24px_80px_rgba(0,0,0,0.16)] border border-black/5 space-y-5"
            >
              <div>
                <p className="font-hand text-2xl text-black/65">Ready?</p>
                <h2 className="text-3xl font-semibold tracking-[-0.03em] text-black mt-1">
                  Start your interview
                </h2>
                <p className="text-sm text-black/60 mt-2">
                  Which role are you practicing for? We&apos;ll tailor the 5-stage rubric accordingly.
                </p>
              </div>
              <input
                autoFocus
                className="w-full rounded-[16px] border border-black/15 bg-[#f7f7f5] px-4 py-3.5 text-sm font-medium text-black placeholder:text-black/40 outline-none focus:border-black focus:bg-white transition-colors"
                placeholder="e.g. Senior Frontend Developer"
                value={manualRole}
                onChange={(e) => setManualRole(e.target.value)}
              />
              <div className="flex items-center gap-2.5">
                <Link
                  href="/dashboard"
                  className="flex-1 rounded-full border border-black/20 bg-white py-3.5 text-center text-sm font-semibold text-black hover:bg-[#f7f7f5] transition-colors"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  className="flex-1 rounded-full bg-black py-3.5 text-sm font-semibold text-white hover:bg-[#1e1e1e] active:scale-[0.98] transition-all cursor-pointer"
                >
                  Begin interview
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stage Bar & Telemetry Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-[24px] bg-white p-5 border border-black/5 shadow-[0_4px_30px_rgba(0,0,0,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-black text-white px-2.5 py-0.5 text-[10px] font-mono uppercase">
                Stage {stageIndex + 1}/{totalStages}
              </span>
              {interviewMode && (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono uppercase ${
                    interviewMode === "ai_pro"
                      ? "bg-[#bce6fa] text-black"
                      : interviewMode === "ai_trial"
                        ? "bg-[#c4f041] text-black"
                        : "bg-[#f0f0f0] text-black/75 border border-black/15"
                  }`}
                >
                  {interviewMode === "ai_pro"
                    ? "Live AI · Pro"
                    : interviewMode === "ai_trial"
                      ? "Free AI Trial"
                      : "Free Rubric Mode"}
                </span>
              )}
            </div>
            <span className="text-[11px] font-mono uppercase text-black/60">{stageLabel}</span>
          </div>
          <div className="h-2 w-full rounded-full bg-black/8 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#c4f041] transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <p className="mt-2.5 text-xs text-black/60">{rubricHint}</p>
        </div>

        <div className="lg:col-span-5 grid grid-cols-4 gap-2.5 rounded-[24px] bg-white p-4 border border-black/5 shadow-[0_4px_30px_rgba(0,0,0,0.04)] text-center items-center">
          <div className="rounded-[16px] bg-[#f7f7f5] py-2.5 px-1">
            <p className="text-[9px] font-mono uppercase text-black/50">WPM</p>
            <p className="text-xl font-semibold text-black">{liveMetrics.wpm}</p>
          </div>
          <div className="rounded-[16px] bg-[#e2f298] py-2.5 px-1">
            <p className="text-[9px] font-mono uppercase text-black/60">Fillers</p>
            <p className="text-xl font-semibold text-black">{liveMetrics.fillerWordCount}</p>
          </div>
          <div className="rounded-[16px] bg-[#bce6fa] py-2.5 px-1">
            <p className="text-[9px] font-mono uppercase text-black/60">Integrity</p>
            <p className="text-xl font-semibold text-black">{liveMetrics.integrityScore}%</p>
          </div>
          <div className="rounded-[16px] bg-[#f7f7f5] py-2.5 px-1">
            <p className="text-[9px] font-mono uppercase text-black/50">Tabs</p>
            <p className="text-xl font-semibold text-black">{tabSwitches}</p>
          </div>
        </div>
      </div>

      {/* Upgrade Banner */}
      {upgradeRequired && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[20px] bg-[#e2f298] border border-black/10 px-5 py-3.5">
          <p className="text-xs font-medium text-black">
            Free AI trial used — running in free 5-stage rubric mode. Upgrade to Pro for
            adaptive Live AI interviewing.
          </p>
          <Link
            href="/settings#billing"
            className="shrink-0 rounded-full bg-black text-white px-4 py-1.5 text-xs font-semibold hover:bg-[#1e1e1e] transition-colors text-center"
          >
            Upgrade to Pro
          </Link>
        </div>
      )}

      {/* Completion Banner */}
      {interviewComplete && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[24px] bg-[#c4f041] border border-black/10 px-6 py-4 shadow-sm">
          <div>
            <p className="text-sm font-semibold text-black">
              All 5 stages complete!
            </p>
            <p className="text-xs text-black/75">
              Ready to wrap up and view your scored report &amp; delivery telemetry.
            </p>
          </div>
          <button
            type="button"
            disabled={isEnding}
            onClick={async () => {
              if (isEnding) return;
              setSaveError(null);
              setIsEnding(true);
              stopListening();
              const saved = await saveTranscript();
              if (saved) {
                router.push(`/report/${interviewId}`);
              } else {
                setIsEnding(false);
                setSaveError("Could not save your interview report. Please try again.");
              }
            }}
            className="shrink-0 rounded-full bg-black text-white px-5 py-2.5 text-xs font-semibold hover:bg-[#1e1e1e] transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isEnding ? "Generating report..." : "Finish & View Report"}
          </button>
        </div>
      )}

      {/* Question Card */}
      <div className="rounded-[32px] bg-white p-7 md:p-9 shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                isAiSpeaking ? "bg-[#fa8e66] animate-pulse" : "bg-[#c4f041] ring-1 ring-black/20"
              }`}
            />
            <span className="text-[11px] font-mono uppercase tracking-[0.06em] text-black/60">
              {isAiSpeaking ? "Interviewer speaking" : "Your turn — speak now"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isAiSpeaking ? (
              <button
                type="button"
                onClick={() => {
                  if (typeof window !== "undefined" && window.speechSynthesis) {
                    window.speechSynthesis.cancel();
                  }
                  setIsAiSpeaking(false);
                  isAiSpeakingRef.current = false;
                  answerStartTimeRef.current = Date.now();
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-[#f7f7f5] px-3 py-1 text-[11px] font-semibold text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
              >
                <Square size={11} /> Stop voice
              </button>
            ) : (
              jobRole && (
                <button
                  type="button"
                  onClick={() => speak(currentQuestion)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-[#f7f7f5] px-3 py-1 text-[11px] font-semibold text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
                >
                  <Volume2 size={12} /> Replay
                </button>
              )
            )}
          </div>
        </div>
        <div className="overflow-hidden min-h-[2.5rem]">
          <AnimatePresence mode="wait">
            <motion.p
              key={currentQuestion}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="text-xl md:text-3xl font-semibold tracking-[-0.025em] leading-snug text-black"
            >
              {currentQuestion}
            </motion.p>
          </AnimatePresence>
        </div>

        {lastFailedTurn && (
          <div className="mt-4 pt-4 border-t border-black/10 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-black/65">
              Your last turn didn&apos;t go through — you can retry right away.
            </span>
            <button
              type="button"
              onClick={() =>
                void startInterview(
                  resumeTextRef.current,
                  jobRoleRef.current,
                  lastFailedTurn.priorHistory,
                  lastFailedTurn.answer
                )
              }
              className="inline-flex items-center gap-1.5 rounded-full bg-black px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#1e1e1e] transition-colors cursor-pointer"
            >
              <RotateCcw size={12} /> Retry last turn
            </button>
          </div>
        )}
      </div>

      {/* Proctoring Alert */}
      <AnimatePresence>
        {proctorState.isCheating && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="flex items-center gap-3 rounded-[20px] bg-[#fa8e66] px-5 py-3.5 text-black shadow-sm"
          >
            <AlertTriangle size={20} strokeWidth={2.2} className="shrink-0" />
            <p className="text-sm font-semibold">
              Proctoring alert: {proctorState.warningMessage}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Studio Video Area */}
      <div className="rounded-[32px] bg-white p-4 md:p-6 shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-4">
          <div className="relative min-h-[340px] lg:min-h-[420px] rounded-[24px] bg-[#141413] overflow-hidden">
            <Webcam
              ref={webcamRef}
              audio={true}
              muted={true}
              mirrored
              onUserMedia={handleUserMedia}
              onUserMediaError={(e) => console.error("Webcam/Audio Error:", e)}
              className={`h-full w-full object-cover transition-opacity duration-500 ${
                videoOn ? "opacity-100" : "opacity-0"
              }`}
              videoConstraints={{ facingMode: "user" }}
            />

            <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-white/90 backdrop-blur-sm px-3 py-1 text-[10px] font-mono uppercase text-black">
              <span className="h-2 w-2 rounded-full bg-[#c4f041] ring-1 ring-black/20" />
              Local camera
            </div>

            {userTranscript && (
              <div className="absolute inset-x-4 bottom-4 rounded-[20px] bg-white/95 backdrop-blur-sm p-4 shadow-lg border border-black/10">
                <p className="text-sm md:text-base font-medium text-black leading-snug">
                  &ldquo;{userTranscript}&rdquo;
                </p>
                <div className="mt-2 flex items-center gap-3 text-[10px] font-mono uppercase text-black/55">
                  {silenceCountdown !== null && (
                    <span className="rounded-full bg-[#c4f041] text-black px-2 py-0.5 font-semibold">
                      Sending in {silenceCountdown}s
                    </span>
                  )}
                  <span>Vol {currentVolume.toFixed(0)}</span>
                </div>
              </div>
            )}
          </div>

          <div
            className={`rounded-[24px] p-6 flex flex-col justify-between transition-colors duration-300 ${
              isAiSpeaking ? "bg-[#c4f041]" : "bg-[#f7f7f5]"
            }`}
          >
            <div className="flex flex-col items-center text-center gap-4 pt-6">
              <div className="relative h-24 w-24 rounded-full bg-black text-white flex items-center justify-center">
                {isAiSpeaking && (
                  <span className="absolute inset-0 rounded-full bg-black/25 animate-ping" />
                )}
                <Headphones size={36} strokeWidth={1.8} />
              </div>
              <div>
                <p className="text-lg font-semibold tracking-[-0.02em] text-black">
                  AI Interviewer
                </p>
                <span className="mt-1 inline-block rounded-full border border-black/15 bg-white/70 px-3 py-0.5 text-[10px] font-mono uppercase text-black/75">
                  {isAiSpeaking ? "Speaking..." : "Listening..."}
                </span>
              </div>

              {/* 5-bar live audio equalizer */}
              <div
                aria-hidden="true"
                className="flex h-9 items-center justify-center gap-1.5"
              >
                {[0.55, 0.9, 1.0, 0.75, 0.5].map((weight, idx) => {
                  const micHeight = Math.max(
                    18,
                    Math.min(100, currentVolume * 2.2 * weight)
                  );
                  return (
                    <motion.span
                      key={idx}
                      className="w-1.5 rounded-full bg-black"
                      animate={
                        isAiSpeaking
                          ? { height: ["20%", `${55 + idx * 9}%`, "25%"] }
                          : { height: `${micHeight}%` }
                      }
                      transition={
                        isAiSpeaking
                          ? {
                              duration: 0.65,
                              repeat: Infinity,
                              repeatType: "mirror",
                              ease: "easeInOut",
                              delay: idx * 0.1,
                            }
                          : { duration: 0.12, ease: "easeOut" }
                      }
                    />
                  );
                })}
              </div>
            </div>

            <div className="mt-8 rounded-[16px] bg-white/75 p-4 text-xs">
              <div className="flex justify-between font-mono text-[10px] uppercase text-black/60">
                <span>Threshold: 15</span>
                <span>Level: {currentVolume.toFixed(0)}</span>
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-black/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-black transition-all duration-100"
                  style={{ width: `${Math.min(100, currentVolume * 2)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {saveError && (
          <div className="rounded-[16px] bg-[#fa8e66] px-4 py-3 text-xs font-semibold text-black">
            {saveError}
          </div>
        )}

        {/* Typed Answer Fallback (always toggleable or automatic when speech unavailable) */}
        {(!speechSupported || showTypeBox) && !showRoleModal && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleUserAnswer(typedAnswer);
            }}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="text"
              value={typedAnswer}
              onChange={(e) => setTypedAnswer(e.target.value)}
              disabled={isAiSpeaking || isEnding}
              placeholder={
                speechSupported
                  ? "Type your answer instead of speaking..."
                  : "Speech recognition unavailable — type your answer..."
              }
              className="flex-1 rounded-full border border-black/15 bg-[#f7f7f5] px-5 py-3 text-sm font-medium text-black outline-none focus:border-black focus:bg-white"
            />
            <button
              type="submit"
              disabled={isAiSpeaking || isEnding || !typedAnswer.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-black px-6 py-3 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer"
            >
              <Send size={14} /> Send answer
            </button>
          </form>
        )}

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={toggleMic}
            aria-label={micOn ? "Mute microphone" : "Unmute microphone"}
            className={`flex h-12 w-12 items-center justify-center rounded-full border transition-colors cursor-pointer ${
              micOn
                ? "border-black/15 bg-[#f7f7f5] text-black hover:bg-black hover:text-white"
                : "border-transparent bg-[#fa8e66] text-black"
            }`}
          >
            {micOn ? <Mic size={19} /> : <MicOff size={19} />}
          </button>

          <button
            type="button"
            onClick={() => setVideoOn(!videoOn)}
            aria-label={videoOn ? "Turn off camera" : "Turn on camera"}
            className={`flex h-12 w-12 items-center justify-center rounded-full border transition-colors cursor-pointer ${
              videoOn
                ? "border-black/15 bg-[#f7f7f5] text-black hover:bg-black hover:text-white"
                : "border-transparent bg-[#fa8e66] text-black"
            }`}
          >
            {videoOn ? <Video size={19} /> : <VideoOff size={19} />}
          </button>

          <button
            type="button"
            onClick={() => {
              if (!userTranscript.trim()) return;
              void handleUserAnswer(userTranscript);
            }}
            disabled={isAiSpeaking || !userTranscript.trim()}
            className={`h-12 rounded-full px-7 text-xs font-semibold transition-colors ${
              isAiSpeaking || !userTranscript.trim()
                ? "bg-[#f0f0f0] text-black/35 cursor-not-allowed"
                : "bg-[#c4f041] text-black hover:bg-black hover:text-white cursor-pointer"
            }`}
          >
            Done speaking
          </button>

          {speechSupported && (
            <button
              type="button"
              onClick={() => setShowTypeBox((prev) => !prev)}
              className={`h-12 rounded-full border px-4 text-xs font-semibold transition-colors cursor-pointer ${
                showTypeBox
                  ? "border-black bg-black text-white"
                  : "border-black/15 bg-[#f7f7f5] text-black hover:bg-black hover:text-white"
              }`}
            >
              {showTypeBox ? "Hide text" : "Type answer"}
            </button>
          )}

          {confirmEnd ? (
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmEnd(false)}
                className="h-12 rounded-full border border-black/20 bg-white px-4 text-xs font-semibold text-black cursor-pointer"
              >
                Keep going
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (isEnding) return;
                  setSaveError(null);
                  setIsEnding(true);
                  stopListening();
                  const hasUserAnswer = historyRef.current.some((m) => m.role === "user");
                  if (!hasUserAnswer) {
                    router.push("/dashboard");
                    return;
                  }
                  const saved = await saveTranscript();
                  if (saved) {
                    router.push(`/report/${interviewId}`);
                  } else {
                    setIsEnding(false);
                    setConfirmEnd(false);
                    setSaveError("Could not save your interview report. Please try ending again.");
                  }
                }}
                disabled={isEnding}
                className="h-12 rounded-full bg-[#fa8e66] px-5 text-xs font-semibold text-black hover:bg-black hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isEnding ? "Saving report..." : "Confirm end"}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmEnd(true)}
              disabled={isEnding}
              title="End Interview"
              aria-label="End interview"
              className="flex h-12 w-12 items-center justify-center rounded-full bg-black text-white hover:bg-[#fa8e66] hover:text-black transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isEnding ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <PhoneOff size={18} />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Transcript History */}
      {history.length > 0 && (
        <div className="rounded-[24px] bg-white border border-black/5 shadow-[0_4px_30px_rgba(0,0,0,0.04)] overflow-hidden">
          <button
            type="button"
            aria-expanded={showTranscriptLog}
            onClick={() => setShowTranscriptLog((prev) => !prev)}
            className="flex w-full items-center justify-between px-6 py-4 text-left hover:bg-[#f7f7f5] transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-black">
              <MessageSquare size={15} /> Transcript history ({history.length})
            </span>
            <ChevronDown
              size={18}
              className={`text-black/60 transition-transform duration-200 ${
                showTranscriptLog ? "rotate-180" : ""
              }`}
            />
          </button>
          <AnimatePresence initial={false}>
            {showTranscriptLog && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.24 }}
                className="overflow-hidden border-t border-black/10"
              >
                <div className="max-h-72 overflow-y-auto p-5 space-y-3 bg-[#f7f7f5]">
                  {history.map((item, idx) => (
                    <div
                      key={idx}
                      className={`rounded-[16px] p-3.5 text-xs leading-relaxed ${
                        item.role === "model"
                          ? "bg-white border border-black/8 text-black"
                          : "bg-[#e2f298] text-black ml-6"
                      }`}
                    >
                      <p className="text-[10px] font-mono uppercase text-black/55 mb-1">
                        {item.role === "model" ? "Interviewer" : "You"}
                      </p>
                      <p>{item.content}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

export default function InterviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-[#f0f0f0]" />}>
      <InterviewRoom interviewId={id} />
    </Suspense>
  );
}
