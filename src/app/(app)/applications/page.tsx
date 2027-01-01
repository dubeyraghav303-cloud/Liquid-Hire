"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, Play, Plus, Save, Trash2, X } from "lucide-react";
import { createSupabaseBrowserClient } from "@/utils/supabase/client";
import { toSafeHttpUrl } from "@/lib/url";
import BauhausLoader from "@/components/motion/BauhausLoader";

type AppStatus =
  | "saved"
  | "tailored"
  | "applied"
  | "interviewing"
  | "offer"
  | "rejected";

type ApplicationRow = {
  id: string;
  job_id: string | null;
  job_title: string | null;
  company: string | null;
  location: string | null;
  job_url: string | null;
  ats_score: number | null;
  notes: string | null;
  status: string;
  created_at: string;
};

const COLUMNS: Array<{ key: AppStatus; label: string; pill: string }> = [
  { key: "saved", label: "Saved", pill: "bg-[#9ec3d5] text-black" },
  { key: "tailored", label: "Tailored", pill: "bg-[#c4f041] text-black" },
  { key: "applied", label: "Applied", pill: "bg-[#bce6fa] text-black" },
  { key: "interviewing", label: "Interviewing", pill: "bg-[#fa8e66] text-black" },
  { key: "offer", label: "Offer", pill: "bg-[#aac2aa] text-black" },
  { key: "rejected", label: "Rejected", pill: "bg-[#e6e6e6] text-black/70" },
];

export default function ApplicationsPage() {
  const router = useRouter();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);

  const [userId, setUserId] = useState<string | null>(null);
  const [applications, setApplications] = useState<ApplicationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [newLocation, setNewLocation] = useState("Remote");
  const [newUrl, setNewUrl] = useState("");
  const [newStatus, setNewStatus] = useState<AppStatus>("saved");
  const [newNotes, setNewNotes] = useState("");

  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!showAddModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowAddModal(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showAddModal]);

  const fetchApplications = async (uid: string) => {
    const { data, error } = await supabase
      .from("applications")
      .select("*")
      .eq("user_id", uid)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Failed to fetch applications:", error);
      setErrorMsg("Could not load your applications right now. Please refresh and try again.");
      return;
    }
    setApplications((data as ApplicationRow[]) || []);
  };

  useEffect(() => {
    const init = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.replace("/login?next=/applications");
        return;
      }
      setUserId(user.id);
      await fetchApplications(user.id);
      setLoading(false);
    };
    void init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || !newTitle.trim() || submitting) return;
    setSubmitting(true);
    setErrorMsg(null);

    const safeUrl = toSafeHttpUrl(newUrl);
    if (newUrl.trim() && !safeUrl) {
      setErrorMsg("Job URL must start with http:// or https://");
      setSubmitting(false);
      return;
    }

    const { data, error } = await supabase
      .from("applications")
      .insert({
        user_id: userId,
        job_id: "manual",
        job_title: newTitle.trim(),
        company: newCompany.trim() || "Unknown Company",
        location: newLocation.trim() || "Remote",
        job_url: safeUrl,
        status: newStatus,
        notes: newNotes.trim() || null,
      })
      .select()
      .single();

    setSubmitting(false);

    if (error) {
      setErrorMsg("Failed to add application. Please try again.");
      return;
    }

    if (data) {
      setApplications((prev) => [data as ApplicationRow, ...prev]);
    }
    setNewTitle("");
    setNewCompany("");
    setNewLocation("Remote");
    setNewUrl("");
    setNewStatus("saved");
    setNewNotes("");
    setShowAddModal(false);
  };

  const handleStatusChange = async (appId: string, nextStatus: AppStatus) => {
    setApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status: nextStatus } : a))
    );
    if (!userId) return;
    const { error } = await supabase
      .from("applications")
      .update({ status: nextStatus, updated_at: new Date().toISOString() })
      .eq("id", appId)
      .eq("user_id", userId);

    if (error) {
      setErrorMsg("Could not update application stage. Please try again.");
      void fetchApplications(userId);
    }
  };

  const handleSaveNote = async (appId: string) => {
    if (!userId) return;
    setApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, notes: noteDraft } : a))
    );
    setEditingNoteId(null);

    const { error } = await supabase
      .from("applications")
      .update({ notes: noteDraft, updated_at: new Date().toISOString() })
      .eq("id", appId)
      .eq("user_id", userId);

    if (error) {
      setErrorMsg("Could not save note. Please try again.");
      void fetchApplications(userId);
    }
  };

  const handleDelete = async (appId: string) => {
    if (!userId) return;
    setConfirmDeleteId(null);
    setApplications((prev) => prev.filter((a) => a.id !== appId));
    const { error } = await supabase
      .from("applications")
      .delete()
      .eq("id", appId)
      .eq("user_id", userId);
    if (error) {
      setErrorMsg("Could not delete application. Please try again.");
      void fetchApplications(userId);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="rounded-[28px] bg-white border border-black/5 px-10 py-8 shadow-[0_4px_30px_rgba(0,0,0,0.05)]">
          <BauhausLoader label="Loading pipeline..." />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1520px] mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-black/12">
        <div>
          <p className="font-hand text-2xl text-black/65 leading-none mb-1">
            Application CRM
          </p>
          <h1 className="text-4xl font-semibold tracking-[-0.03em] text-black">
            Pipeline tracker
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1e1e1e] transition-colors cursor-pointer"
        >
          <Plus size={16} /> Add application
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-[18px] bg-[#fa8e66] px-5 py-3 text-sm font-medium text-black">
          {errorMsg}
        </div>
      )}

      {/* Loopsii Chapters-style Kanban */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 gap-4">
        {COLUMNS.map((col) => {
          const cards = applications.filter(
            (a) => (a.status || "saved").toLowerCase() === col.key
          );
          return (
            <div
              key={col.key}
              className="rounded-[22px] bg-[#e9e9e7]/70 p-3 flex flex-col min-h-[420px] border border-black/5"
            >
              <div className={`${col.pill} rounded-[12px] px-3 py-2 flex items-center justify-between mb-3`}>
                <span className="text-xs font-semibold tracking-tight">{col.label}</span>
                <span className="text-[10px] font-mono bg-white/60 rounded-full px-2 py-0.5 text-black">
                  {cards.length}
                </span>
              </div>

              <div className="space-y-3 flex-1">
                {cards.length === 0 ? (
                  <div className="rounded-[16px] border border-dashed border-black/15 p-5 text-center text-[11px] font-mono text-black/35 uppercase">
                    Empty
                  </div>
                ) : (
                  <AnimatePresence initial={false}>
                    {cards.map((app) => {
                      const roleTitle = app.job_title || "Untitled Role";
                      return (
                        <motion.div
                          key={app.id}
                          layout
                          initial={{ opacity: 0, scale: 0.94, y: 8 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.92, y: -6 }}
                          transition={{ type: "spring", stiffness: 360, damping: 28 }}
                          className="rounded-[16px] bg-white p-4 shadow-[0_2px_16px_rgba(0,0,0,0.04)] border border-black/5 space-y-3"
                        >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="text-xs font-semibold text-black leading-snug">
                              {roleTitle}
                            </h3>
                            <p className="text-[11px] text-black/55 mt-0.5 truncate">
                              {app.company || "Unknown Company"}
                            </p>
                          </div>
                          {app.ats_score !== null && app.ats_score !== undefined && (
                            <span className="shrink-0 rounded-full bg-[#e2f298] px-2 py-0.5 text-[9px] font-mono text-black">
                              ATS {app.ats_score}
                            </span>
                          )}
                        </div>

                        {app.location && (
                          <p className="text-[10px] font-mono text-black/45 uppercase">
                            {app.location}
                          </p>
                        )}

                        <select
                          aria-label="Change application stage"
                          value={col.key}
                          onChange={(e) =>
                            void handleStatusChange(app.id, e.target.value as AppStatus)
                          }
                          className="w-full rounded-lg border border-black/12 bg-[#f7f7f5] px-2 py-1 text-[11px] font-medium text-black outline-none"
                        >
                          {COLUMNS.map((opt) => (
                            <option key={opt.key} value={opt.key}>
                              {opt.label}
                            </option>
                          ))}
                        </select>

                        {editingNoteId === app.id ? (
                          <div className="space-y-2">
                            <textarea
                              value={noteDraft}
                              onChange={(e) => setNoteDraft(e.target.value)}
                              rows={2}
                              className="w-full rounded-lg border border-black/15 bg-[#f7f7f5] p-2 text-[11px] text-black outline-none"
                              placeholder="Add notes..."
                            />
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => void handleSaveNote(app.id)}
                                className="flex-1 inline-flex items-center justify-center gap-1 rounded-full bg-black text-white py-1 text-[10px] font-semibold cursor-pointer"
                              >
                                <Save size={10} /> Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingNoteId(null)}
                                className="rounded-full border border-black/15 px-2.5 py-1 text-[10px] font-medium cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingNoteId(app.id);
                              setNoteDraft(app.notes || "");
                            }}
                            className="w-full text-left rounded-lg border border-dashed border-black/15 px-2.5 py-1.5 text-[11px] text-black/55 hover:border-black/40 hover:text-black transition-colors cursor-pointer"
                          >
                            {app.notes ? app.notes : "+ Add notes"}
                          </button>
                        )}

                        <div className="flex items-center gap-1.5 pt-2 border-t border-black/8">
                          <button
                            type="button"
                            onClick={() =>
                              router.push(
                                `/interview/${crypto.randomUUID()}?role=${encodeURIComponent(
                                  roleTitle
                                )}`
                              )
                            }
                            className="flex-1 inline-flex items-center justify-center gap-1 rounded-full bg-[#c4f041] px-2.5 py-1 text-[10px] font-semibold text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
                          >
                            <Play size={10} /> Mock
                          </button>
                          {toSafeHttpUrl(app.job_url) && (
                            <a
                              href={toSafeHttpUrl(app.job_url) as string}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Open Job Link"
                              aria-label="Open job link"
                              className="flex h-8 w-8 items-center justify-center rounded-full border border-black/15 text-black/70 hover:bg-black hover:text-white transition-colors"
                            >
                              <ExternalLink size={12} />
                            </a>
                          )}
                          {confirmDeleteId === app.id ? (
                            <button
                              type="button"
                              onClick={() => void handleDelete(app.id)}
                              className="rounded-full bg-[#fa8e66] px-2.5 h-8 text-[10px] font-semibold text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
                            >
                              Confirm
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(app.id)}
                              title="Delete Application"
                              aria-label="Delete application"
                              className="flex h-8 w-8 items-center justify-center rounded-full border border-black/15 text-black/70 hover:bg-[#fa8e66] hover:border-transparent transition-colors cursor-pointer"
                            >
                              <Trash2 size={12} />
                            </button>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                  </AnimatePresence>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowAddModal(false);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-sm p-4"
          >
            <motion.form
              role="dialog"
              aria-modal="true"
              aria-labelledby="new-app-title"
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              onSubmit={(e) => void handleAddApplication(e)}
              className="w-full max-w-lg rounded-[32px] bg-white p-7 md:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.16)] border border-black/5 space-y-5"
            >
            <div className="flex items-center justify-between pb-3 border-b border-black/10">
              <div>
                <p className="font-hand text-xl text-black/60 leading-none">Add role</p>
                <h2 id="new-app-title" className="text-2xl font-semibold tracking-[-0.02em] text-black">
                  New application
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowAddModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-black/15 hover:bg-black hover:text-white transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="text-[11px] font-mono uppercase text-black/60">Job title *</label>
                <input
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Senior Frontend Engineer"
                  className="mt-1 w-full rounded-[14px] border border-black/15 bg-[#f7f7f5] px-4 py-2.5 text-sm outline-none focus:border-black focus:bg-white"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-[11px] font-mono uppercase text-black/60">Company</label>
                  <input
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    placeholder="Acme Corp"
                    className="mt-1 w-full rounded-[14px] border border-black/15 bg-[#f7f7f5] px-4 py-2.5 text-sm outline-none focus:border-black focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono uppercase text-black/60">Location</label>
                  <input
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="Remote"
                    className="mt-1 w-full rounded-[14px] border border-black/15 bg-[#f7f7f5] px-4 py-2.5 text-sm outline-none focus:border-black focus:bg-white"
                  />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-[11px] font-mono uppercase text-black/60">Stage</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as AppStatus)}
                    className="mt-1 w-full rounded-[14px] border border-black/15 bg-[#f7f7f5] px-4 py-2.5 text-sm outline-none focus:border-black"
                  >
                    {COLUMNS.map((c) => (
                      <option key={c.key} value={c.key}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-mono uppercase text-black/60">Job URL</label>
                  <input
                    type="url"
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    placeholder="https://..."
                    className="mt-1 w-full rounded-[14px] border border-black/15 bg-[#f7f7f5] px-4 py-2.5 text-sm outline-none focus:border-black focus:bg-white"
                  />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-mono uppercase text-black/60">Notes</label>
                <textarea
                  rows={3}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Referral contact, salary band, interview dates..."
                  className="mt-1 w-full rounded-[14px] border border-black/15 bg-[#f7f7f5] px-4 py-2.5 text-sm outline-none focus:border-black focus:bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-black py-3.5 text-sm font-semibold text-white hover:bg-[#1e1e1e] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
            >
              {submitting ? "Saving..." : "Save application"}
            </button>
          </motion.form>
        </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
