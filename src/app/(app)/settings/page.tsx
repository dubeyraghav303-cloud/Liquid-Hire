"use client";

import { useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/utils/supabase/client";
import { API_BASE, MAX_PDF_BYTES } from "@/lib/config";
import { isSafeAvatarUrl } from "@/lib/url";
import BauhausLoader from "@/components/motion/BauhausLoader";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Briefcase,
  Camera,
  Check,
  GraduationCap,
  Info,
  Link as LinkIcon,
  Loader2,
  Phone,
  Save,
  ShieldCheck,
  UserCircle,
} from "lucide-react";

export default function SettingsPage() {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    text: string;
    type: "success" | "error" | "info";
  } | null>(null);

  const [fullName, setFullName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [planTier, setPlanTier] = useState("starter");

  const [degree, setDegree] = useState("");
  const [stream, setStream] = useState("");
  const [yearOfGraduation, setYearOfGraduation] = useState("");
  const [college, setCollege] = useState("");
  const [linkedinProfile, setLinkedinProfile] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        window.location.href = "/login?next=/settings";
        return;
      }
      setUserId(user.id);

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (profile) {
        setFullName(profile.full_name || "");
        setDateOfBirth(profile.date_of_birth || "");
        setPhoneNumber(profile.phone_number || "");
        setResumeText(profile.resume_text || "");
        setTargetRole(profile.target_role || "");
        setAvatarUrl(profile.avatar_url || "");
        setPlanTier(profile.plan_tier || "starter");
        setDegree(profile.degree || "");
        setStream(profile.stream || "");
        setYearOfGraduation(profile.year_of_graduation || "");
        setCollege(profile.college || "");
        setLinkedinProfile(profile.linkedin_profile || "");
      }
      setLoading(false);
    };
    void fetchProfile();
  }, [supabase]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setMessage({ text: "Only PNG, JPEG, or WebP images are allowed.", type: "error" });
      setTimeout(() => setMessage(null), 3000);
      return;
    }
    if (file.size > 100 * 1024) {
      setMessage({ text: "Image too large. Max size is 100KB.", type: "error" });
      setTimeout(() => setMessage(null), 3000);
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (isSafeAvatarUrl(result)) {
        setAvatarUrl(result);
      } else {
        setMessage({ text: "Invalid image format.", type: "error" });
        setTimeout(() => setMessage(null), 3000);
      }
    };
    reader.readAsDataURL(file);
  };

  const updateProfile = async () => {
    if (!userId) return;
    setSaving(true);
    setMessage(null);

    const { error } = await supabase.from("profiles").upsert({
      id: userId,
      full_name: fullName,
      date_of_birth: dateOfBirth,
      phone_number: phoneNumber,
      target_role: targetRole,
      avatar_url: avatarUrl,
      degree,
      stream,
      year_of_graduation: yearOfGraduation,
      college,
      linkedin_profile: linkedinProfile,
      resume_text: resumeText,
      updated_at: new Date().toISOString(),
    });

    if (error) {
      setMessage({ text: `Error: ${error.message}`, type: "error" });
    } else {
      setMessage({ text: "Profile updated successfully.", type: "success" });
    }
    setSaving(false);
    setTimeout(() => setMessage(null), 3000);
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] w-full items-center justify-center">
        <div className="rounded-[28px] bg-white px-10 py-8 shadow-[0_4px_30px_rgba(0,0,0,0.05)] border border-black/5">
          <BauhausLoader label="Loading settings..." />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-black/12">
        <div>
          <p className="font-hand text-2xl text-black/65 leading-none mb-1">Preferences</p>
          <h1 className="text-4xl font-semibold tracking-[-0.03em] text-black">
            Account settings
          </h1>
        </div>
        <button
          type="button"
          onClick={() => void updateProfile()}
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-black px-6 py-3 text-sm font-semibold text-white hover:bg-[#1e1e1e] transition-colors disabled:opacity-50 cursor-pointer"
        >
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          Save changes
        </button>
      </div>

      {/* Personal Info */}
      <div className="rounded-[28px] bg-white p-7 md:p-9 shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5 space-y-7">
        <div className="flex items-center gap-3 pb-4 border-b border-black/10">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#bce6fa]">
            <UserCircle size={18} />
          </span>
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-black">
            Personal details
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="relative">
            <div className="h-24 w-24 overflow-hidden rounded-full bg-[#c4f041] border border-black/10">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-black">
                  <Camera size={28} strokeWidth={1.8} />
                </div>
              )}
            </div>
            <label className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-black text-white cursor-pointer hover:bg-[#1e1e1e]">
              <Camera size={14} />
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          </div>
          <div className="text-center sm:text-left">
            <p className="text-sm font-semibold text-black">Profile photo</p>
            <p className="text-xs text-black/55 mt-0.5">Optional headshot. Max size 100KB.</p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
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
            <label className="text-[11px] font-mono uppercase text-black/55">Target role</label>
            <div className="relative mt-1.5">
              <Briefcase size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-black/45" />
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full rounded-[14px] border border-black/15 bg-[#f7f7f5] pl-10 pr-4 py-3 text-sm outline-none focus:border-black focus:bg-white"
                placeholder="Senior Frontend Engineer"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-mono uppercase text-black/55">Date of birth</label>
            <input
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              className="mt-1.5 w-full rounded-[14px] border border-black/15 bg-[#f7f7f5] px-4 py-3 text-sm outline-none focus:border-black focus:bg-white"
            />
          </div>

          <div>
            <label className="text-[11px] font-mono uppercase text-black/55">Phone number</label>
            <div className="relative mt-1.5">
              <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-black/45" />
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full rounded-[14px] border border-black/15 bg-[#f7f7f5] pl-10 pr-4 py-3 text-sm outline-none focus:border-black focus:bg-white"
                placeholder="+1 234 567 8900"
              />
            </div>
          </div>

          <div className="md:col-span-2 pt-3 border-t border-black/10">
            <label className="text-[11px] font-mono uppercase text-black/55">Resume PDF upload</label>
            <div className="mt-2 rounded-[16px] bg-[#e2f298] p-4">
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (file.size > MAX_PDF_BYTES) {
                    setMessage({ text: "PDF exceeds the 5MB limit.", type: "error" });
                    setTimeout(() => setMessage(null), 3000);
                    return;
                  }
                  setMessage({ text: "Parsing resume...", type: "info" });
                  setSaving(true);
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
                    if (!res.ok) throw new Error(`Parsing failed (${res.status})`);
                    const data = await res.json();
                    if (data.text && String(data.text).trim().length > 0) {
                      setResumeText(data.text);
                      setMessage({ text: "Resume extracted. Click Save changes to keep it.", type: "success" });
                    } else {
                      setMessage({ text: "Could not extract text from PDF. Please paste it below.", type: "error" });
                    }
                  } catch (err) {
                    console.error(err);
                    setMessage({ text: "Error parsing resume.", type: "error" });
                  } finally {
                    setSaving(false);
                    setTimeout(() => setMessage(null), 3000);
                  }
                }}
                className="w-full text-xs font-medium text-black file:mr-4 file:rounded-full file:border-0 file:bg-black file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white cursor-pointer"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="text-[11px] font-mono uppercase text-black/55">
              Extracted resume text
            </label>
            <textarea
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              className="mt-1.5 h-56 w-full rounded-[16px] border border-black/15 bg-[#f7f7f5] p-4 text-xs font-mono text-black outline-none focus:border-black focus:bg-white resize-y"
              placeholder="Paste your raw resume text here or upload a PDF..."
            />
          </div>
        </div>
      </div>

      {/* Education */}
      <div className="rounded-[28px] bg-white p-7 md:p-9 shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5 space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-black/10">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e2f298]">
            <GraduationCap size={18} />
          </span>
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-black">
            Education &amp; links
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
            <label className="text-[11px] font-mono uppercase text-black/55">Specialization</label>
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
            <label className="text-[11px] font-mono uppercase text-black/55">Institution</label>
            <input
              type="text"
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              className="mt-1.5 w-full rounded-[14px] border border-black/15 bg-[#f7f7f5] px-4 py-3 text-sm outline-none focus:border-black focus:bg-white"
              placeholder="MIT"
            />
          </div>
          <div className="md:col-span-2">
            <label className="text-[11px] font-mono uppercase text-black/55">LinkedIn URL</label>
            <div className="relative mt-1.5">
              <LinkIcon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-black/45" />
              <input
                type="text"
                value={linkedinProfile}
                onChange={(e) => setLinkedinProfile(e.target.value)}
                className="w-full rounded-[14px] border border-black/15 bg-[#f7f7f5] pl-10 pr-4 py-3 text-sm outline-none focus:border-black focus:bg-white"
                placeholder="https://linkedin.com/in/username"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Plan & Billing */}
      <div
        id="billing"
        className="rounded-[28px] bg-white p-7 md:p-9 shadow-[0_4px_45px_rgba(0,0,0,0.05)] border border-black/5 space-y-6 scroll-mt-24"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-black/10">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#c4f041]">
              <ShieldCheck size={18} />
            </span>
            <h2 className="text-xl font-semibold tracking-[-0.02em] text-black">
              Plan &amp; billing
            </h2>
          </div>
          <span className="rounded-full border border-black/20 bg-[#f7f7f5] px-3 py-1 text-[10px] font-mono uppercase">
            {planTier.toLowerCase() === "pro" ? "Pro · AI Interviewer" : "Starter · Free forever"}
          </span>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-[20px] bg-[#f7f7f5] p-6 space-y-3">
            <h3 className="text-base font-semibold text-black">Free forever core suite</h3>
            <ul className="space-y-2 text-xs text-black/75">
              <li className="flex items-center gap-2"><Check size={14} /> Unlimited ATS diagnostics &amp; roasts</li>
              <li className="flex items-center gap-2"><Check size={14} /> Unlimited resume tailoring &amp; PDF</li>
              <li className="flex items-center gap-2"><Check size={14} /> Job search + Kanban app tracker</li>
              <li className="flex items-center gap-2"><Check size={14} /> Unlimited 5-stage rubric mode</li>
              <li className="flex items-center gap-2"><Check size={14} /> 1 free Live AI mock interview trial</li>
            </ul>
          </div>

          <div className="rounded-[20px] bg-[#c4f041] p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <h3 className="text-base font-semibold text-black">Pro — $29/mo</h3>
              <ul className="space-y-2 text-xs text-black/85">
                <li className="flex items-center gap-2"><Check size={14} /> Unlimited Live AI mock interviews</li>
                <li className="flex items-center gap-2"><Check size={14} /> Adaptive AI follow-up questioning</li>
                <li className="flex items-center gap-2"><Check size={14} /> Deep AI-graded post-mortem reports</li>
                <li className="flex items-center gap-2"><Check size={14} /> Priority fast-lane AI routing</li>
              </ul>
            </div>

            {planTier.toLowerCase() === "pro" ? (
              <div className="rounded-full bg-black text-white py-2.5 text-center text-xs font-semibold">
                Pro plan active
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMessage({
                    text: "Pro checkout is opening soon — reach out for early access.",
                    type: "info",
                  });
                  setTimeout(() => setMessage(null), 4000);
                }}
                className="w-full rounded-full bg-black text-white py-3 text-xs font-semibold hover:bg-[#1e1e1e] transition-colors cursor-pointer"
              >
                Upgrade to Pro
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Toast */}
      {message && (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`fixed bottom-24 right-4 lg:bottom-6 lg:right-6 z-50 flex items-center gap-3 rounded-full px-5 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.14)] text-xs font-semibold ${
            message.type === "success"
              ? "bg-[#c4f041] text-black"
              : message.type === "error"
                ? "bg-[#fa8e66] text-black"
                : "bg-black text-white"
          }`}
        >
          {message.type === "error" && <AlertTriangle size={15} />}
          {message.type === "info" &&
            (saving ? <Loader2 size={15} className="animate-spin" /> : <Info size={15} />)}
          <span>{message.text}</span>
        </motion.div>
      )}
    </div>
  );
}
