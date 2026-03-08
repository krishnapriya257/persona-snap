import React, { useState } from "react";
import { motion } from "framer-motion";
import { useAppContext } from "@/context/AppContext";
import { Share2, CheckCircle, Gamepad2, Trophy } from "lucide-react";
import { toast } from "sonner";
import PersonalityQuiz from "@/components/PersonalityQuiz";

const GoalsSection: React.FC = () => {
  const { profile } = useAppContext();
  const [showQuiz, setShowQuiz] = useState(false);

  if (!profile) return null;

  const quizCompleted = profile.cardTier === "vip";

  const goals = [
    {
      tier: "Silver",
      color: "bg-silver/20 border-silver/30",
      tasks: [
        { label: "Invite 3 friends", progress: 0, total: 3, icon: Share2 },
        { label: "Share referral code", progress: 0, total: 1, icon: Share2 },
      ],
    },
    {
      tier: "Gold",
      color: "bg-gold/20 border-gold/30",
      tasks: [
        { label: "7-day streak", progress: profile.streak, total: 7, icon: CheckCircle },
        { label: "Complete 5 reflections", progress: 0, total: 5, icon: CheckCircle },
      ],
    },
    {
      tier: "VIP",
      color: "bg-vip/20 border-vip/30",
      tasks: [
        { label: "Win personality quiz", progress: quizCompleted ? 1 : 0, total: 1, icon: Gamepad2 },
        { label: "Unlock all achievements", progress: 1, total: 10, icon: Trophy },
      ],
    },
  ];

  const handleCopy = () => {
    navigator.clipboard.writeText(profile.referralCode);
    toast.success("Referral code copied!");
  };

  return (
    <>
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h2 className="text-2xl font-display font-bold text-foreground">Goals</h2>
          <p className="text-muted-foreground text-sm">Complete goals to unlock premium cards</p>
        </motion.div>

        {/* Referral Code */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-5">
          <p className="text-xs text-muted-foreground mb-1">Your Referral Code</p>
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-xl text-primary tracking-widest">{profile.referralCode}</span>
            <button onClick={handleCopy}
              className="px-3 py-1 rounded-lg bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20 transition-all">
              Copy
            </button>
          </div>
        </motion.div>

        {/* Quiz CTA */}
        {!quizCompleted && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="glass-card-elevated p-5 border border-vip/30 overflow-hidden relative">
            <div className="absolute inset-0 gradient-vip opacity-5" />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl gradient-vip flex items-center justify-center">
                  <Gamepad2 size={20} className="text-primary-foreground" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-foreground text-sm">Personality Quest</h3>
                  <p className="text-xs text-muted-foreground">7 questions to unlock VIP</p>
                </div>
              </div>
              <button onClick={() => setShowQuiz(true)}
                className="w-full py-2.5 rounded-xl gradient-vip text-primary-foreground font-semibold text-sm hover:opacity-90 transition-all glow-primary">
                Start Quiz →
              </button>
            </div>
          </motion.div>
        )}

        {quizCompleted && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="glass-card p-5 border border-vip/30">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl gradient-vip flex items-center justify-center">
                <Trophy size={20} className="text-primary-foreground" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-foreground text-sm">Personality Quest Complete!</h3>
                <p className="text-xs text-muted-foreground">VIP card unlocked 🎉</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Goal Tiers */}
        {goals.map((g, gi) => (
          <motion.div key={g.tier} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + gi * 0.1 }}
            className={`glass-card p-5 border ${g.color}`}>
            <h3 className="font-display font-semibold text-foreground mb-4">Unlock {g.tier}</h3>
            <div className="space-y-3">
              {g.tasks.map((t) => {
                const pct = Math.min((t.progress / t.total) * 100, 100);
                return (
                  <div key={t.label}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <t.icon size={14} className="text-muted-foreground" />
                        <span className="text-sm text-foreground">{t.label}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">{Math.min(t.progress, t.total)}/{t.total}</span>
                    </div>
                    <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                      <div className="h-full rounded-full gradient-primary transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quiz Modal */}
      {showQuiz && <PersonalityQuiz onClose={() => setShowQuiz(false)} />}
    </>
  );
};

export default GoalsSection;
