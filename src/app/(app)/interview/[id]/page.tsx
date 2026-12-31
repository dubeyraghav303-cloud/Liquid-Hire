"use client";

import { Suspense, use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Webcam from "react-webcam";
import {
  AlertTriangle,
  Headphones,
  Mic,
  MicOff,
  PhoneOff,
  Send,
  ShieldAlert,
  Video,
  VideoOff,
} from "lucide-react";
import { useProctoring } from "@/hooks/useProctoring";
import { createSupabaseBrowserClient } from "@/utils/supabase/client";
import { API_BASE } from "@/lib/config";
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

  // Audio Context Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);

  // Data State
  const [resumeText, setResumeText] = useState("");
  const [jobRole, setJobRole] = useState("");
  const [currentQuestion, setCurrentQuestion] = useState("PREPARING YOUR FIRST QUESTION...");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [userId, setUserId] = useState<string | null>(null);

  // Stage State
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

  // UX & Telemetry State
  const [micOn, setMicOn] = useState(true);
  const [videoOn, setVideoOn] = useState(true);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isEnding, setIsEnding] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [manualRole, setManualRole] = useState(prefillRole.toUpperCase());
  const [userTranscript, setUserTranscript] = useState("");
  const [typedAnswer, setTypedAnswer] = useState("");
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

  // Refs mirroring state for event callbacks
  const micOnRef = useRef(micOn);
  const isAiSpeakingRef = useRef(isAiSpeaking);
  const isListeningRef = useRef(isListening);
  const jobRoleRef = useRef(jobRole);
  const historyRef = useRef(history);
  const resumeTextRef = useRef(resumeText);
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

  // Track tab switches during active interview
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

  const getAuthHeaders = useCallback(async (): Promise<Record<string, string>> => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (session?.access_token) {
      headers.Authorization = `Bearer ${session.access_token}`;
    }
    return headers;
  }, [supabase]);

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
      // ignore if already stopped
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
      // ignore duplicate start error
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
              // ignore restart error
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
      try {
        const headers = await getAuthHeaders();
        const res = await fetch(`${API_BASE}/api/chat`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            resume_text: resume || "Resume not provided.",
            job_role: role,
            history: priorHistory,
            current_answer: currentAnswer,
          }),
        });
        if (!res.ok) throw new Error(`Backend error (${res.status})`);
        const payload = await res.json();
        if (typeof payload?.stage_index === "number") setStageIndex(payload.stage_index);
        if (typeof payload?.total_stages === "number") setTotalStages(payload.total_stages);
        if (payload?.stage_label) setStageLabel(payload.stage_label);
        if (payload?.rubric_hint) setRubricHint(payload.rubric_hint);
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
        console.error("Failed to call interview backend:", err);
        setCurrentQuestion("ERROR: BACKEND SERVER ISSUE.");
        setIsAiSpeaking(false);
        isAiSpeakingRef.current = false;
      }
    },
    [getAuthHeaders, speak]
  );

  const handleUserAnswer = useCallback(
    async (answer: string) => {
      const cleaned = answer.trim();
      if (!cleaned) return;
      stopListening();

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
      setTypedAnswer("");
      setSilenceCountdown(null);

      const priorHistory = historyRef.current;
      setHistory((prev) => [...prev, { role: "user", content: cleaned }]);

      setCurrentQuestion("THINKING...");
      await startInterview(resumeTextRef.current, jobRoleRef.current, priorHistory, cleaned);
    },
    [startInterview, stopListening]
  );

  const resetSilenceTimer = useCallback(
    (text: string) => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      setSilenceCountdown(2);

      silenceTimerRef.current = setTimeout(() => {
        void handleUserAnswer(text);
      }, 2000);
    },
    [handleUserAnswer]
  );

  useEffect(() => {
    if (isListening && userTranscript) {
      if (currentVolume > 15 || !silenceTimerRef.current) {
        resetSilenceTimer(userTranscript);
      }
    }
  }, [currentVolume, isListening, userTranscript, resetSilenceTimer]);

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
        setManualRole(String(profile.target_role).toUpperCase());
      }
      setShowRoleModal(true);

      try {
        const health = await fetch(`${API_BASE}/api/health`);
        if (!health.ok) throw new Error("Health check failed");
      } catch {
        setCurrentQuestion("ERROR: BACKEND SERVER IS NOT REACHABLE.");
      }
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

  const saveTranscript = useCallback(async () => {
    if (!userId) return;

    const finalHistory = historyRef.current;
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
      const headers = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/api/end-interview`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          history: finalHistory,
          job_role: jobRoleRef.current,
          resume_text: resumeTextRef.current,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        score = data.score ?? 0;
        summary = data.summary ?? "No summary generated.";
        jsonReport = data.json_report ?? [];
      }
    } catch (err) {
      console.error("Error generating score/summary from backend:", err);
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
        .insert({ ...basePayload, metrics_json: finalMetrics });

      if (error) {
        // Fallback if metrics_json column is not yet migrated
        const { error: fallbackErr } = await supabase.from("interviews").insert(basePayload);
        if (fallbackErr) {
          console.error("Supabase Insert Error:", fallbackErr);
        }
      }
    } catch (dbError) {
      console.error("Unexpected DB saving error:", dbError);
    }
  }, [getAuthHeaders, interviewId, supabase, userId]);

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
        if (historyRef.current.length > 0) {
          await saveTranscript();
        }
        router.push("/dashboard");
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
    <div className="relative min-h-[calc(100vh-80px)] bg-[#FFFBED] p-4 md:p-10 flex flex-col items-center selection:bg-[#FF3366] selection:text-white">
      {/* Timer & Proctoring Badge */}
      <div className="absolute top-4 right-4 md:top-10 md:right-10 z-10 flex flex-wrap items-center gap-3">
        {proctorWarnings > 0 && (
          <div className="flex items-center gap-2 bg-[#FF3366] text-white border-4 border-black px-4 py-3 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
            <ShieldAlert size={20} strokeWidth={3} />
            <span className="text-sm font-black uppercase tracking-widest">
              {proctorWarnings} {proctorWarnings === 1 ? "FLAG" : "FLAGS"}
            </span>
          </div>
        )}
        <div className="flex items-center gap-4 bg-white border-4 border-black px-6 py-3 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
          <span
            className={`text-2xl font-black tracking-widest ${
              timeLeft < 60 ? "text-[#FF3366] animate-pulse" : "text-black"
            }`}
          >
            {formatTime(timeLeft)}
          </span>
          <span className="text-sm font-black text-black bg-[#EAFF00] px-2 uppercase tracking-widest border-2 border-black">
            LEFT
          </span>
        </div>
      </div>

      {/* Role Modal */}
      {showRoleModal && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleRoleSubmit();
            }}
            className="w-full max-w-lg bg-white border-8 border-black p-6 md:p-10 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] md:shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] transition-all"
          >
            <h2 className="text-3xl md:text-5xl font-black text-black uppercase tracking-tighter mb-4 bg-[#00E5FF] inline-block px-4 py-2 border-4 border-black">
              START INTERVIEW
            </h2>
            <p className="mt-2 md:mt-4 text-lg md:text-xl font-bold text-black uppercase tracking-wide">
              WHAT ROLE ARE YOU APPLYING FOR?
            </p>
            <input
              autoFocus
              className="mt-6 w-full border-4 border-black bg-[#FFFBED] p-4 text-xl font-bold uppercase text-black placeholder:text-black/30 outline-none focus:ring-4 focus:ring-[#FF3366] focus:bg-white transition-all shadow-inner"
              placeholder="e.g. SENIOR FRONTEND DEVELOPER"
              value={manualRole}
              onChange={(e) => setManualRole(e.target.value.toUpperCase())}
            />
            <button
              type="submit"
              className="mt-8 w-full border-4 border-black bg-[#FF3366] py-4 text-2xl font-black uppercase text-white shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all hover:bg-black hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
            >
              BEGIN INTERVIEW
            </button>
          </form>
        </div>
      )}

      {/* Main Interview Area */}
      <div className="w-full max-w-6xl flex-1 flex flex-col gap-6 mt-16 md:mt-24">
        {/* Stage Progress Bar & Live Telemetry Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 border-4 border-black bg-white p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-[#7B61FF] text-white border-2 border-black px-2 py-0.5 text-xs font-black uppercase">
                  STAGE {stageIndex + 1}/{totalStages}
                </span>
                {interviewMode && (
                  <span
                    className={`border-2 border-black px-2 py-0.5 text-[10px] font-black uppercase ${
                      interviewMode === "ai_pro"
                        ? "bg-[#00E5FF] text-black"
                        : interviewMode === "ai_trial"
                          ? "bg-[#EAFF00] text-black"
                          : "bg-white text-black"
                    }`}
                  >
                    {interviewMode === "ai_pro"
                      ? "LIVE AI (PRO)"
                      : interviewMode === "ai_trial"
                        ? "FREE AI TRIAL"
                        : "FREE RUBRIC MODE"}
                  </span>
                )}
              </div>
              <span className="text-xs font-black uppercase text-black">{stageLabel}</span>
            </div>
            <div className="h-3 w-full border-2 border-black bg-[#FFFBED]">
              <div
                className="h-full bg-[#00E5FF] transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] font-bold uppercase text-black/70">{rubricHint}</p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-4 gap-2 border-4 border-black bg-[#EAFF00] p-3 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] text-center">
            <div className="border-2 border-black bg-white p-2">
              <p className="text-[9px] font-black uppercase text-black/60">WPM</p>
              <p className="text-lg font-black text-black">{liveMetrics.wpm}</p>
            </div>
            <div className="border-2 border-black bg-white p-2">
              <p className="text-[9px] font-black uppercase text-black/60">FILLERS</p>
              <p className="text-lg font-black text-black">{liveMetrics.fillerWordCount}</p>
            </div>
            <div className="border-2 border-black bg-white p-2">
              <p className="text-[9px] font-black uppercase text-black/60">INTEGRITY</p>
              <p className="text-lg font-black text-black">{liveMetrics.integrityScore}%</p>
            </div>
            <div className="border-2 border-black bg-white p-2">
              <p className="text-[9px] font-black uppercase text-black/60">TABS</p>
              <p className="text-lg font-black text-black">{tabSwitches}</p>
            </div>
          </div>
        </div>

        {/* Non-blocking upgrade banner when Starter free AI trial is used */}
        {upgradeRequired && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-4 border-black bg-[#EAFF00] p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
            <p className="text-xs md:text-sm font-black uppercase text-black">
              Free AI trial used — running in free 5-stage rubric mode. Upgrade to Pro for
              adaptive Live AI interviewing.
            </p>
            <Link
              href="/settings#billing"
              className="shrink-0 border-4 border-black bg-[#FF3366] text-white px-4 py-2 text-xs font-black uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-black hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all text-center"
            >
              UPGRADE TO PRO
            </Link>
          </div>
        )}

        {/* Question card */}
        <div className="border-8 border-black bg-white p-8 md:p-12 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] transition-all relative mt-2">
          <div className="absolute -top-6 left-8 bg-[#EAFF00] border-4 border-black px-6 py-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex items-center gap-4">
              <span
                className={`h-4 w-4 border-2 border-black ${
                  isAiSpeaking ? "bg-[#FF3366] animate-pulse" : "bg-[#00E5FF]"
                }`}
              />
              <p className="text-sm font-black uppercase tracking-[0.2em] text-black">
                {isAiSpeaking ? "AI IS SPEAKING" : "YOUR TURN (SPEAK NOW)"}
              </p>
            </div>
          </div>
          <p className="mt-6 text-2xl md:text-4xl font-black text-black uppercase leading-tight tracking-tight">
            {currentQuestion}
          </p>
        </div>

        {/* Proctoring Alert Banner */}
        {proctorState.isCheating && (
          <div className="flex items-center gap-4 border-8 border-black bg-[#FF3366] p-5 text-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] animate-pulse">
            <AlertTriangle size={32} strokeWidth={3} className="shrink-0" />
            <div>
              <p className="text-xs font-black uppercase tracking-widest">PROCTORING ALERT</p>
              <p className="text-xl md:text-2xl font-black uppercase">{proctorState.warningMessage}</p>
            </div>
          </div>
        )}

        {/* Video Area */}
        <div className="relative w-full flex-1 min-h-[560px] border-8 border-black bg-[#00E5FF] p-6 md:p-10 shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] flex flex-col">
          <div className="relative flex h-full gap-8 flex-col lg:flex-row">
            {/* Candidate Video */}
            <div className="relative flex-1 min-h-[340px] border-8 border-black bg-black overflow-hidden shadow-[8px_8px_0px_0px_rgba(0,0,0,0.5)]">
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

              {userTranscript && (
                <div className="absolute inset-x-6 bottom-28 border-4 border-black bg-[#EAFF00] p-5 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transition-all duration-300">
                  <p className="text-xl md:text-2xl font-black text-black uppercase leading-tight">
                    &ldquo;{userTranscript}&rdquo;
                  </p>
                  {silenceCountdown !== null && (
                    <p className="text-sm font-bold text-black/70 mt-3 bg-white border-2 border-black inline-block px-3 py-1">
                      SENDING IN {silenceCountdown}S...
                    </p>
                  )}
                  <p className="text-xs font-bold text-black/50 mt-3 uppercase">
                    VOL: {currentVolume.toFixed(0)}
                  </p>
                </div>
              )}

              <div className="absolute left-6 top-6 flex items-center gap-3 border-4 border-black bg-white px-4 py-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <span className="h-4 w-4 bg-[#FF3366] border-2 border-black animate-pulse" />
                <span className="text-sm font-black text-black uppercase tracking-widest">
                  RECORDING
                </span>
              </div>
            </div>

            {/* AI interviewer tile */}
            <div
              className={`flex w-full lg:w-96 flex-col justify-between border-8 border-black p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transition-colors duration-500 ${
                isAiSpeaking ? "bg-[#FF3366]" : "bg-white"
              }`}
            >
              <div className="flex flex-col items-center gap-6 pt-10 text-center">
                <div className="relative h-40 w-40 border-8 border-black bg-black flex items-center justify-center shadow-[8px_8px_0px_0px_rgba(0,0,0,0.5)]">
                  {isAiSpeaking && (
                    <span className="absolute inset-0 bg-white opacity-20 animate-ping" />
                  )}
                  <Headphones size={80} className="text-[#00E5FF] stroke-[2]" />
                </div>
                <div>
                  <p
                    className={`text-4xl font-black tracking-tighter uppercase ${
                      isAiSpeaking ? "text-white" : "text-black"
                    }`}
                  >
                    AI INTERVIEWER
                  </p>
                  <p
                    className={`text-xl font-bold mt-2 uppercase border-4 border-black inline-block px-4 py-1 ${
                      isAiSpeaking ? "bg-black text-white" : "bg-[#EAFF00] text-black"
                    }`}
                  >
                    {isAiSpeaking ? "SPEAKING..." : "LISTENING..."}
                  </p>
                </div>
              </div>

              <div className="mt-12 border-4 border-black bg-black p-6 text-sm">
                {isAiSpeaking ? (
                  <div className="flex items-center gap-4 text-white">
                    <span className="h-4 w-4 bg-[#00E5FF] border-2 border-white animate-pulse" />
                    <p className="font-black uppercase tracking-widest text-lg">
                      EXPLAINING QUESTION
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 text-[#EAFF00]">
                      <span className="h-4 w-4 bg-[#EAFF00] border-2 border-[#EAFF00] animate-pulse" />
                      <p className="font-black uppercase tracking-widest text-lg">
                        LISTENING TO YOU...
                      </p>
                    </div>
                    <div className="flex justify-between border-t-4 border-white/20 pt-4 text-sm font-black text-white uppercase">
                      <span>THRESHOLD: 15</span>
                      <span>LEVEL: {currentVolume.toFixed(0)}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {!speechSupported && !showRoleModal && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleUserAnswer(typedAnswer);
              }}
              className="mt-6 flex flex-col sm:flex-row gap-3 border-4 border-black bg-white p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] z-20"
            >
              <input
                type="text"
                value={typedAnswer}
                onChange={(e) => setTypedAnswer(e.target.value)}
                disabled={isAiSpeaking || isEnding}
                placeholder="SPEECH RECOGNITION UNAVAILABLE — TYPE YOUR ANSWER..."
                className="flex-1 border-4 border-black bg-[#FFFBED] px-4 py-3 text-base font-bold text-black uppercase outline-none focus:bg-[#EAFF00]"
              />
              <button
                type="submit"
                disabled={isAiSpeaking || isEnding || !typedAnswer.trim()}
                className="flex items-center justify-center gap-2 border-4 border-black bg-[#EAFF00] px-6 py-3 font-black uppercase text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none disabled:opacity-50"
              >
                <Send size={18} strokeWidth={3} />
                SEND ANSWER
              </button>
            </form>
          )}

          {/* Bottom controls */}
          <div className="pointer-events-none relative mt-8 flex justify-center z-20 px-2">
            <div className="pointer-events-auto flex items-center gap-2 md:gap-6 border-8 border-black bg-white px-4 md:px-10 py-4 md:py-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] md:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] w-full max-w-md md:max-w-none md:w-auto justify-center">
              <button
                onClick={toggleMic}
                aria-label={micOn ? "Mute microphone" : "Unmute microphone"}
                className={`flex h-12 w-12 md:h-16 md:w-16 items-center justify-center border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 hover:-translate-x-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all shrink-0 ${
                  micOn ? "bg-[#00E5FF]" : "bg-[#FF3366]"
                }`}
              >
                {micOn ? (
                  <Mic size={24} className="stroke-[3] text-black" />
                ) : (
                  <MicOff size={24} className="stroke-[3] text-white" />
                )}
              </button>

              <button
                onClick={() => setVideoOn(!videoOn)}
                aria-label={videoOn ? "Turn off camera" : "Turn on camera"}
                className={`flex h-12 w-12 md:h-16 md:w-16 items-center justify-center border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 hover:-translate-x-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all shrink-0 ${
                  videoOn ? "bg-[#00E5FF]" : "bg-[#FF3366]"
                }`}
              >
                {videoOn ? (
                  <Video size={24} className="stroke-[3] text-black" />
                ) : (
                  <VideoOff size={24} className="stroke-[3] text-white" />
                )}
              </button>

              <div className="h-10 md:h-12 w-2 bg-black mx-1 md:mx-2 shrink-0" />

              <button
                type="button"
                onClick={() => {
                  if (!userTranscript.trim()) return;
                  void handleUserAnswer(userTranscript);
                }}
                disabled={isAiSpeaking || !userTranscript.trim()}
                className={`flex h-12 md:h-16 items-center gap-2 px-4 md:px-10 text-sm md:text-xl font-black uppercase border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all flex-1 md:flex-initial justify-center whitespace-nowrap ${
                  isAiSpeaking || !userTranscript.trim()
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-[#EAFF00] text-black hover:-translate-y-1 hover:-translate-x-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]"
                }`}
              >
                DONE <span className="hidden sm:inline">SPEAKING</span>
              </button>

              <div className="h-10 md:h-12 w-2 bg-black mx-1 md:mx-2 shrink-0" />

              <button
                onClick={async () => {
                  if (isEnding) return;
                  setIsEnding(true);
                  stopListening();
                  try {
                    await saveTranscript();
                  } catch (e) {
                    console.error("Manual save failed:", e);
                  }
                  router.push("/dashboard");
                }}
                disabled={isEnding}
                className={`flex h-12 w-12 md:h-16 md:w-16 items-center justify-center border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all shrink-0 ${
                  isEnding
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-black hover:-translate-y-1 hover:-translate-x-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]"
                }`}
                title="End Interview"
              >
                {isEnding ? (
                  <div className="h-5 w-5 md:h-6 md:w-6 animate-spin border-4 border-white border-t-transparent" />
                ) : (
                  <PhoneOff size={24} className="stroke-[3] text-white" />
                )}
              </button>
            </div>

            {speechSupported && !userTranscript.trim() && !isAiSpeaking && isListening && (
              <div className="absolute -top-16 left-1/2 -translate-x-1/2 border-4 border-black bg-[#FF3366] px-6 py-2 text-lg md:text-xl font-black uppercase tracking-widest text-white shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] animate-bounce whitespace-nowrap">
                SAY SOMETHING...
              </div>
            )}
          </div>
        </div>
      </div>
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
    <Suspense fallback={<div className="min-h-screen bg-[#FFFBED]" />}>
      <InterviewRoom interviewId={id} />
    </Suspense>
  );
}
