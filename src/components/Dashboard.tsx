import React, { useEffect, useState } from "react";
import { BarChart3, TrendingUp, TrendingDown, Minus, Clock, User } from "lucide-react";
import { motion } from "motion/react";

interface SummaryData {
  total: number;
  breakdown: {
    positive: number;
    negative: number;
    neutral: number;
  };
  recent: any[];
}

export default function Dashboard({ refreshKey }: { refreshKey: number }) {
  const [data, setData] = useState<SummaryData | null>(null);

  useEffect(() => {
    fetch("/api/summary")
      .then((res) => res.json())
      .then(setData);
  }, [refreshKey]);

  if (!data) return null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          label="Total Feedback"
          value={data.total}
          icon={<BarChart3 className="text-indigo-600" />}
          color="bg-indigo-50"
        />
        <StatCard
          label="Positive Sentiment"
          value={`${Math.round(data.breakdown.positive)}%`}
          icon={<TrendingUp className="text-emerald-600" />}
          color="bg-emerald-50"
        />
        <StatCard
          label="Negative Sentiment"
          value={`${Math.round(data.breakdown.negative)}%`}
          icon={<TrendingDown className="text-rose-600" />}
          color="bg-rose-50"
        />
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <Clock size={20} className="text-slate-400" /> Recent Submissions
          </h3>
        </div>

        <div className="space-y-3">
          {data.recent.length === 0 ? (
            <p className="text-center py-8 text-slate-400 italic">No feedback submitted yet.</p>
          ) : (
            data.recent.map((item: any) => (
              <motion.div
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                key={item.id}
                className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-transparent hover:border-slate-200 transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-lg ${
                    item.sentiment === "Positive" ? "bg-emerald-100 text-emerald-700" :
                    item.sentiment === "Negative" ? "bg-rose-100 text-rose-700" :
                    "bg-slate-200 text-slate-600"
                  }`}>
                    {item.sentiment === "Positive" ? <TrendingUp size={18} /> :
                     item.sentiment === "Negative" ? <TrendingDown size={18} /> :
                     <Minus size={18} />}
                  </div>
                  <div>
                    <h4 className="font-medium text-slate-800 text-sm">{item.name}</h4>
                    <p className="text-xs text-slate-500">{item.department}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400 mb-1">
                    {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    item.sentiment === "Positive" ? "bg-emerald-100 text-emerald-700" :
                    item.sentiment === "Negative" ? "bg-rose-100 text-rose-700" :
                    "bg-slate-200 text-slate-600"
                  }`}>
                    {item.sentiment}
                  </span>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color }: any) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
      <div className={`p-3 rounded-xl ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{label}</p>
        <p className="text-2xl font-bold text-slate-800">{value}</p>
      </div>
    </div>
  );
}
