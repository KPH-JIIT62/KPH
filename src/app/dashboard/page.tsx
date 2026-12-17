"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Clock3, Code2 } from "lucide-react";
import { useContests } from "@/lib/use-contests";
import { useSessions } from "@/lib/use-sessions";
import { DashboardGreeting } from "@/components/dashboard/dashboard-greeting";
import { UpcomingContests } from "@/components/dashboard/upcoming-contests";
import { UpcomingSessions } from "@/components/dashboard/upcoming-sessions";
import AITextLoading from "@/components/ui/ai-text-loading";

// If one list can't load, say so for that list only (the other still shows), with its own "Try again".
function LoadFailed({ error, retry }: { error: string; retry: () => void }) {
  return (
    <div role="alert">
      <p className="form-error">{error}</p>
      <button className="button button-secondary" onClick={retry}>Try again</button>
    </div>
  );
}

// A greeting, then "Upcoming Contests" and "Upcoming Sessions". Both come straight from the database,
// so a new contest or session appears here by itself.
export default function DashboardPage() {
  const contests = useContests();
  const sessions = useSessions();
  const loading = contests.state.status === "loading" || sessions.state.status === "loading";

  let body: ReactNode = (
    <>
      {contests.state.status === "error" ? <LoadFailed error={contests.state.error} retry={contests.retry} /> : <UpcomingContests contests={contests.state.contests} />}
      {sessions.state.status === "error" ? <LoadFailed error={sessions.state.error} retry={sessions.retry} /> : <UpcomingSessions sessions={sessions.state.sessions} />}
    </>
  );
  if (loading) body = <AITextLoading />; // one loader, not one per section

  return (
    <div className="section-page">
      <DashboardGreeting />
      <section className="dashboard-codefied" aria-labelledby="dashboard-codefied-title">
        <div className="dashboard-codefied-copy">
          <span className="dashboard-codefied-kicker"><Code2 size={14} /> WINTER BREAK · 14 DAYS</span>
          <h2 id="dashboard-codefied-title">Codefied 26.2</h2>
          <p>Two Codeforces problems every day at 12 PM, with 24 hours to solve. Follow daily standings and the final leaderboard.</p>
          <div className="dashboard-codefied-meta"><Clock3 size={14} /> Daily problems · 24 hour window</div>
        </div>
        <Link href="/dashboard/codefied-26-2" className="button button-primary dashboard-codefied-register">
          Register <ArrowRight size={15} />
        </Link>
      </section>
      {body}
    </div>
  );
}
