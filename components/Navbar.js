"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function Navbar({ active }) {
  const router = useRouter();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/");
  }

  const linkClass = (name) =>
    `px-3 py-1.5 rounded-plate text-sm font-medium transition-colors ${
      active === name
        ? "bg-sage text-white"
        : "text-ink/70 hover:text-ink"
    }`;

  return (
    <nav className="flex justify-between items-center px-8 py-5 border-b border-sage-light">
      <Link href="/dashboard" className="font-display text-xl text-sage-dark">
        Harvest
      </Link>
      <div className="flex items-center gap-2">
        <Link href="/dashboard" className={linkClass("dashboard")}>
          Dashboard
        </Link>
        <Link href="/log" className={linkClass("log")}>
          Log food
        </Link>
        <Link href="/weight" className={linkClass("weight")}>
          Weight
        </Link>
        <button
          onClick={handleLogout}
          className="ml-2 px-3 py-1.5 text-sm text-ink/60 hover:text-berry transition-colors"
        >
          Log out
        </button>
      </div>
    </nav>
  );
}
