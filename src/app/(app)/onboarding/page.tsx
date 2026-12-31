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

  const [fullName, setFullName] = useState("");
  const [dob, setDob] = useState("");
  const [phone, setPhone] = useState("");

  const [degree, setDegree] = useState("");
  const [stream, setStream] = useState("");
  const [yearOfGraduation, setYearOfGraduation] = useState("");
  const [college, setCollege] = useState("");
  const [linkedinProfile, setLinkedinProfile] = useState("");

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
      const timer = setTimeout(() => setStep(1), 2000);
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
    if (!error) setStep(2);
    else setMessage(error.message);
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
    if (!error) setStep(3);
    else setMessage(error.message);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const pdf = e.dataTransfer.files?.[0];
    if (pdf) setFile(pdf);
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
        if (error) setMessage(error.message);
        else router.push("/dashboard");
      } catch (err) {
        console.error(err);
        setMessage("Failed to save resume.");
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
        setMessage("Failed to parse resume. Switch to manual paste below.");
        setUploading(false);
        return;
      }

      const { text } = (await res.json()) as { text: string };
      const { error } = await supabase
        .from("profiles")
        .upsert({ id: userId, resume_text: text });

      if (error) setMessage(error.message);
      else router.push("/dashboard");
    } catch (err) {
      console.error(err);
      setMessage("Parser unavailable. Switch to manual paste below.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-110px)] items-center justify-center px-4 py-8">
      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div
            key="step0"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -24 }}
            className="text-center rounded-[36px] bg-[#c4f041] p-12 md:p-16 shadow-[0_8px_50px_rgba(0,0,0,0.06)] max-w-xl w-full"
          >
            <p className="font-hand text-3xl text-black/75 mb-2">Welcome aboard</p>
            <h1 className="text-4xl md:text-5xl font-semibold tracking-[-0.03em] text-black">
              {fullName || "Candidate"}
            </h1>
            <p className="mt-4 text-sm font-medium text-black/70">
              Let&apos;s set up your workspace in three quick steps.
            </p>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            className="w-full max-w-xl rounded-[32px] bg-white p-8 md:p-10 shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5"
          >
            <div className="pb-6 mb-6 border-b border-black/10">
              <p className="font-hand text-xl text-black/60">Step 1 of 3</p>
              <h2 className="text-3xl font-semibold tracking-[-0.03em] text-black mt-1">
                Personal details
              </h2>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="text-[11px] font-mono uppercase text-black/55">Full name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1.5 w-full rounded-[14px] border border-black/15 bg-[#f7f7f5] px-4 py-3 text-sm outline-none focus:border-black focus:bg-white"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono uppercase text-black/55">Date of birth</label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="mt-1.5 w-full rounded-[14px] border border-black/15 bg-[#f7f7f5] px-4 py-3 text-sm outline-none focus:border-black focus:bg-white"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono uppercase text-black/55">Phone number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1.5 w-full rounded-[14px] border border-black/15 bg-[#f7f7f5] px-4 py-3 text-sm outline-none focus:border-black focus:bg-white"
                  placeholder="+1 234 567 8900"
                />
              </div>
            </div>

            <div className="mt-8 flex items-center justify-between gap-4 pt-5 border-t border-black/10">
              {message && <p className="text-xs font-medium text-[#d9461f]">{message}</p>}
              <button
                type="button"
                onClick={() => void handleSavePersonal()}
                disabled={uploading || !fullName || !dob || !phone}
                className="ml-auto rounded-full bg-black px-7 py-3 text-sm font-semibold text-white hover:bg-[#1e1e1e] disabled:opacity-40 cursor-pointer"
              >
                {uploading ? "Saving..." : "Continue"}
              </button>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            className="w-full max-w-xl rounded-[32px] bg-white p-8 md:p-10 shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5"
          >
            <div className="pb-6 mb-6 border-b border-black/10">
              <p className="font-hand text-xl text-black/60">Step 2 of 3</p>
              <h2 className="text-3xl font-semibold tracking-[-0.03em] text-black mt-1">
                Education details
              </h2>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="text-[11px] font-mono uppercase text-black/55">Degree</label>
                <select
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                  className="mt-1.5 w-full rounded-[14px] border border-black/15 bg-[#f7f7f5] px-4 py-3 text-sm outline-none focus:border-black"
                >
                  <option value="">Select degree...</option>
                  <option value="High School">High School</option>
                  <option value="Bachelors">Bachelors</option>
                  <option value="Masters">Masters</option>
                  <option value="PhD">PhD</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-mono uppercase text-black/55">Stream</label>
                <input
                  type="text"
                  value={stream}
                  onChange={(e) => setStream(e.target.value)}
                  className="mt-1.5 w-full rounded-[14px] border border-black/15 bg-[#f7f7f5] px-4 py-3 text-sm outline-none focus:border-black focus:bg-white"
                  placeholder="Computer Science"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono uppercase text-black/55">Graduation year</label>
                <input
                  type="text"
                  value={yearOfGraduation}
                  onChange={(e) => setYearOfGraduation(e.target.value)}
                  className="mt-1.5 w-full rounded-[14px] border border-black/15 bg-[#f7f7f5] px-4 py-3 text-sm outline-none focus:border-black focus:bg-white"
                  placeholder="2025"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono uppercase text-black/55">College / university</label>
                <input
                  type="text"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  className="mt-1.5 w-full rounded-[14px] border border-black/15 bg-[#f7f7f5] px-4 py-3 text-sm outline-none focus:border-black focus:bg-white"
                  placeholder="MIT"
                />
              </div>
              <div className="md:col-span-2">
                <label className="text-[11px] font-mono uppercase text-black/55">
                  LinkedIn profile (optional)
                </label>
                <input
                  type="text"
                  value={linkedinProfile}
                  onChange={(e) => setLinkedinProfile(e.target.value)}
                  className="mt-1.5 w-full rounded-[14px] border border-black/15 bg-[#f7f7f5] px-4 py-3 text-sm outline-none focus:border-black focus:bg-white"
                  placeholder="https://linkedin.com/in/username"
                />
              </div>
            </div>

            <div className="mt-8 flex items-center justify-between gap-4 pt-5 border-t border-black/10">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-full border border-black/20 px-6 py-3 text-sm font-semibold text-black hover:bg-[#f7f7f5] cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => void handleSaveEducation()}
                disabled={uploading || !degree || !stream || !yearOfGraduation || !college}
                className="rounded-full bg-black px-7 py-3 text-sm font-semibold text-white hover:bg-[#1e1e1e] disabled:opacity-40 cursor-pointer"
              >
                {uploading ? "Saving..." : "Continue"}
              </button>
            </div>
            {message && <p className="mt-3 text-center text-xs font-medium text-[#d9461f]">{message}</p>}
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            className="w-full max-w-xl rounded-[32px] bg-white p-8 md:p-10 shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 pb-6 mb-6 border-b border-black/10">
              <div>
                <p className="font-hand text-xl text-black/60">Step 3 of 3</p>
                <h2 className="text-3xl font-semibold tracking-[-0.03em] text-black mt-1">
                  {manualMode ? "Paste your resume" : "Upload your resume"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setManualMode(!manualMode);
                  setMessage(null);
                }}
                className="rounded-full bg-[#e2f298] px-4 py-1.5 text-xs font-semibold text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
              >
                {manualMode ? "Upload PDF instead" : "Paste manually"}
              </button>
            </div>

            {manualMode ? (
              <textarea
                value={manualResumeText}
                onChange={(e) => setManualResumeText(e.target.value)}
                className="w-full h-60 rounded-[20px] border border-black/15 bg-[#f7f7f5] p-5 text-xs font-mono text-black outline-none focus:border-black focus:bg-white resize-none"
                placeholder="Paste your resume contents, experience, and skills here..."
              />
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                className={`flex min-h-[240px] flex-col items-center justify-center rounded-[24px] border border-dashed transition-colors px-6 text-center ${
                  dragOver ? "border-black bg-[#e2f298]" : "border-black/20 bg-[#f7f7f5]"
                }`}
              >
                <input
                  ref={inputRef}
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#c4f041]">
                  <Upload size={22} className="text-black" />
                </div>
                <p className="text-sm font-semibold text-black">
                  {file ? file.name : "Drop your PDF here or browse"}
                </p>
                <p className="mt-1 text-xs font-mono text-black/50 uppercase">PDF only · Max 5MB</p>
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="mt-5 rounded-full bg-black px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Browse files
                </button>
              </div>
            )}

            <div className="mt-8 flex items-center justify-between gap-4 pt-5 border-t border-black/10">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="rounded-full border border-black/20 px-6 py-3 text-sm font-semibold text-black hover:bg-[#f7f7f5] cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => void parseAndSave()}
                disabled={uploading || (manualMode ? !manualResumeText.trim() : !file)}
                className="rounded-full bg-black px-7 py-3 text-sm font-semibold text-white hover:bg-[#1e1e1e] disabled:opacity-40 cursor-pointer"
              >
                {uploading ? "Processing..." : "Finish setup"}
              </button>
            </div>
            {message && <p className="mt-3 text-center text-xs font-medium text-[#d9461f]">{message}</p>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
