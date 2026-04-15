import React, { useState } from "react";
import { Send, User, Building2, MessageSquare, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function FeedbackForm({ onSubmitted }: { onSubmitted: () => void }) {
  const [formData, setFormData] = useState({ name: "", department: "", feedbackText: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setStatus("success");
        setFormData({ name: "", department: "", feedbackText: "" });
        setTimeout(() => {
          setStatus("idle");
          onSubmitted();
        }, 2000);
      }
    } catch (err) {
      console.error(err);
      setStatus("idle");
    }
  };

  return (
    <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-slate-800">Submit Feedback</h2>
        <p className="text-slate-500 text-sm">Help us improve your academic experience.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <User size={14} /> Full Name
          </label>
          <input
            required
            type="text"
            className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-slate-700"
            placeholder="John Doe"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Building2 size={14} /> Department
          </label>
          <select
            required
            className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-slate-700 appearance-none"
            value={formData.department}
            onChange={(e) => setFormData({ ...formData, department: e.target.value })}
          >
            <option value="">Select Department</option>
            <option value="Computer Science">Computer Science</option>
            <option value="Mechanical Engineering">Mechanical Engineering</option>
            <option value="Business Administration">Business Administration</option>
            <option value="Arts & Humanities">Arts & Humanities</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <MessageSquare size={14} /> Feedback
          </label>
          <textarea
            required
            rows={4}
            className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-slate-700 resize-none"
            placeholder="Tell us what's on your mind..."
            value={formData.feedbackText}
            onChange={(e) => setFormData({ ...formData, feedbackText: e.target.value })}
          />
        </div>

        <button
          disabled={status !== "idle"}
          type="submit"
          className={`w-full py-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
            status === "success"
              ? "bg-emerald-500 text-white"
              : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200"
          }`}
        >
          <AnimatePresence mode="wait">
            {status === "success" ? (
              <motion.div
                key="success"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex items-center gap-2"
              >
                <CheckCircle2 size={20} /> Submitted!
              </motion.div>
            ) : (
              <motion.div
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-2"
              >
                {status === "loading" ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Send size={18} />
                )}
                {status === "loading" ? "Processing..." : "Submit Feedback"}
              </motion.div>
            )}
          </AnimatePresence>
        </button>
      </form>
    </div>
  );
}
