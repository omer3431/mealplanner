import "./globals.css";

export const metadata = {
  title: "Harvest — Meal Planner & Calorie Tracker",
  description: "Plan meals, log food, and track calories.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-body min-h-screen">{children}</body>
    </html>
  );
}
