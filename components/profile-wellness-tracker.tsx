"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";

type PeriodLog = {
  id: string;
  period_start: string;
  period_end: string | null;
  flow_level: "light" | "moderate" | "heavy" | null;
  symptoms_notes: string;
};

type DailyLog = {
  id: string;
  log_date: string;
  breakfast: string;
  lunch: string;
  dinner: string;
  snacks: string;
  water_cups: number;
  notes: string;
};

const today = new Date().toISOString().slice(0, 10);

function showDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00.000Z`));
}

function dayDifference(newer: string, older: string) {
  const newerDay = new Date(`${newer}T00:00:00.000Z`).getTime();
  const olderDay = new Date(`${older}T00:00:00.000Z`).getTime();
  return Math.round((newerDay - olderDay) / 86_400_000);
}

function getTrackerErrorMessage(error: { code?: string; message: string }) {
  if (error.code === "PGRST205" || error.message.includes("period_logs") || error.message.includes("daily_wellness_logs")) {
    return "Wellness tracking needs setup in Supabase. Run supabase/migrations/0003_private_wellness_trackers.sql in the Supabase SQL Editor, then refresh this page.";
  }
  return error.message;
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  maxLength: number;
}) {
  return (
    <label className="block text-xs font-semibold text-[#754b56]">
      {label}
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={maxLength}
        rows={2}
        placeholder={placeholder}
        className="mt-2 w-full resize-y rounded-xl border border-[#eadbd7] bg-[#fffdf9] px-4 py-3 text-sm font-normal outline-none focus:border-[#b98293]"
      />
    </label>
  );
}

export function ProfileWellnessTracker({ userId }: { userId: string }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [periodLogs, setPeriodLogs] = useState<PeriodLog[]>([]);
  const [dailyLogs, setDailyLogs] = useState<DailyLog[]>([]);
  const [periodStart, setPeriodStart] = useState(today);
  const [periodEnd, setPeriodEnd] = useState("");
  const [flowLevel, setFlowLevel] = useState("");
  const [symptomsNotes, setSymptomsNotes] = useState("");
  const [logDate, setLogDate] = useState(today);
  const [breakfast, setBreakfast] = useState("");
  const [lunch, setLunch] = useState("");
  const [dinner, setDinner] = useState("");
  const [snacks, setSnacks] = useState("");
  const [waterCups, setWaterCups] = useState("0");
  const [dailyNotes, setDailyNotes] = useState("");
  const [status, setStatus] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function signOut() {
    setIsSigningOut(true);
    const { error } = await supabase.auth.signOut();
    if (error) {
      setErrorMessage(error.message);
      setIsSigningOut(false);
      return;
    }
    router.push("/join");
    router.refresh();
  }

  useEffect(() => {
    let active = true;
    async function loadLogs() {
      setIsLoading(true);
      setErrorMessage("");
      const [periodResult, dailyResult] = await Promise.all([
        supabase
          .from("period_logs")
          .select("id, period_start, period_end, flow_level, symptoms_notes")
          .eq("user_id", userId)
          .order("period_start", { ascending: false })
          .limit(24),
        supabase
          .from("daily_wellness_logs")
          .select("id, log_date, breakfast, lunch, dinner, snacks, water_cups, notes")
          .eq("user_id", userId)
          .order("log_date", { ascending: false })
          .limit(30),
      ]);

      if (!active) return;
      if (periodResult.error || dailyResult.error) {
        const loadError = periodResult.error ?? dailyResult.error;
        setErrorMessage(loadError ? getTrackerErrorMessage(loadError) : "Could not load your logs.");
      } else {
        setPeriodLogs((periodResult.data ?? []) as PeriodLog[]);
        setDailyLogs((dailyResult.data ?? []) as DailyLog[]);
      }
      setIsLoading(false);
    }

    void loadLogs();
    return () => {
      active = false;
    };
  }, [supabase, userId]);

  useEffect(() => {
    const saved = dailyLogs.find((log) => log.log_date === logDate);
    setBreakfast(saved?.breakfast ?? "");
    setLunch(saved?.lunch ?? "");
    setDinner(saved?.dinner ?? "");
    setSnacks(saved?.snacks ?? "");
    setWaterCups(String(saved?.water_cups ?? 0));
    setDailyNotes(saved?.notes ?? "");
  }, [dailyLogs, logDate]);

  async function savePeriodLog(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("");
    setErrorMessage("");
    setIsSaving(true);
    const { data, error } = await supabase
      .from("period_logs")
      .insert({
        user_id: userId,
        period_start: periodStart,
        period_end: periodEnd || null,
        flow_level: flowLevel || null,
        symptoms_notes: symptomsNotes.trim(),
      })
      .select("id, period_start, period_end, flow_level, symptoms_notes")
      .single();
    setIsSaving(false);

    if (error) {
      setErrorMessage(getTrackerErrorMessage(error));
      return;
    }
    setPeriodLogs((logs) => [data as PeriodLog, ...logs].sort((a, b) => b.period_start.localeCompare(a.period_start)));
    setPeriodEnd("");
    setFlowLevel("");
    setSymptomsNotes("");
    setStatus("Period entry saved.");
  }

  async function saveDailyLog(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("");
    setErrorMessage("");
    setIsSaving(true);
    const { data, error } = await supabase
      .from("daily_wellness_logs")
      .upsert(
        {
          user_id: userId,
          log_date: logDate,
          breakfast: breakfast.trim(),
          lunch: lunch.trim(),
          dinner: dinner.trim(),
          snacks: snacks.trim(),
          water_cups: Number(waterCups),
          notes: dailyNotes.trim(),
        },
        { onConflict: "user_id,log_date" }
      )
      .select("id, log_date, breakfast, lunch, dinner, snacks, water_cups, notes")
      .single();
    setIsSaving(false);

    if (error) {
      setErrorMessage(getTrackerErrorMessage(error));
      return;
    }
    const saved = data as DailyLog;
    setDailyLogs((logs) => [saved, ...logs.filter((log) => log.log_date !== saved.log_date)]
      .sort((a, b) => b.log_date.localeCompare(a.log_date)));
    setStatus("Daily log saved.");
  }

  async function deletePeriodLog(id: string) {
    setStatus("");
    setErrorMessage("");
    const { error } = await supabase.from("period_logs").delete().eq("id", id).eq("user_id", userId);
    if (error) {
      setErrorMessage(getTrackerErrorMessage(error));
      return;
    }
    setPeriodLogs((logs) => logs.filter((log) => log.id !== id));
    setStatus("Period entry deleted.");
  }

  async function deleteDailyLog(id: string) {
    setStatus("");
    setErrorMessage("");
    const { error } = await supabase.from("daily_wellness_logs").delete().eq("id", id).eq("user_id", userId);
    if (error) {
      setErrorMessage(getTrackerErrorMessage(error));
      return;
    }
    setDailyLogs((logs) => logs.filter((log) => log.id !== id));
    setStatus("Daily log deleted.");
  }

  return (
    <div className="wellness-tracker mt-10 min-w-0 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-[#806b70]">Your profile and personal wellness notes</p>
        <button type="button" className="button-secondary" disabled={isSigningOut} onClick={() => void signOut()}>
          {isSigningOut ? "Signing out…" : "Sign out"}
        </button>
      </div>
      <p className="rounded-2xl border border-[#eadbd7] bg-white/70 p-5 text-xs leading-6 text-[#806b70]">
        Tracking is optional. Your account is permitted to access its own logs through the app&apos;s privacy rules. Supabase project owners with database access may still access stored records, so only save details you are comfortable storing.
      </p>

      {errorMessage && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {errorMessage}
        </p>
      )}
      {status && <p role="status" className="rounded-xl bg-[#f8e7a5] p-4 text-sm text-[#754b56]">{status}</p>}
      {isLoading ? (
        <p className="text-sm text-[#806b70]">Loading your private logs…</p>
      ) : (
        <>
          <section className="grid min-w-0 gap-6 lg:grid-cols-2">
            <article className="card min-w-0 p-6 md:p-8">
              <p className="section-kicker">Menstrual &amp; period health</p>
              <h2 className="mt-3 text-2xl font-medium text-[#754b56]">Period tracker</h2>
              <p className="mt-2 text-sm leading-6 text-[#806b70]">
                Record dates and notes for your own reference. This tracker does not predict periods or diagnose health conditions.
              </p>
              <form className="mt-6 space-y-4" onSubmit={savePeriodLog}>
                <label className="block text-xs font-semibold text-[#754b56]">
                  Period start date
                  <input required type="date" max={today} value={periodStart} onChange={(event) => setPeriodStart(event.target.value)} className="mt-2 w-full rounded-xl border border-[#eadbd7] bg-[#fffdf9] px-4 py-3 text-sm font-normal outline-none focus:border-[#b98293]" />
                </label>
                <label className="block text-xs font-semibold text-[#754b56]">
                  Period end date (optional)
                  <input type="date" min={periodStart} max={today} value={periodEnd} onChange={(event) => setPeriodEnd(event.target.value)} className="mt-2 w-full rounded-xl border border-[#eadbd7] bg-[#fffdf9] px-4 py-3 text-sm font-normal outline-none focus:border-[#b98293]" />
                </label>
                <label className="block text-xs font-semibold text-[#754b56]">
                  Flow (optional)
                  <select value={flowLevel} onChange={(event) => setFlowLevel(event.target.value)} className="mt-2 w-full rounded-xl border border-[#eadbd7] bg-[#fffdf9] px-4 py-3 text-sm font-normal outline-none focus:border-[#b98293]">
                    <option value="">Not recorded</option>
                    <option value="light">Light</option>
                    <option value="moderate">Moderate</option>
                    <option value="heavy">Heavy</option>
                  </select>
                </label>
                <Field label="Symptoms or notes (optional)" value={symptomsNotes} onChange={setSymptomsNotes} placeholder="Add a note for yourself" maxLength={2000} />
                <button className="button-primary w-full disabled:opacity-60" type="submit" disabled={isSaving}>
                  {isSaving ? "Saving…" : "Save period entry"}
                </button>
              </form>

              <div className="mt-7 space-y-3">
                <h3 className="text-sm font-semibold text-[#754b56]">Your entries</h3>
                {periodLogs.length === 0 ? (
                  <p className="text-sm text-[#806b70]">No period entries yet.</p>
                ) : periodLogs.map((log, index) => {
                  const gap = index < periodLogs.length - 1
                    ? dayDifference(log.period_start, periodLogs[index + 1].period_start)
                    : null;
                  return (
                    <div key={log.id} className="rounded-xl bg-[#fff8eb] p-4 text-sm text-[#765e65]">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-[#754b56]">{showDate(log.period_start)}</p>
                          {log.period_end && <p className="mt-1 text-xs">Ended {showDate(log.period_end)}</p>}
                          {log.flow_level && <p className="mt-1 text-xs capitalize">Flow: {log.flow_level}</p>}
                          {gap !== null && <p className="mt-1 text-xs">{gap} days since the previous recorded start</p>}
                          {log.symptoms_notes && <p className="mt-2 whitespace-pre-wrap text-xs leading-5">{log.symptoms_notes}</p>}
                        </div>
                        <button type="button" className="text-xs underline underline-offset-2" onClick={() => void deletePeriodLog(log.id)}>
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>

            <article className="card min-w-0 p-6 md:p-8">
              <p className="section-kicker">Daily diet &amp; wellbeing</p>
              <h2 className="mt-3 text-2xl font-medium text-[#754b56]">A gentle daily log</h2>
              <p className="mt-2 text-sm leading-6 text-[#806b70]">
                Note what you ate and your water intake without calorie counting or food scoring.
              </p>
              <form className="mt-6 space-y-4" onSubmit={saveDailyLog}>
                <label className="block text-xs font-semibold text-[#754b56]">
                  Log date
                  <input required type="date" max={today} value={logDate} onChange={(event) => setLogDate(event.target.value)} className="mt-2 w-full rounded-xl border border-[#eadbd7] bg-[#fffdf9] px-4 py-3 text-sm font-normal outline-none focus:border-[#b98293]" />
                </label>
                <Field label="Breakfast" value={breakfast} onChange={setBreakfast} placeholder="What did you have?" maxLength={500} />
                <Field label="Lunch" value={lunch} onChange={setLunch} placeholder="What did you have?" maxLength={500} />
                <Field label="Dinner" value={dinner} onChange={setDinner} placeholder="What did you have?" maxLength={500} />
                <Field label="Snacks (optional)" value={snacks} onChange={setSnacks} placeholder="Anything between meals?" maxLength={500} />
                <label className="block text-xs font-semibold text-[#754b56]">
                  Water (cups)
                  <input required type="number" min="0" max="50" value={waterCups} onChange={(event) => setWaterCups(event.target.value)} className="mt-2 w-full rounded-xl border border-[#eadbd7] bg-[#fffdf9] px-4 py-3 text-sm font-normal outline-none focus:border-[#b98293]" />
                </label>
                <Field label="Daily habits or notes (optional)" value={dailyNotes} onChange={setDailyNotes} placeholder="Movement, rest, or anything you want to remember" maxLength={1000} />
                <button className="button-primary w-full disabled:opacity-60" type="submit" disabled={isSaving}>
                  {isSaving ? "Saving…" : dailyLogs.some((log) => log.log_date === logDate) ? "Update daily log" : "Save daily log"}
                </button>
              </form>

              <div className="mt-7 space-y-3">
                <h3 className="text-sm font-semibold text-[#754b56]">Recent daily logs</h3>
                {dailyLogs.length === 0 ? (
                  <p className="text-sm text-[#806b70]">No daily logs yet.</p>
                ) : dailyLogs.slice(0, 7).map((log) => (
                  <div key={log.id} className="rounded-xl bg-[#fff8eb] p-4 text-sm text-[#765e65]">
                    <div className="flex items-start justify-between gap-3">
                      <button type="button" className="text-left font-semibold text-[#754b56] underline-offset-2 hover:underline" onClick={() => setLogDate(log.log_date)}>
                        {showDate(log.log_date)}
                      </button>
                      <button type="button" className="text-xs underline underline-offset-2" onClick={() => void deleteDailyLog(log.id)}>
                        Delete
                      </button>
                    </div>
                    <p className="mt-2 text-xs">Water: {log.water_cups} cups</p>
                    {log.notes && <p className="mt-1 line-clamp-2 text-xs">{log.notes}</p>}
                  </div>
                ))}
              </div>
            </article>
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <article className="rounded-[22px] bg-[#f8e7a5] p-7">
              <p className="section-kicker">Food ideas</p>
              <h2 className="mt-3 text-2xl font-medium text-[#754b56]">Flexible, everyday meal inspiration</h2>
              <div className="mt-5 space-y-4 text-sm leading-6 text-[#765e65]">
                <p><strong className="text-[#754b56]">Breakfast:</strong> oats or another grain with fruit and a protein you enjoy, such as yogurt, nuts, eggs, or beans.</p>
                <p><strong className="text-[#754b56]">Lunch:</strong> rice, roti, or another grain with dal, beans, paneer, eggs, fish, or another protein, plus vegetables.</p>
                <p><strong className="text-[#754b56]">Snack:</strong> choose what feels satisfying—perhaps fruit, yogurt, nuts, or a familiar snack.</p>
                <p><strong className="text-[#754b56]">Dinner:</strong> a flexible combination of a grain, a protein you enjoy, and vegetables; adapt to your needs and preferences.</p>
              </div>
              <p className="mt-5 border-t border-[#e6d087] pt-4 text-xs leading-5 text-[#765e65]">
                These are general ideas, not a treatment for PCOS or hormonal conditions. There is no single “recovery chart” for everyone. For personal nutrition advice, consult a qualified clinician or registered dietitian.
              </p>
            </article>

            <article className="rounded-[22px] bg-[#f7dce5] p-7">
              <p className="section-kicker">When to seek support</p>
              <h2 className="mt-3 text-2xl font-medium text-[#754b56]">Your notes can help start a conversation</h2>
              <p className="mt-4 text-sm leading-7 text-[#765e65]">
                If you miss a period or notice a repeated change from your usual pattern, consider booking a conversation with a qualified healthcare professional. You may find it useful to bring your recorded dates, symptoms, medicines, and questions.
              </p>
              <p className="mt-4 text-sm leading-7 text-[#765e65]">
                This tracker is for personal notes only. It cannot explain the cause of a cycle change or replace medical care. If symptoms feel severe or urgent, seek medical help promptly.
              </p>
            </article>
          </section>
        </>
      )}
    </div>
  );
}
