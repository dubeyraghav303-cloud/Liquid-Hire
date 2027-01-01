import { createSupabaseServerClient } from "@/utils/supabase/server";
import { API_BASE } from "@/lib/config";
import { toSafeHttpUrl } from "@/lib/url";
import JobSearchForm from "./JobSearchForm";
import JobList from "./JobList";
import { Suspense } from "react";

type Job = {
  id?: string | number;
  title: string;
  company?: string;
  location?: string;
  source: "internal" | "external";
  url?: string;
  description?: string;
  snippet?: string;
};

type Props = {
  searchParams: Promise<{ q?: string; location?: string; internships?: string }>;
};

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchRemotiveFallback(
  query: string,
  internshipsOnly: boolean
): Promise<Job[]> {
  try {
    const search = internshipsOnly ? `${query} intern` : query;
    const url = `https://remotive.com/api/remote-jobs?search=${encodeURIComponent(search)}&limit=15`;
    const res = await fetch(url, {
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      jobs?: Array<{
        id?: number;
        title?: string;
        company_name?: string;
        candidate_required_location?: string;
        url?: string;
        description?: string;
      }>;
    };
    const items = Array.isArray(data.jobs) ? data.jobs.slice(0, 15) : [];
    return items.map((j) => {
      const desc = stripHtml(j.description || "");
      return {
        id: j.id ? `remotive-${j.id}` : undefined,
        title: j.title || "Remote Role",
        company: j.company_name || "Unknown Company",
        location: j.candidate_required_location || "Remote",
        url: toSafeHttpUrl(j.url) || undefined,
        description: desc.slice(0, 6000),
        snippet: desc ? desc.slice(0, 200) + (desc.length > 200 ? "..." : "") : undefined,
        source: "external" as const,
      };
    });
  } catch (err) {
    console.error("Remotive fallback fetch failed:", err);
    return [];
  }
}

async function fetchExternalJobs(
  query: string,
  location: string,
  internshipsOnly: boolean,
  accessToken?: string
): Promise<Job[]> {
  const searchTerm = query.trim();
  if (!searchTerm) return [];
  const searchLocation = location.trim() || "Remote";

  try {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }

    const res = await fetch(`${API_BASE}/api/jobs`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        query: searchTerm,
        location: searchLocation,
        internships_only: internshipsOnly,
      }),
      signal: AbortSignal.timeout(12000),
      cache: "no-store",
    });

    if (res.ok) {
      const json = await res.json();
      const jobs: Job[] = (json.jobs || []).map((j: Job) => ({
        ...j,
        url: toSafeHttpUrl(j.url) || undefined,
        source: "external" as const,
      }));
      if (jobs.length > 0) return jobs;
    } else {
      console.error("Backend scrape failed", res.status, await res.text());
    }
  } catch (err) {
    console.error("Render job fetch unavailable, falling back to Remotive:", err);
  }

  return fetchRemotiveFallback(searchTerm, internshipsOnly);
}

async function JobsContent({
  query,
  loc,
  internshipsOnly,
}: {
  query: string;
  loc: string;
  internshipsOnly: boolean;
}) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const { data: internalJobs = [] } = await supabase
    .from("jobs")
    .select("id, title, company, location, description")
    .ilike("title", `%${query || ""}%`)
    .limit(5);

  const externalJobs = await fetchExternalJobs(
    query,
    loc,
    internshipsOnly,
    session?.access_token
  );

  const combined: Job[] = [
    ...(internalJobs || []).map((j) => {
      const desc = typeof j.description === "string" ? j.description : "";
      return {
        ...j,
        description: desc,
        snippet: desc ? desc.slice(0, 200) + (desc.length > 200 ? "..." : "") : undefined,
        source: "internal" as const,
      };
    }),
    ...externalJobs,
  ];

  return <JobList jobs={combined} query={query} location={loc} />;
}

export default async function JobsPage({ searchParams }: Props) {
  const { q = "", location = "", internships = "" } = await searchParams;
  const internshipsOnly = internships === "true";

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8">
      <JobSearchForm
        initialQuery={q}
        initialLocation={location}
        initialInternshipsOnly={internshipsOnly}
      />

      <Suspense
        key={`${q}-${location}-${internships}`}
        fallback={
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-56 w-full rounded-[24px] bg-white p-7 border border-black/5 shadow-[0_4px_35px_rgba(0,0,0,0.04)] flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="h-6 w-2/3 rounded-full loopsii-shimmer" />
                  <div className="h-4 w-1/3 rounded-full loopsii-shimmer" />
                  <div className="h-3 w-full rounded-full loopsii-shimmer mt-4" />
                  <div className="h-3 w-4/5 rounded-full loopsii-shimmer" />
                </div>
                <div className="flex justify-between border-t border-black/8 pt-4">
                  <div className="h-4 w-16 rounded-full loopsii-shimmer" />
                  <div className="flex gap-2">
                    <div className="h-8 w-20 rounded-full loopsii-shimmer" />
                    <div className="h-8 w-20 rounded-full loopsii-shimmer" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        }
      >
        <JobsContent query={q} loc={location} internshipsOnly={internshipsOnly} />
      </Suspense>
    </div>
  );
}
