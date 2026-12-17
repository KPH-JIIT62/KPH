"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Bell, CalendarDays, CheckCircle2, Clock3, ExternalLink, Megaphone, Send } from "lucide-react";
import { useAccount } from "@/components/account-provider";
import { useAuth } from "@/components/auth-provider";
import { ApiError, apiFetch } from "@/lib/api";

type Announcement = { id: string; title: string; body: string; linkUrl: string | null; createdAt: string; authorName: string };

export default function CodefiedPage() {
  const { user } = useAuth();
  const { account, saveProfile } = useAccount();
  const [registered, setRegistered] = useState(false);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [handle, setHandle] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const refresh = useCallback(async () => {
    if (!user) { setLoading(false); return; }
    setLoading(true);
    try {
      const token = await user.getIdToken();
      const result = await apiFetch<{ registered: boolean; announcements: Announcement[] }>("/api/codefied", token);
      setRegistered(result.registered);
      setAnnouncements(result.announcements);
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Could not load Codefied.");
    } finally { setLoading(false); }
  }, [user]);

  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => { setHandle(account?.profile.codeforcesHandle || ""); }, [account?.profile.codeforcesHandle]);
  const profileReady = Boolean(account?.displayName.trim() && account.profile.enrollmentNo && account.profile.batch && account.profile.academic.yearOfStudyLabel);
  const canRegister = profileReady && /^[A-Za-z0-9_.-]{3,24}$/.test(handle.trim()) && !registered;

  async function register(formEvent: FormEvent) {
    formEvent.preventDefault();
    if (!user || !canRegister) return;
    setBusy(true); setError(""); setNotice("");
    try {
      if (handle.trim() !== account?.profile.codeforcesHandle) {
        await saveProfile({ enrollmentNo: account?.profile.enrollmentNo || "", batch: account?.profile.batch || "", codeforcesHandle: handle.trim() });
      }
      const token = await user.getIdToken();
      await apiFetch("/api/codefied/register", token, { method: "POST", body: { codeforcesHandle: handle.trim() } });
      setRegistered(true); setNotice("You’re registered for Codefied 26.2.");
      await refresh();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Registration failed. Please try again.");
    } finally { setBusy(false); }
  }

  async function postAnnouncement(formEvent: FormEvent) {
    formEvent.preventDefault();
    if (!user) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const token = await user.getIdToken();
      const result = await apiFetch<{ announcement: Announcement }>("/api/codefied/announcements", token, { method: "POST", body: { title, body, linkUrl } });
      setAnnouncements((items) => [result.announcement, ...items]);
      setTitle(""); setBody(""); setLinkUrl(""); setNotice("Announcement posted for registered participants.");
    } catch (cause) { setError(cause instanceof ApiError ? cause.message : "Could not post the announcement."); }
    finally { setBusy(false); }
  }

  return (
    <div className="section-page codefied-page">
      <header className="page-heading">
        <div className="codefied-eyebrow"><span className="codefied-mark" aria-hidden="true">CF</span> WINTER BREAK · STARTS 20 NOVEMBER 2026</div>
        <h1>Codefied 26.2</h1>
        <p>Codefied 26.2 is a 14-day competitive programming challenge by Knuth Programming Hub, hosted on Codeforces. Test your problem-solving skills, compete individually, and push your rating beyond limits. One goal, one challenge, one step closer to levelling up!</p>
      </header>
      <div className="codefied-layout">
        <main className="codefied-main">
          <section className="panel codefied-info">
            <PanelHeading icon={<CalendarDays size={18}/>} title="Event format" subtitle="Everything you need to know before you register." />
            <div className="codefied-facts">
              <article><Clock3 size={17}/><div><strong>2 problems each day</strong><span>Two Codeforces questions are posted at 12:00 PM.</span></div></article>
              <article><Clock3 size={17}/><div><strong>24 hours to solve</strong><span>Each day’s problems stay open for a full 24 hours.</span></div></article>
              <article><CheckCircle2 size={17}/><div><strong>Day wise leaderboard</strong><span>Daily standings and the final 14 day leaderboard will be published from uploaded results.</span></div></article>
            </div>
            <p className="codefied-note">Codefied 26.2 starts on 20 November 2026. Contest links and daily updates will be shared in the announcements panel.</p>
          </section>

          <section className="panel codefied-register">
            <PanelHeading icon={<CheckCircle2 size={18}/>} title="Registration" subtitle="Your student details are filled from your profile." />
            {!user ? <div className="codefied-success"><CheckCircle2 size={19}/><div><strong>Login required to register</strong><span>Sign in with your JIIT account to complete your registration.</span><Link className="button button-primary codefied-login-cta" href={`/login?next=${encodeURIComponent("/dashboard/codefied-26-2")}`}>Register for Codefied 26.2</Link></div></div> : registered ? <div className="codefied-success"><CheckCircle2 size={19}/><div><strong>You’re registered</strong><span>Watch the announcements panel for daily problem links and updates.</span></div></div> : (
              <form onSubmit={register} className="codefied-form">
                <div className="codefied-fields">
                  <ReadOnlyField label="Name" value={account?.displayName}/>
                  <ReadOnlyField label="Enrollment number" value={account?.profile.enrollmentNo}/>
                  <ReadOnlyField label="Batch" value={account?.profile.batch}/>
                  <ReadOnlyField label="Year of study" value={account?.profile.academic.yearOfStudyLabel}/>
                  <label className="profile-field codefied-handle"><span>Codeforces user ID <b aria-hidden="true">*</b></span><input value={handle} onChange={(e) => setHandle(e.target.value)} placeholder="Your Codeforces handle" autoComplete="off" required maxLength={24} readOnly={Boolean(account?.profile.codeforcesHandle)} aria-describedby="codefied-handle-help"/><small id="codefied-handle-help">{account?.profile.codeforcesHandle ? "From your profile and locked. Update it in your profile settings." : "Add your Codeforces ID; it will also be saved to your profile."}</small></label>
                </div>
                {!profileReady && <p className="form-error">Complete your name and academic details in your profile before registering.</p>}
                {error && <p className="form-error" role="alert">{error}</p>}
                {notice && <p className="codefied-inline-success" role="status">{notice}</p>}
                <button className="button button-primary" disabled={!canRegister || busy}>{busy ? "Registering…" : "Register for Codefied 26.2"}</button>
              </form>
            )}
          </section>
        </main>

        <aside className="panel codefied-announcements">
          <PanelHeading icon={<Bell size={18}/>} title="Announcements" subtitle="Event links and important updates." />
          {account?.role === "ADMIN" && <form className="codefied-admin-form" onSubmit={postAnnouncement}>
            <div className="codefied-admin-label"><Megaphone size={15}/> Admin announcement</div>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Announcement title" aria-label="Announcement title" required maxLength={120}/>
            <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Share contest link details or an update" aria-label="Announcement message" required rows={3} maxLength={5000}/>
            <input value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="Optional https:// link" aria-label="Optional announcement link" type="url"/>
            <button className="button button-primary" disabled={busy || !title.trim() || !body.trim()}><Send size={14}/>{busy ? "Posting…" : "Post announcement"}</button>
          </form>}
          {notice && account?.role === "ADMIN" && <p className="codefied-inline-success" role="status">{notice}</p>}
          {error && account?.role === "ADMIN" && !registered && <p className="form-error" role="alert">{error}</p>}
          {!registered ? <div className="codefied-locked"><Bell size={18}/><p>Register for Codefied 26.2 to see announcements, contest links, and daily updates.</p></div> : loading ? <p className="panel-help">Loading announcements…</p> : announcements.length ? <div className="codefied-announcement-list">{announcements.map((item) => <article className="codefied-announcement" key={item.id}><div className="codefied-announcement-meta">{new Date(item.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })} · {item.authorName}</div><h3>{item.title}</h3><p>{item.body}</p>{item.linkUrl && <a href={item.linkUrl} target="_blank" rel="noreferrer">Open event link <ExternalLink size={13}/></a>}</article>)}</div> : <div className="codefied-empty"><Megaphone size={20}/><strong>No announcements yet</strong><span>Daily links and event updates will appear here.</span></div>}
        </aside>
      </div>
    </div>
  );
}

function PanelHeading({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle: string }) {
  return <div className="codefied-panel-heading"><div className="codefied-icon">{icon}</div><div><h2>{title}</h2><p>{subtitle}</p></div></div>;
}

function ReadOnlyField({ label, value }: { label: string; value?: string | null }) {
  return <div className="profile-field"><span>{label} <b aria-hidden="true">*</b></span><input value={value || ""} placeholder="Add this in your profile" readOnly aria-label={label}/></div>;
}
