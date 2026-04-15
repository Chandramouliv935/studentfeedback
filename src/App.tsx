import React, { useState } from "react";
import FeedbackForm from "./components/FeedbackForm";
import Dashboard from "./components/Dashboard";
import { LayoutDashboard, MessageSquarePlus, GraduationCap } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"submit" | "admin">("submit");
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSubmitted = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Navigation */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg">
              <GraduationCap className="text-white" size={20} />
            </div>
            <span className="font-bold text-lg tracking-tight">FeedbackPulse</span>
          </div>
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab("submit")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                activeTab === "submit" ? "bg-white shadow-sm text-indigo-600" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <MessageSquarePlus size={16} /> Submit
            </button>
            <button
              onClick={() => setActiveTab("admin")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                activeTab === "admin" ? "bg-white shadow-sm text-indigo-600" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <LayoutDashboard size={16} /> Admin
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {activeTab === "submit" ? (
            <motion.div
              key="submit"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-xl mx-auto"
            >
              <FeedbackForm onSubmitted={handleSubmitted} />
            </motion.div>
          ) : (
            <motion.div
              key="admin"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-800">Analytics Dashboard</h1>
                <p className="text-slate-500">Real-time sentiment analysis and feedback trends.</p>
              </div>
              <Dashboard refreshKey={refreshKey} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="max-w-5xl mx-auto px-6 py-12 border-t border-slate-200 text-center">
        <p className="text-slate-400 text-sm">
          &copy; 2026 FeedbackPulse. Built for academic excellence.
        </p>
      </footer>
    </div>
  );
}
