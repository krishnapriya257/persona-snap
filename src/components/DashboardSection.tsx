import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useAppContext } from "@/context/AppContext";
import { supabase } from "@/integrations/supabase/client";
import { TrendingUp, Brain, Sparkles, Sun } from "lucide-react";
import { toast } from "sonner";

const moods = ["😊 Great", "😐 Okay", "😔 Low", "🔥 Fired Up", "😴 Tired"];

const DashboardSection: React.FC = () => {
  const { profile, stats, authUser } = useAppContext();
  const [weeklyInsight, setWeeklyInsight] = useState<string | null>(null);
  const [dailyQuote, setDailyQuote] = useState<string | null>(null);
  const [reflection, setReflection] = useState("");
  const [selectedMood, setSelectedMood] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return;
    const fetchInsights = async () => {
      try {
        const { data } = await supabase.functions.invoke("personality-ai", {
          body: {
            type: "weekly",
            userData: {
              name: profile.name, age: profile.age, gender: profile.gender,
              hobbies: profile.hobbies, musicTaste: profile.musicTaste, about: profile.about,
            },
          },
        });
        if (data && !data.error) {
          setWeeklyInsight(data.weeklyPrediction || data.growthTip || "Trust your instincts this week.");
        }
      } catch { /* fallback */ }

      try {
        const { data } = await supabase.functions.invoke("personality-ai", {
          body: {
            type: "daily_quote",
            userData: { name: profile.name, age: profile.age, gender: profile.gender, hobbies: profile.hobbies, musicTaste: profile.musicTaste, about: profile.about },
          },
        });
        if (data && !data.error && data.quote) setDailyQuote(data.quote);
      } catch { /* fallback */ }
    };
    fetchInsights();
  }, [profile]);

  const handleMoodSelect = async (mood: string) => {
    setSelectedMood(mood);
    if (authUser) {
      await supabase.from("mood_entries").insert({ user_id: authUser.id, mood });
      toast.success("Mood logged!");
    }
  };

  const handleReflection = async () => {
    if (!reflection.trim() || !authUser) return;
    await supabase.from("mood_entries").insert({
      user_id: authUser.id,
      mood: selectedMood || "reflection",
      reflection,
    });
    setReflection("");
    toast.success("Reflection saved!");
  };

  if (!profile || !stats) return null;

  const statsList = [
    { label: "Confidence", value: stats.confidence, color: "from-primary to-accent" },
    { label: "Focus", value: stats.focus, color: "from-blue-500 to-cyan-400" },
    { label: "Discipline", value: stats.discipline, color: "from-amber-500 to-orange-400" },
    { label: "Creativity", value: stats.creativity, color: "from-pink-500 to-rose-400" },
    { label: "Emotional Balance", value: stats.emotionalBalance, color: "from-emerald-500 to-teal-400" },
  ];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-display font-bold text-foreground">
          Hey, {profile.name} <span className="animate-float inline-block">👋</span>
        </h1>
        <p className="text-muted-foreground text-sm">Day {profile.daysActive} · {profile.streak} day streak 🔥</p>
      </motion.div>

      {/* Mood */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-5">
        <div className="flex items-center gap-2 mb-3">
          <Sun size={16} className="text-primary" />
          <h3 className="font-semibold text-foreground text-sm">How are you feeling today?</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {moods.map((m) => (
            <button key={m} onClick={() => handleMoodSelect(m)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${selectedMood === m ? "gradient-primary text-primary-foreground border-transparent" : "bg-secondary text-foreground border-border hover:border-primary/50 hover:bg-primary/5"}`}>
              {m}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp size={16} className="text-primary" />
          <h3 className="font-semibold text-foreground text-sm">Your Growth Stats</h3>
        </div>
        <div className="space-y-3">
          {statsList.map((s, i) => (
            <div key={s.label}>
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-muted-foreground">{s.label}</span>
                <span className="text-xs font-semibold text-foreground">{s.value}%</span>
              </div>
              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${s.value}%` }}
                  transition={{ delay: 0.3 + i * 0.1, duration: 0.8, ease: "easeOut" }}
                  className={`h-full rounded-full bg-gradient-to-r ${s.color}`} />
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Weekly AI */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-5">
        <div className="flex items-center gap-2 mb-3">
          <Brain size={16} className="text-primary" />
          <h3 className="font-semibold text-foreground text-sm">Weekly AI Insight</h3>
        </div>
        <p className="text-foreground/80 text-sm leading-relaxed">
          {weeklyInsight || "Loading your weekly insight..."}
        </p>
      </motion.div>

      {/* Daily Reflection */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-5">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles size={16} className="text-primary" />
          <h3 className="font-semibold text-foreground text-sm">Daily Reflection</h3>
        </div>
        <p className="text-muted-foreground text-xs italic mb-3">
          "{dailyQuote || "The only way to do great work is to love what you do."}"
        </p>
        <textarea value={reflection} onChange={(e) => setReflection(e.target.value)}
          className="w-full px-3 py-2 rounded-xl bg-secondary border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-foreground text-sm resize-none"
          rows={2} placeholder="Write your reflection..." />
        {reflection.trim() && (
          <button onClick={handleReflection}
            className="mt-2 px-4 py-1.5 rounded-lg gradient-primary text-primary-foreground text-xs font-medium">
            Save Reflection
          </button>
        )}
      </motion.div>
    </div>
  );
};

export default DashboardSection;
