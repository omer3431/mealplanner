"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import Navbar from "@/components/Navbar";
import PlateRing from "@/components/PlateRing";

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function lastNDays(n) {
  const days = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [goal, setGoal] = useState(2000);
  const [todayLogs, setTodayLogs] = useState([]);
  const [weekTotals, setWeekTotals] = useState({});
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    const days = lastNDays(7);

    const [{ data: goalRow }, { data: logsRaw }] = await Promise.all([
      supabase.from("goals").select("daily_calories").eq("user_id", user.id).single(),
      supabase
        .from("logs")
        .select("id, log_date, servings, meal_type, foods(name, calories, protein, carbs, fat)")
        .eq("user_id", user.id)
        .gte("log_date", days[0])
        .order("created_at", { ascending: false }),
    ]);

    if (goalRow) setGoal(goalRow.daily_calories);

    const totals = {};
    days.forEach((d) => (totals[d] = 0));

    (logsRaw || []).forEach((log) => {
      const cals = (log.foods?.calories || 0) * log.servings;
      if (totals[log.log_date] !== undefined) {
        totals[log.log_date] += cals;
      }
    });

    setWeekTotals(totals);
    setTodayLogs((logsRaw || []).filter((l) => l.log_date === todayISO()));
    setLoading(false);
  }

  async function saveGoal() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const newGoal = Number(goalInput);
    if (!newGoal || newGoal <= 0) return;

    await supabase
      .from("goals")
      .upsert({ user_id: user.id, daily_calories: newGoal });

    setGoal(newGoal);
    setEditingGoal(false);
  }

  const todayConsumed = todayLogs.reduce(
    (sum, l) => sum + (l.foods?.calories || 0) * l.servings,
    0
  );
  const todayProtein = todayLogs.reduce(
    (sum, l) => sum + (l.foods?.protein || 0) * l.servings,
    0
  );
  const todayCarbs = todayLogs.reduce(
    (sum, l) => sum + (l.foods?.carbs || 0) * l.servings,
    0
  );
  const todayFat = todayLogs.reduce(
    (sum, l) => sum + (l.foods?.fat || 0) * l.servings,
    0
  );

  const maxWeekVal = Math.max(...Object.values(weekTotals), goal, 1);

  if (loading) {
    return (
      <main className="min-h-screen">
        <Navbar active="dashboard" />
        <p className="text-center mt-20 text-ink/50">Loading...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      <Navbar active="dashboard" />

      <div className="max-w-4xl mx-auto px-6 py-10">
        <h1 className="font-display text-3xl mb-8">Today</h1>

        <div className="flex flex-col md:flex-row gap-10 items-center md:items-start mb-14">
          <PlateRing
            consumed={todayConsumed}
            goal={goal}
            protein={todayProtein}
            carbs={todayCarbs}
            fat={todayFat}
          />

          <div className="flex-1 w-full">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-medium text-ink/70">Daily goal</h2>
              {editingGoal ? (
                <div className="flex gap-2">
                  <input
                    type="number"
                    autoFocus
                    defaultValue={goal}
                    onChange={(e) => setGoalInput(e.target.value)}
                    className="w-24 px-2 py-1 border border-sage-light rounded-lg text-sm"
                  />
                  <button
                    onClick={saveGoal}
                    className="text-sm text-sage-dark font-medium"
                  >
                    Save
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setGoalInput(String(goal));
                    setEditingGoal(true);
                  }}
                  className="text-sm text-sage-dark font-medium"
                >
                  Edit goal
                </button>
              )}
            </div>

            <h2 className="font-medium text-ink/70 mb-3">Today's meals</h2>
            {todayLogs.length === 0 ? (
              <p className="text-ink/50 text-sm">
                Nothing logged yet today. Head to{" "}
                <span className="text-sage-dark font-medium">Log food</span>{" "}
                to add your first meal.
              </p>
            ) : (
              <ul className="space-y-2">
                {todayLogs.map((log) => (
                  <li
                    key={log.id}
                    className="flex justify-between items-center bg-white px-4 py-2.5 rounded-lg border border-sage-light/60"
                  >
                    <div>
                      <p className="font-medium">{log.foods?.name}</p>
                      <p className="text-xs text-ink/50 capitalize">
                        {log.meal_type} · {log.servings}x serving
                      </p>
                    </div>
                    <span className="font-mono text-sm">
                      {Math.round((log.foods?.calories || 0) * log.servings)} kcal
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div>
          <h2 className="font-medium text-ink/70 mb-4">Last 7 days</h2>
          <div className="flex items-end gap-3 h-40 bg-white rounded-xl border border-sage-light/60 px-6 py-4">
            {Object.entries(weekTotals).map(([date, val]) => (
              <div key={date} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full flex items-end h-28">
                  <div
                    className={`w-full rounded-t-md ${
                      val > goal ? "bg-berry" : "bg-sage"
                    }`}
                    style={{ height: `${(val / maxWeekVal) * 100}%` }}
                  />
                </div>
                <span className="text-xs text-ink/50 font-mono">
                  {new Date(date).toLocaleDateString("en-US", { weekday: "short" })[0]}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
