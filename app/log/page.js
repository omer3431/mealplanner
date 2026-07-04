"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import Navbar from "@/components/Navbar";
import MealTemplates from "@/components/MealTemplates";
import FoodScanner from "@/components/FoodScanner";

export default function LogPage() {
  const router = useRouter();
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewFood, setShowNewFood] = useState(false);

  // New food form state
  const [name, setName] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");

  // Log entry state
  const [servings, setServings] = useState({});
  const [mealType, setMealType] = useState({});
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadFoods();
  }, []);

  async function loadFoods() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    const { data } = await supabase
      .from("foods")
      .select("*")
      .eq("user_id", user.id)
      .order("name");

    setFoods(data || []);
    setLoading(false);
  }

  async function handleAddFood(e) {
    e.preventDefault();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { error } = await supabase.from("foods").insert({
      user_id: user.id,
      name,
      calories: Number(calories),
      protein: Number(protein) || 0,
      carbs: Number(carbs) || 0,
      fat: Number(fat) || 0,
    });

    if (!error) {
      setName("");
      setCalories("");
      setProtein("");
      setCarbs("");
      setFat("");
      setShowNewFood(false);
      loadFoods();
    }
  }

  async function handleLogFood(food) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    await supabase.from("logs").insert({
      user_id: user.id,
      food_id: food.id,
      servings: servings[food.id] || 1,
      meal_type: mealType[food.id] || "meal",
      log_date: new Date().toISOString().slice(0, 10),
    });

    setMessage(`Logged ${food.name}`);
    setTimeout(() => setMessage(""), 2000);
  }

  return (
    <main className="min-h-screen">
      <Navbar active="log" />

      <div className="max-w-2xl mx-auto px-6 py-10">
        <div className="flex justify-between items-center mb-8">
          <h1 className="font-display text-3xl">Log food</h1>
          <button
            onClick={() => setShowNewFood(!showNewFood)}
            className="px-4 py-2 bg-mango text-white rounded-plate text-sm font-medium hover:bg-mango-dark transition-colors"
          >
            {showNewFood ? "Cancel" : "+ New food"}
          </button>
        </div>

        {message && (
          <p className="mb-4 text-sm text-sage-dark bg-sage-light px-4 py-2 rounded-lg">
            {message}
          </p>
        )}

        <FoodScanner
          onIdentified={(name) => {
            setName(name.charAt(0).toUpperCase() + name.slice(1));
            setShowNewFood(true);
          }}
        />

        {showNewFood && (
          <form
            onSubmit={handleAddFood}
            className="bg-white border border-sage-light/60 rounded-xl p-5 mb-8 space-y-3"
          >
            <input
              placeholder="Food name (e.g. Grilled chicken breast)"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-sage-light rounded-lg text-sm"
            />
            <div className="grid grid-cols-4 gap-2">
              <input
                type="number"
                placeholder="Calories"
                required
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                className="px-3 py-2 border border-sage-light rounded-lg text-sm"
              />
              <input
                type="number"
                placeholder="Protein (g)"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
                className="px-3 py-2 border border-sage-light rounded-lg text-sm"
              />
              <input
                type="number"
                placeholder="Carbs (g)"
                value={carbs}
                onChange={(e) => setCarbs(e.target.value)}
                className="px-3 py-2 border border-sage-light rounded-lg text-sm"
              />
              <input
                type="number"
                placeholder="Fat (g)"
                value={fat}
                onChange={(e) => setFat(e.target.value)}
                className="px-3 py-2 border border-sage-light rounded-lg text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-sage text-white rounded-plate text-sm font-medium hover:bg-sage-dark transition-colors"
            >
              Save food
            </button>
          </form>
        )}

        <MealTemplates
          foods={foods}
          onLogged={(msg) => {
            setMessage(msg);
            setTimeout(() => setMessage(""), 2000);
          }}
        />

        <h2 className="font-medium text-ink/70 mb-3">Your foods</h2>
        {loading ? (
          <p className="text-ink/50 text-sm">Loading...</p>
        ) : foods.length === 0 ? (
          <p className="text-ink/50 text-sm">
            No foods yet. Add your first one above.
          </p>
        ) : (
          <ul className="space-y-2">
            {foods.map((food) => (
              <li
                key={food.id}
                className="flex flex-wrap justify-between items-center gap-3 bg-white px-4 py-3 rounded-lg border border-sage-light/60"
              >
                <div>
                  <p className="font-medium">{food.name}</p>
                  <p className="text-xs text-ink/50 font-mono">
                    {food.calories} kcal · P{food.protein} C{food.carbs} F{food.fat}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    defaultValue="meal"
                    onChange={(e) =>
                      setMealType((m) => ({ ...m, [food.id]: e.target.value }))
                    }
                    className="text-sm border border-sage-light rounded-lg px-2 py-1"
                  >
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="snack">Snack</option>
                  </select>
                  <input
                    type="number"
                    min="0.25"
                    step="0.25"
                    defaultValue="1"
                    onChange={(e) =>
                      setServings((s) => ({
                        ...s,
                        [food.id]: Number(e.target.value),
                      }))
                    }
                    className="w-16 text-sm border border-sage-light rounded-lg px-2 py-1"
                  />
                  <button
                    onClick={() => handleLogFood(food)}
                    className="px-3 py-1.5 bg-sage text-white rounded-plate text-sm font-medium hover:bg-sage-dark transition-colors"
                  >
                    Log
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
