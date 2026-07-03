"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import Navbar from "@/components/Navbar";

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default function WeightPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [entries, setEntries] = useState([]);
  const [weightInput, setWeightInput] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadEntries();
  }, []);

  async function loadEntries() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    const { data } = await supabase
      .from("weight_logs")
      .select("*")
      .eq("user_id", user.id)
      .order("log_date", { ascending: true });

    setEntries(data || []);
    setLoading(false);
  }

  async function handleAddWeight(e) {
    e.preventDefault();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const value = Number(weightInput);
    if (!value || value <= 0) return;

    // Upsert-like behavior: replace today's entry if one already exists.
    const existing = entries.find((en) => en.log_date === todayISO());

    if (existing) {
      await supabase
        .from("weight_logs")
        .update({ weight: value })
        .eq("id", existing.id);
    } else {
      await supabase.from("weight_logs").insert({
        user_id: user.id,
        weight: value,
        log_date: todayISO(),
      });
    }

    setWeightInput("");
    setMessage("Weight logged for today");
    setTimeout(() => setMessage(""), 2000);
    loadEntries();
  }

  const recent = entries.slice(-14);
  const values = recent.map((e) => e.weight);
  const min = values.length ? Math.min(...values) : 0;
  const max = values.length ? Math.max(...values) : 1;
  const range = max - min || 1;

  const latest = entries[entries.length - 1];
  const first = entries[0];
  const change = latest && first ? latest.weight - first.weight : 0;

  return (
    <main className="min-h-screen">
      <Navbar active="weight" />

      <div className="max-w-2xl mx-auto px-6 py-10">
        <h1 className="font-display text-3xl mb-8">Weight</h1>

        <form
          onSubmit={handleAddWeight}
          className="flex gap-2 items-end mb-8 bg-white border border-sage-light/60 rounded-xl p-5"
        >
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1">
              Today's weight
            </label>
            <input
              type="number"
              step="0.1"
              placeholder="e.g. 154.2"
              required
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              className="w-full px-3 py-2 border border-sage-light rounded-lg text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-sage text-white rounded-plate text-sm font-medium hover:bg-sage-dark transition-colors"
          >
            Log weight
          </button>
        </form>

        {message && (
          <p className="mb-6 text-sm text-sage-dark bg-sage-light px-4 py-2 rounded-lg">
            {message}
          </p>
        )}

        {loading ? (
          <p className="text-ink/50 text-sm">Loading...</p>
        ) : entries.length === 0 ? (
          <p className="text-ink/50 text-sm">
            No weight logged yet. Add your first entry above.
          </p>
        ) : (
          <>
            <div className="flex gap-6 mb-6">
              <div>
                <p className="text-xs text-ink/50 uppercase tracking-wide">
                  Latest
                </p>
                <p className="font-mono text-2xl">{latest.weight}</p>
              </div>
              <div>
                <p className="text-xs text-ink/50 uppercase tracking-wide">
                  Change (all time)
                </p>
                <p
                  className={`font-mono text-2xl ${
                    change > 0 ? "text-berry" : change < 0 ? "text-sage-dark" : ""
                  }`}
                >
                  {change > 0 ? "+" : ""}
                  {change.toFixed(1)}
                </p>
              </div>
            </div>

            <h2 className="font-medium text-ink/70 mb-3">
              Last {recent.length} entries
            </h2>
            <div className="flex items-end gap-2 h-40 bg-white rounded-xl border border-sage-light/60 px-6 py-4">
              {recent.map((entry) => {
                const heightPct = ((entry.weight - min) / range) * 80 + 10;
                return (
                  <div
                    key={entry.id}
                    className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
                  >
                    <div
                      className="w-full bg-sage rounded-t-md"
                      style={{ height: `${heightPct}%` }}
                      title={`${entry.weight} on ${entry.log_date}`}
                    />
                    <span className="text-[10px] text-ink/40 font-mono">
                      {new Date(entry.log_date).getDate()}
                    </span>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
