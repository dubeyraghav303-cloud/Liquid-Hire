"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  Kanban,
  Play,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/utils/supabase/client";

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

const COLUMNS: Array<{ key: AppStatus; label: string; bg: string; text?: string }> = [
  { key: "saved", label: "SAVED", bg: "bg-white" },
  { key: "tailored", label: "TAILORED", bg: "bg-[#EAFF00]" },
  { key: "applied", label: "APPLIED", bg: "bg-[#00E5FF]" },
  { key: "interviewing", label: "INTERVIEWING", bg: "bg-[#7B61FF]", text: "text-white" },
  { key: "offer", label: "OFFER", bg: "bg-[#00FF85]" },
  { key: "rejected", label: "REJECTED", bg: "bg-[#FF3366]", text: "text-white" },
];

export default function ApplicationsPage() {
  const router = useRouter();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);

  const [userId, setUserId] = useState<string | null>(null);
  const [applications, setApplications] = useState<ApplicationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Add Form
  const [newTitle, setNewTitle] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [newLocation, setNewLocation] = useState("Remote");
  const [newUrl, setNewUrl] = useState("");
  const [newStatus, setNewStatus] = useState<AppStatus>("saved");
  const [newNotes, setNewNotes] = useState("");

  // Inline note editing
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");

  const fetchApplications = async (uid: string) => {
    const { data, error } = await supabase
      .from("applications")
      .select("*")
      .eq("user_id", uid)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Failed to fetch applications:", error);
      setErrorMsg("Could not load applications. Ensure Track B SQL migration is applied.");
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
    if (!userId || !newTitle.trim()) return;
    setErrorMsg(null);

    const { data, error } = await supabase
      .from("applications")
      .insert({
        user_id: userId,
        job_id: "manual",
        job_title: newTitle.trim(),
        company: newCompany.trim() || "Unknown Company",
        location: newLocation.trim() || "Remote",
        job_url: newUrl.trim() || null,
        status: newStatus,
        notes: newNotes.trim() || null,
      })
      .select()
      .single();

    if (error) {
      setErrorMsg(`Failed to add application: ${error.message}`);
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
    const { error } = await supabase
      .from("applications")
      .update({ status: nextStatus, updated_at: new Date().toISOString() })
      .eq("id", appId);

    if (error) {
      setErrorMsg(`Status update failed: ${error.message}`);
      if (userId) void fetchApplications(userId);
    }
  };

  const handleSaveNote = async (appId: string) => {
    setApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, notes: noteDraft } : a))
    );
    setEditingNoteId(null);

    const { error } = await supabase
      .from("applications")
      .update({ notes: noteDraft, updated_at: new Date().toISOString() })
      .eq("id", appId);

    if (error) {
      setErrorMsg(`Note update failed: ${error.message}`);
    }
  };

  const handleDelete = async (appId: string) => {
    setApplications((prev) => prev.filter((a) => a.id !== appId));
    const { error } = await supabase.from("applications").delete().eq("id", appId);
    if (error) {
      setErrorMsg(`Delete failed: ${error.message}`);
      if (userId) void fetchApplications(userId);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-120px)] items-center justify-center bg-[#FFFBED]">
        <div className="border-8 border-black bg-[#EAFF00] px-8 py-4 text-xl font-black uppercase shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          LOADING TRACKER...
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto space-y-8 px-1">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b-8 border-black pb-6 mt-4">
        <div>
          <p className="inline-flex items-center gap-2 bg-[#00E5FF] border-4 border-black px-3 py-1 text-xs font-black uppercase text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <Kanban size={16} strokeWidth={3} /> APPLICATION CRM
          </p>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-black uppercase tracking-tighter mt-4">
            PIPELINE TRACKER
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-3 border-8 border-black bg-[#FF3366] px-6 py-4 text-xl font-black uppercase text-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:bg-black hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all"
        >
          <Plus size={24} strokeWidth={3} /> ADD APPLICATION
        </button>
      </div>

      {errorMsg && (
        <div className="border-4 border-black bg-[#FF3366] text-white p-4 font-black uppercase shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
          {errorMsg}
        </div>
      )}

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 gap-5">
        {COLUMNS.map((col) => {
          const cards = applications.filter((a) => (a.status || "saved").toLowerCase() === col.key);
          return (
            <div
              key={col.key}
              className="flex flex-col border-8 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] min-h-[420px]"
            >
              <div
                className={`border-b-8 border-black p-4 flex items-center justify-between ${col.bg} ${
                  col.text || "text-black"
                }`}
              >
                <span className="text-sm font-black uppercase tracking-wider">{col.label}</span>
                <span className="border-2 border-black bg-white text-black px-2 py-0.5 text-xs font-black">
                  {cards.length}
                </span>
              </div>

              <div className="p-3 space-y-4 flex-1 bg-[#FFFBED]">
                {cards.length === 0 ? (
                  <div className="border-4 border-dashed border-black/20 p-4 text-center text-xs font-black uppercase text-black/40">
                    EMPTY
                  </div>
                ) : (
                  cards.map((app) => {
                    const roleTitle = app.job_title || "Untitled Role";
                    return (
                      <div
                        key={app.id}
                        className="border-4 border-black bg-white p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-black uppercase text-black leading-tight">
                              {roleTitle}
                            </h3>
                            <p className="text-xs font-bold uppercase text-black/70 mt-1">
                              {app.company || "Unknown Company"}
                            </p>
                          </div>
                          {app.ats_score !== null && app.ats_score !== undefined && (
                            <span className="shrink-0 border-2 border-black bg-[#EAFF00] px-1.5 py-0.5 text-[10px] font-black text-black">
                              ATS {app.ats_score}
                            </span>
                          )}
                        </div>

                        {app.location && (
                          <p className="text-[10px] font-black uppercase text-black/50">
                            {app.location}
                          </p>
                        )}

                        {/* Stage Selector */}
                        <select
                          aria-label="Change application stage"
                          value={col.key}
                          onChange={(e) =>
                            void handleStatusChange(app.id, e.target.value as AppStatus)
                          }
                          className="w-full border-2 border-black bg-[#FFFBED] px-2 py-1.5 text-xs font-black uppercase text-black outline-none"
                        >
                          {COLUMNS.map((opt) => (
                            <option key={opt.key} value={opt.key}>
                              {opt.label}
                            </option>
                          ))}
                        </select>

                        {/* Notes */}
                        {editingNoteId === app.id ? (
                          <div className="space-y-2">
                            <textarea
                              value={noteDraft}
                              onChange={(e) => setNoteDraft(e.target.value)}
                              rows={2}
                              className="w-full border-2 border-black bg-[#FFFBED] p-2 text-xs font-bold text-black outline-none"
                              placeholder="Add recruiter notes..."
                            />
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => void handleSaveNote(app.id)}
                                className="flex-1 flex items-center justify-center gap-1 border-2 border-black bg-[#EAFF00] py-1 text-[10px] font-black uppercase"
                              >
                                <Save size={12} strokeWidth={3} /> SAVE
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingNoteId(null)}
                                className="border-2 border-black bg-white px-2 py-1 text-[10px] font-black uppercase"
                              >
                                CANCEL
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
                            className="w-full text-left border-2 border-dashed border-black/30 p-2 text-[11px] font-bold text-black/70 hover:border-black hover:text-black transition-colors"
                          >
                            {app.notes ? app.notes : "+ Add notes"}
                          </button>
                        )}

                        {/* Card Actions */}
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t-2 border-black">
                          <button
                            type="button"
                            onClick={() =>
                              router.push(
                                `/interview/${crypto.randomUUID()}?role=${encodeURIComponent(
                                  roleTitle
                                )}`
                              )
                            }
                            className="flex-1 flex items-center justify-center gap-1 border-2 border-black bg-[#00E5FF] px-2 py-1.5 text-[10px] font-black uppercase text-black hover:bg-black hover:text-white transition-colors"
                          >
                            <Play size={12} strokeWidth={3} /> MOCK
                          </button>
                          {app.job_url && (
                            <a
                              href={app.job_url}
                              target="_blank"
                              rel="noreferrer"
                              title="Open Job Link"
                              className="border-2 border-black bg-white p-1.5 hover:bg-[#EAFF00]"
                            >
                              <ExternalLink size={12} strokeWidth={3} />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => void handleDelete(app.id)}
                            title="Delete Application"
                            className="border-2 border-black bg-white p-1.5 hover:bg-[#FF3366] hover:text-white"
                          >
                            <Trash2 size={12} strokeWidth={3} />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Application Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <form
            onSubmit={(e) => void handleAddApplication(e)}
            className="w-full max-w-lg border-8 border-black bg-white p-6 md:p-8 shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] space-y-5"
          >
            <div className="flex items-center justify-between border-b-4 border-black pb-4">
              <h2 className="text-2xl font-black uppercase text-black">NEW APPLICATION</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="border-4 border-black bg-[#FF3366] text-white p-1.5"
              >
                <X size={20} strokeWidth={3} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-black uppercase text-black">Job Title *</label>
                <input
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="E.G. SENIOR FRONTEND ENGINEER"
                  className="mt-1 w-full border-4 border-black bg-[#FFFBED] px-3 py-2.5 font-bold text-black outline-none focus:bg-[#EAFF00]"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-black uppercase text-black">Company</label>
                  <input
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    placeholder="E.G. ACME CORP"
                    className="mt-1 w-full border-4 border-black bg-[#FFFBED] px-3 py-2.5 font-bold text-black outline-none focus:bg-[#EAFF00]"
                  />
                </div>
                <div>
                  <label className="text-xs font-black uppercase text-black">Location</label>
                  <input
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="REMOTE"
                    className="mt-1 w-full border-4 border-black bg-[#FFFBED] px-3 py-2.5 font-bold text-black outline-none focus:bg-[#EAFF00]"
                  />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-black uppercase text-black">Stage</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as AppStatus)}
                    className="mt-1 w-full border-4 border-black bg-[#FFFBED] px-3 py-2.5 font-black uppercase text-black outline-none"
                  >
                    {COLUMNS.map((c) => (
                      <option key={c.key} value={c.key}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-black uppercase text-black">Job URL</label>
                  <input
                    type="url"
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    placeholder="https://..."
                    className="mt-1 w-full border-4 border-black bg-[#FFFBED] px-3 py-2.5 font-bold text-black outline-none focus:bg-[#EAFF00]"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-black uppercase text-black">Notes</label>
                <textarea
                  rows={3}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Referral contact, salary band, interview dates..."
                  className="mt-1 w-full border-4 border-black bg-[#FFFBED] px-3 py-2.5 font-bold text-black outline-none focus:bg-[#EAFF00]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full border-4 border-black bg-black text-white py-4 text-xl font-black uppercase shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:bg-[#00E5FF] hover:text-black hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all"
            >
              SAVE APPLICATION
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
