"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function MealTemplates({ foods, onLogged }) {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [templateName, setTemplateName] = useState("");
  const [selected, setSelected] = useState({}); // food_id -> servings (or false if not selected)

  useEffect(() => {
    loadTemplates();
  }, []);

  async function loadTemplates() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("meal_templates")
      .select("id, name, meal_template_items(id, servings, foods(id, name, calories))")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    setTemplates(data || []);
    setLoading(false);
  }

  function toggleFood(foodId) {
    setSelected((s) => {
      const next = { ...s };
      if (next[foodId]) {
        delete next[foodId];
      } else {
        next[foodId] = 1;
      }
      return next;
    });
  }

  function setFoodServings(foodId, value) {
    setSelected((s) => ({ ...s, [foodId]: Number(value) }));
  }

  async function handleSaveTemplate(e) {
    e.preventDefault();
    const foodIds = Object.keys(selected);
    if (!templateName || foodIds.length === 0) return;

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data: template, error } = await supabase
      .from("meal_templates")
      .insert({ user_id: user.id, name: templateName })
      .select()
      .single();

    if (error || !template) return;

    const items = foodIds.map((foodId) => ({
      template_id: template.id,
      food_id: foodId,
      servings: selected[foodId],
    }));

    await supabase.from("meal_template_items").insert(items);

    setTemplateName("");
    setSelected({});
    setCreating(false);
    loadTemplates();
  }

  async function handleLogTemplate(template) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const today = new Date().toISOString().slice(0, 10);

    const rows = template.meal_template_items.map((item) => ({
      user_id: user.id,
      food_id: item.foods.id,
      servings: item.servings,
      meal_type: "meal",
      log_date: today,
    }));

    await supabase.from("logs").insert(rows);
    onLogged?.(`Logged all items from "${template.name}"`);
  }

  const totalCalories = (template) =>
    template.meal_template_items.reduce(
      (sum, item) => sum + (item.foods?.calories || 0) * item.servings,
      0
    );

  return (
    <div className="mb-10">
      <div className="flex justify-between items-center mb-3">
        <h2 className="font-medium text-ink/70">Meal templates</h2>
        <button
          onClick={() => setCreating(!creating)}
          className="text-sm text-sage-dark font-medium"
        >
          {creating ? "Cancel" : "+ New template"}
        </button>
      </div>

      {creating && (
        <form
          onSubmit={handleSaveTemplate}
          className="bg-white border border-sage-light/60 rounded-xl p-5 mb-4 space-y-3"
        >
          <input
            placeholder="Template name (e.g. My usual breakfast)"
            required
            value={templateName}
            onChange={(e) => setTemplateName(e.target.value)}
            className="w-full px-3 py-2 border border-sage-light rounded-lg text-sm"
          />

          {foods.length === 0 ? (
            <p className="text-sm text-ink/50">
              Add some foods first, then come back to build a template.
            </p>
          ) : (
            <ul className="space-y-1.5 max-h-56 overflow-y-auto">
              {foods.map((food) => (
                <li
                  key={food.id}
                  className="flex items-center gap-2 text-sm py-1"
                >
                  <input
                    type="checkbox"
                    checked={!!selected[food.id]}
                    onChange={() => toggleFood(food.id)}
                    className="accent-sage"
                  />
                  <span className="flex-1">{food.name}</span>
                  {selected[food.id] && (
                    <input
                      type="number"
                      min="0.25"
                      step="0.25"
                      defaultValue="1"
                      onChange={(e) => setFoodServings(food.id, e.target.value)}
                      className="w-16 border border-sage-light rounded-lg px-2 py-1"
                    />
                  )}
                </li>
              ))}
            </ul>
          )}

          <button
            type="submit"
            className="px-4 py-2 bg-sage text-white rounded-plate text-sm font-medium hover:bg-sage-dark transition-colors"
          >
            Save template
          </button>
        </form>
      )}

      {!loading && templates.length > 0 && (
        <ul className="space-y-2">
          {templates.map((template) => (
            <li
              key={template.id}
              className="flex justify-between items-center bg-white px-4 py-3 rounded-lg border border-sage-light/60"
            >
              <div>
                <p className="font-medium">{template.name}</p>
                <p className="text-xs text-ink/50 font-mono">
                  {template.meal_template_items.length} items ·{" "}
                  {Math.round(totalCalories(template))} kcal
                </p>
              </div>
              <button
                onClick={() => handleLogTemplate(template)}
                className="px-3 py-1.5 bg-mango text-white rounded-plate text-sm font-medium hover:bg-mango-dark transition-colors"
              >
                Log all
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
