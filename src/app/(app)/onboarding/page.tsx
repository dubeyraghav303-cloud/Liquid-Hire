"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createSupabaseBrowserClient } from "@/utils/supabase/client";
import { API_BASE } from "@/lib/config";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Upload } from "lucide-react";

export default function OnboardingPage() {
  const router = useRouter();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);

  const [step, setStep] = useState(0);
  const [userId, setUserId] = useState<string | null>(null);

  // Step 1: Personal
  const [fullName, setFullName] = useState("");
  const [dob, setDob] = useState("");
  const [phone, setPhone] = useState("");

  // Step 2: Education
  const [degree, setDegree] = useState("");
  const [stream, setStream] = useState("");
  const [yearOfGraduation, setYearOfGraduation] = useState("");
  const [college, setCollege] = useState("");
  const [linkedinProfile, setLinkedinProfile] = useState("");

  // Step 3: Resume
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const [manualResumeText, setManualResumeText] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.replace("/login?next=/onboarding");
        return;
      }
      setUserId(user.id);
      const { data } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .single();
      if (data?.full_name) {
        setFullName(data.full_name);
      }
    };
    void fetchUser();
  }, [supabase, router]);

  useEffect(() => {
    if (step === 0) {
      const timer = setTimeout(() => {
        setStep(1);
      }, 2200);
      return () => clearTimeout(timer);
    }
  }, [step]);

  const handleSavePersonal = async () => {
    if (!userId) return;
    setUploading(true);
    setMessage(null);
    const { error } = await supabase.from("profiles").upsert({
      id: userId,
      full_name: fullName,
      date_of_birth: dob,
      phone_number: phone,
    });
    setUploading(false);
    if (!error) {
      setStep(2);
    } else {
      setMessage(error.message);
    }
  };

  const handleSaveEducation = async () => {
    if (!userId) return;
    setUploading(true);
    setMessage(null);
    const { error } = await supabase.from("profiles").upsert({
      id: userId,
      degree,
      stream,
      year_of_graduation: yearOfGraduation,
      college,
      linkedin_profile: linkedinProfile,
    });
    setUploading(false);
    if (!error) {
      setStep(3);
    } else {
      setMessage(error.message);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const pdf = e.dataTransfer.files?.[0];
    if (pdf) setFile(pdf);
  };

  const handleFile = (picked: FileList | null) => {
    if (!picked?.[0]) return;
    setFile(picked[0]);
  };

  const parseAndSave = async () => {
    if (!userId) {
      setMessage("Missing user session.");
      return;
    }

    if (manualMode) {
      if (!manualResumeText.trim()) {
        setMessage("Please paste your resume text first.");
        return;
      }
      setUploading(true);
      setMessage(null);
      try {
        const { error } = await supabase
          .from("profiles")
          .upsert({ id: userId, resume_text: manualResumeText.trim() });

        if (error) {
          setMessage(error.message);
        } else {
          setMessage("Resume saved to your profile.");
          router.push("/dashboard");
        }
      } catch (err) {
        console.error(err);
        setMessage("Failed to save resume. Please try again.");
      } finally {
        setUploading(false);
      }
      return;
    }

    if (!file) {
      setMessage("Missing file.");
      return;
    }
    setUploading(true);
    setMessage(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const headers: Record<string, string> = {};
      if (session?.access_token) {
        headers.Authorization = `Bearer ${session.access_token}`;
      }

      const res = await fetch(`${API_BASE}/api/parse-resume`, {
        method: "POST",
        headers,
        body: formData,
      });

      if (!res.ok) {
        setMessage("Failed to parse resume. You can switch to manual paste below.");
        setUploading(false);
        return;
      }

      const { text } = (await res.json()) as { text: string };
      const { error } = await supabase
        .from("profiles")
        .upsert({ id: userId, resume_text: text });

      if (error) {
        setMessage(error.message);
      } else {
        setMessage("Resume saved to your profile.");
        router.push("/dashboard");
      }
    } catch (err) {
      console.error(err);
      setMessage("Failed to fetch. Switch to manual paste below if the parser service is down.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-80px)] items-center justify-center bg-[#FFFBED] px-4 py-10 overflow-hidden selection:bg-[#FF3366] selection:text-white">
      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div
            key="step0"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -40 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-center border-8 border-black bg-[#EAFF00] p-10 md:p-16 shadow-[16px_16px_0px_0px_rgba(0,0,0,1)]"
          >
            <h1 className="text-4xl md:text-6xl font-black uppercase text-black tracking-tighter">
              WELCOME, {fullName || "CANDIDATE"}
            </h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="mt-4 inline-block border-4 border-black bg-white px-4 py-2 text-lg font-black uppercase text-black"
            >
              LET&apos;S SET UP YOUR PROFILE.
            </motion.p>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-2xl border-8 border-black bg-white p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]"
          >
            <div className="mb-8 border-b-8 border-black pb-6">
              <p className="inline-block border-4 border-black bg-[#00E5FF] px-3 py-1 text-xs font-black uppercase tracking-[0.2em] text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                Step 1 of 3
              </p>
              <h2 className="mt-4 text-3xl md:text-4xl font-black uppercase text-black tracking-tight">
                Personal Details
              </h2>
              <p className="mt-1 text-sm font-bold uppercase text-black/60">
                Let&apos;s start with the basics.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-black uppercase text-black">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full border-4 border-black bg-[#FFFBED] px-4 py-3 text-base font-bold text-black outline-none focus:bg-[#EAFF00] shadow-inner transition-all"
                  placeholder="E.G. JOHN DOE"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-black uppercase text-black">Date of Birth</label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full border-4 border-black bg-[#FFFBED] px-4 py-3 text-base font-bold text-black outline-none focus:bg-[#EAFF00] shadow-inner transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-black uppercase text-black">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full border-4 border-black bg-[#FFFBED] px-4 py-3 text-base font-bold text-black outline-none focus:bg-[#EAFF00] shadow-inner transition-all"
                  placeholder="+1 234 567 8900"
                />
              </div>
            </div>

            <div className="mt-8 flex items-center justify-between gap-4 border-t-4 border-black pt-6">
              {message && <p className="text-sm font-black uppercase text-[#FF3366]">{message}</p>}
              <button
                onClick={() => void handleSavePersonal()}
                disabled={uploading || !fullName || !dob || !phone}
                className="ml-auto border-4 border-black bg-[#FF3366] px-8 py-3 text-base font-black uppercase text-white shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all hover:bg-black hover:shadow-none hover:translate-x-1 hover:translate-y-1 disabled:opacity-50"
              >
                {uploading ? "SAVING..." : "CONTINUE"}
              </button>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-2xl border-8 border-black bg-white p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]"
          >
            <div className="mb-8 border-b-8 border-black pb-6">
              <p className="inline-block border-4 border-black bg-[#EAFF00] px-3 py-1 text-xs font-black uppercase tracking-[0.2em] text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                Step 2 of 3
              </p>
              <h2 className="mt-4 text-3xl md:text-4xl font-black uppercase text-black tracking-tight">
                Education Details
              </h2>
              <p className="mt-1 text-sm font-bold uppercase text-black/60">
                Tell us about your academic background.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-black uppercase text-black">Degree</label>
                <select
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                  className="w-full border-4 border-black bg-[#FFFBED] px-4 py-3 text-base font-bold text-black outline-none focus:bg-[#EAFF00] shadow-inner transition-all uppercase"
                >
                  <option value="">SELECT DEGREE...</option>
                  <option value="High School">HIGH SCHOOL</option>
                  <option value="Bachelors">BACHELORS</option>
                  <option value="Masters">MASTERS</option>
                  <option value="PhD">PHD</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-black uppercase text-black">Stream</label>
                <input
                  type="text"
                  value={stream}
                  onChange={(e) => setStream(e.target.value)}
                  className="w-full border-4 border-black bg-[#FFFBED] px-4 py-3 text-base font-bold text-black outline-none focus:bg-[#EAFF00] shadow-inner transition-all uppercase"
                  placeholder="E.G. COMPUTER SCIENCE"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-black uppercase text-black">
                  Year of Graduation
                </label>
                <input
                  type="text"
                  value={yearOfGraduation}
                  onChange={(e) => setYearOfGraduation(e.target.value)}
                  className="w-full border-4 border-black bg-[#FFFBED] px-4 py-3 text-base font-bold text-black outline-none focus:bg-[#EAFF00] shadow-inner transition-all uppercase"
                  placeholder="E.G. 2024"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-black uppercase text-black">
                  College/University
                </label>
                <input
                  type="text"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  className="w-full border-4 border-black bg-[#FFFBED] px-4 py-3 text-base font-bold text-black outline-none focus:bg-[#EAFF00] shadow-inner transition-all uppercase"
                  placeholder="E.G. MIT"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-black uppercase text-black">
                  LinkedIn Profile <span className="text-black/50">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={linkedinProfile}
                  onChange={(e) => setLinkedinProfile(e.target.value)}
                  className="w-full border-4 border-black bg-[#FFFBED] px-4 py-3 text-base font-bold text-black outline-none focus:bg-[#EAFF00] shadow-inner transition-all"
                  placeholder="https://linkedin.com/in/username"
                />
              </div>
            </div>

            <div className="mt-8 flex items-center justify-between gap-4 border-t-4 border-black pt-6">
              <button
                onClick={() => setStep(1)}
                className="border-4 border-black bg-white px-6 py-3 text-base font-black uppercase text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all"
              >
                BACK
              </button>
              <button
                onClick={() => void handleSaveEducation()}
                disabled={uploading || !degree || !stream || !yearOfGraduation || !college}
                className="border-4 border-black bg-[#FF3366] px-8 py-3 text-base font-black uppercase text-white shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all hover:bg-black hover:shadow-none hover:translate-x-1 hover:translate-y-1 disabled:opacity-50"
              >
                {uploading ? "SAVING..." : "CONTINUE"}
              </button>
            </div>
            {message && (
              <p className="mt-4 text-center text-sm font-black uppercase text-[#FF3366]">
                {message}
              </p>
            )}
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-2xl border-8 border-black bg-white p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b-8 border-black pb-6">
              <div>
                <p className="inline-block border-4 border-black bg-[#7B61FF] px-3 py-1 text-xs font-black uppercase tracking-[0.2em] text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  Step 3 of 3
                </p>
                <h2 className="mt-4 text-3xl md:text-4xl font-black uppercase text-black tracking-tight">
                  {manualMode ? "Paste your resume" : "Upload your resume"}
                </h2>
                <p className="mt-1 text-sm font-bold uppercase text-black/60">
                  {manualMode
                    ? "Paste the text directly to complete setup."
                    : "Drag & drop a PDF. Max 5MB."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setManualMode(!manualMode);
                  setMessage(null);
                }}
                className="border-4 border-black bg-[#EAFF00] px-4 py-2 text-xs font-black uppercase text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all shrink-0"
              >
                {manualMode ? "SWITCH TO UPLOAD" : "PASTE MANUALLY"}
              </button>
            </div>

            {manualMode ? (
              <div className="mt-8">
                <textarea
                  value={manualResumeText}
                  onChange={(e) => setManualResumeText(e.target.value)}
                  className="w-full h-[260px] border-4 border-black bg-[#FFFBED] p-5 text-sm font-bold text-black placeholder:text-black/40 outline-none focus:bg-white shadow-inner resize-none font-mono"
                  placeholder="Paste your resume contents, experience, and skills here..."
                />
              </div>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                className={`mt-8 flex min-h-[260px] flex-col items-center justify-center border-4 border-dashed border-black transition-all ${
                  dragOver ? "bg-[#00E5FF]" : "bg-[#FFFBED]"
                } px-6 text-center`}
              >
                <input
                  ref={inputRef}
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={(e) => handleFile(e.target.files)}
                />

                <div className="mb-4 border-4 border-black bg-[#EAFF00] p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <Upload className="w-10 h-10 text-black" strokeWidth={3} />
                </div>

                <p className="text-base font-black uppercase text-black">
                  {file ? file.name : "DROP YOUR PDF HERE OR CLICK TO BROWSE"}
                </p>
                <p className="mt-2 text-xs font-bold uppercase text-black/60">
                  ONLY PDF SUPPORTED (MAX 5MB)
                </p>
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="mt-6 border-4 border-black bg-black px-6 py-3 text-sm font-black uppercase text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-[#00E5FF] hover:text-black transition-all"
                >
                  BROWSE FILES
                </button>
              </div>
            )}

            <div className="mt-8 flex items-center justify-between gap-4 border-t-4 border-black pt-6">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="border-4 border-black bg-white px-6 py-3 text-base font-black uppercase text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all"
              >
                BACK
              </button>
              <button
                type="button"
                onClick={() => void parseAndSave()}
                disabled={uploading || (manualMode ? !manualResumeText.trim() : !file)}
                className="border-4 border-black bg-[#FF3366] px-8 py-3 text-base font-black uppercase text-white shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all hover:bg-black hover:shadow-none hover:translate-x-1 hover:translate-y-1 disabled:opacity-50"
              >
                {uploading ? "PROCESSING..." : "FINISH ONBOARDING"}
              </button>
            </div>
            {message && (
              <p className="mt-4 text-center text-sm font-black uppercase text-[#FF3366]">
                {message}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
