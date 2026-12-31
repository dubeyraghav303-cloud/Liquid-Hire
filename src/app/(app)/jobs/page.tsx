import { createSupabaseServerClient } from "@/utils/supabase/server";
import { API_BASE } from "@/lib/config";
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

async function fetchExternalJobs(
  query: string,
  location: string,
  internshipsOnly: boolean,
  accessToken?: string
): Promise<Job[]> {
  try {
    const searchTerm = query.trim();
    if (!searchTerm) return [];
    const searchLocation = location.trim() || "Remote";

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
      cache: "no-store",
    });

    if (!res.ok) {
      console.error("Backend scrape failed", res.status, await res.text());
      return [];
    }

    const json = await res.json();
    return (json.jobs || []).map((j: Job) => ({
      ...j,
      source: "external" as const,
    }));
  } catch (err) {
    console.error("Job fetch failed:", err);
    return [];
  }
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
