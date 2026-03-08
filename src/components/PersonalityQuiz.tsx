import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppContext } from "@/context/AppContext";
import { supabase } from "@/integrations/supabase/client";
import { Brain, Sparkles, ArrowRight, Trophy, X, Zap, Heart, Shield, Eye, Flame } from "lucide-react";
import { toast } from "sonner";

interface QuizQuestion {
  id: number;
  question: string;
  icon: React.ReactNode;
  options: { text: string; traits: Record<string, number> }[];
}

const quizQuestions: QuizQuestion[] = [
  {
    id: 1,
    question: "You discover a hidden door in your home. What do you do?",
    icon: <Eye size={24} />,
    options: [
      { text: "Open it immediately — curiosity wins", traits: { curiosity: 3, courage: 2, caution: 0 } },
      { text: "Research the house's history first", traits: { curiosity: 2, wisdom: 3, caution: 1 } },
      { text: "Invite a friend to explore together", traits: { social: 3, courage: 1, caution: 1 } },
      { text: "Seal it and pretend it doesn't exist", traits: { caution: 3, stability: 2, curiosity: 0 } },
    ],
  },
  {
    id: 2,
    question: "In a group project, you naturally become the…",
    icon: <Shield size={24} />,
    options: [
      { text: "Visionary — big ideas, bold direction", traits: { leadership: 3, creativity: 2, empathy: 0 } },
      { text: "Mediator — keeping harmony alive", traits: { empathy: 3, social: 2, leadership: 1 } },
      { text: "Executor — making things actually happen", traits: { discipline: 3, courage: 2, creativity: 0 } },
      { text: "Analyst — questioning every assumption", traits: { wisdom: 3, caution: 2, discipline: 1 } },
    ],
  },
  {
    id: 3,
    question: "Your ideal weekend looks like…",
    icon: <Heart size={24} />,
    options: [
      { text: "A spontaneous road trip to nowhere", traits: { curiosity: 3, courage: 2, stability: 0 } },
      { text: "Deep conversations over coffee", traits: { empathy: 3, wisdom: 2, social: 1 } },
      { text: "Creating something — art, code, music", traits: { creativity: 3, discipline: 2, social: 0 } },
      { text: "Recharging alone with a great book", traits: { wisdom: 3, stability: 2, social: 0 } },
    ],
  },
  {
    id: 4,
    question: "A stranger challenges your core belief. You…",
    icon: <Zap size={24} />,
    options: [
      { text: "Debate passionately to defend it", traits: { courage: 3, leadership: 2, empathy: 0 } },
      { text: "Listen carefully, then reflect alone", traits: { wisdom: 3, empathy: 2, courage: 1 } },
      { text: "Ask them why they believe differently", traits: { curiosity: 3, empathy: 2, wisdom: 1 } },
      { text: "Smile and change the subject", traits: { caution: 3, stability: 2, social: 1 } },
    ],
  },
  {
    id: 5,
    question: "If you could have one superpower…",
    icon: <Flame size={24} />,
    options: [
      { text: "Read minds — understand everyone deeply", traits: { empathy: 3, curiosity: 2, wisdom: 1 } },
      { text: "Time travel — fix mistakes, seize chances", traits: { wisdom: 3, courage: 2, discipline: 1 } },
      { text: "Teleportation — freedom without limits", traits: { curiosity: 3, courage: 2, stability: 0 } },
      { text: "Invisibility — observe the world unnoticed", traits: { caution: 3, wisdom: 2, creativity: 1 } },
    ],
  },
  {
    id: 6,
    question: "What keeps you up at night?",
    icon: <Brain size={24} />,
    options: [
      { text: "Unrealized potential — so much left to do", traits: { discipline: 3, courage: 2, creativity: 1 } },
      { text: "Relationships — did I say the right thing?", traits: { empathy: 3, social: 2, caution: 1 } },
      { text: "The future — where is everything heading?", traits: { wisdom: 3, curiosity: 2, caution: 1 } },
      { text: "Nothing — I sleep like a rock", traits: { stability: 3, courage: 2, discipline: 1 } },
    ],
  },
  {
    id: 7,
    question: "You're given $10,000 with one rule: spend it today. You…",
    icon: <Sparkles size={24} />,
    options: [
      { text: "Invest in a passion project", traits: { creativity: 3, discipline: 2, courage: 1 } },
      { text: "Throw an unforgettable party for friends", traits: { social: 3, empathy: 2, creativity: 1 } },
      { text: "Donate to causes you care about", traits: { empathy: 3, wisdom: 2, social: 1 } },
      { text: "Buy experiences — skydiving, travel, food", traits: { courage: 3, curiosity: 2, stability: 0 } },
    ],
  },
];

const traitLabels: Record<string, { label: string; emoji: string }> = {
  curiosity: { label: "Curiosity", emoji: "🔍" },
  courage: { label: "Courage", emoji: "⚔️" },
  empathy: { label: "Empathy", emoji: "💜" },
  wisdom: { label: "Wisdom", emoji: "🦉" },
  creativity: { label: "Creativity", emoji: "🎨" },
  discipline: { label: "Discipline", emoji: "🎯" },
  leadership: { label: "Leadership", emoji: "👑" },
  social: { label: "Social Energy", emoji: "🤝" },
  caution: { label: "Caution", emoji: "🛡️" },
  stability: { label: "Stability", emoji: "⚓" },
};

const archetypes: { name: string; description: string; emoji: string; dominantTraits: string[] }[] = [
  { name: "The Visionary", description: "You see possibilities others miss. Your mind races with ideas and your heart chases the horizon.", emoji: "🌟", dominantTraits: ["curiosity", "creativity", "courage"] },
  { name: "The Guardian", description: "You protect what matters. Your strength lies in loyalty, steadiness, and quiet determination.", emoji: "🛡️", dominantTraits: ["stability", "caution", "discipline"] },
  { name: "The Empath", description: "You feel the world deeply. Your gift is understanding others before they understand themselves.", emoji: "💫", dominantTraits: ["empathy", "social", "wisdom"] },
  { name: "The Maverick", description: "Rules are suggestions. You blaze trails, challenge norms, and inspire others to think differently.", emoji: "🔥", dominantTraits: ["courage", "leadership", "curiosity"] },
  { name: "The Sage", description: "You seek truth in all things. Your calm wisdom and analytical mind cut through chaos like light.", emoji: "🦉", dominantTraits: ["wisdom", "discipline", "caution"] },
  { name: "The Creator", description: "You bring beauty into the world. Every moment is a canvas, and your imagination knows no bounds.", emoji: "🎨", dominantTraits: ["creativity", "curiosity", "empathy"] },
];

interface PersonalityQuizProps {
  onClose: () => void;
}

const PersonalityQuiz: React.FC<PersonalityQuizProps> = ({ onClose }) => {
  const { authUser, updateProfile, refreshAchievements } = useAppContext();
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [phase, setPhase] = useState<"intro" | "quiz" | "analyzing" | "result">("intro");
  const [archetype, setArchetype] = useState<typeof archetypes[0] | null>(null);
  const [topTraits, setTopTraits] = useState<{ trait: string; score: number }[]>([]);
  const [confettiPieces, setConfettiPieces] = useState<{ id: number; x: number; color: string; delay: number }[]>([]);

  const handleAnswer = useCallback((traits: Record<string, number>) => {
    const newAnswers = { ...answers };
    for (const [trait, score] of Object.entries(traits)) {
      newAnswers[trait] = (newAnswers[trait] || 0) + score;
    }
    setAnswers(newAnswers);

    if (currentQ < quizQuestions.length - 1) {
      setCurrentQ((p) => p + 1);
    } else {
      // Calculate results
      setPhase("analyzing");
      setTimeout(() => {
        const sorted = Object.entries(newAnswers)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 5)
          .map(([trait, score]) => ({ trait, score }));
        setTopTraits(sorted);

        // Find best archetype
        let bestArchetype = archetypes[0];
        let bestScore = 0;
        for (const arch of archetypes) {
          const score = arch.dominantTraits.reduce((s, t) => s + (newAnswers[t] || 0), 0);
          if (score > bestScore) {
            bestScore = score;
            bestArchetype = arch;
          }
        }
        setArchetype(bestArchetype);

        // Spawn confetti
        const pieces = Array.from({ length: 40 }, (_, i) => ({
          id: i,
          x: Math.random() * 100,
          color: ["hsl(262,60%,58%)", "hsl(280,55%,65%)", "hsl(43,75%,55%)", "hsl(300,60%,55%)", "hsl(190,80%,50%)"][i % 5],
          delay: Math.random() * 0.5,
        }));
        setConfettiPieces(pieces);

        setPhase("result");
      }, 2500);
    }
  }, [answers, currentQ]);

  const handleUnlockVIP = async () => {
    if (!authUser) return;
    await updateProfile({ cardTier: "vip" });
    await supabase.from("achievements").insert({ user_id: authUser.id, achievement: "Quiz Master" });
    await refreshAchievements();
    toast.success("🎉 VIP Card Unlocked! You're extraordinary.");
    onClose();
  };

  const maxTraitScore = topTraits.length > 0 ? topTraits[0].score : 1;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-lg p-4"
    >
      {/* Confetti */}
      <AnimatePresence>
        {phase === "result" && confettiPieces.map((piece) => (
          <motion.div
            key={piece.id}
            initial={{ y: -20, x: `${piece.x}vw`, opacity: 1, scale: 1 }}
            animate={{ y: "110vh", opacity: 0, rotate: 720 }}
            transition={{ duration: 2.5 + Math.random(), delay: piece.delay, ease: "easeIn" }}
            className="fixed top-0 z-[60] pointer-events-none"
            style={{ left: 0 }}
          >
            <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: piece.color, transform: `translateX(${piece.x}vw)` }} />
          </motion.div>
        ))}
      </AnimatePresence>

      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="relative w-full max-w-lg glass-card-elevated overflow-hidden"
      >
        {/* Close button */}
        {phase !== "analyzing" && (
          <button onClick={onClose} className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
            <X size={16} />
          </button>
        )}

        <AnimatePresence mode="wait">
          {/* INTRO */}
          {phase === "intro" && (
            <motion.div key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -50 }} className="p-8 text-center space-y-6">
              <div className="w-20 h-20 mx-auto rounded-2xl gradient-vip flex items-center justify-center">
                <Brain size={36} className="text-primary-foreground" />
              </div>
              <div>
                <h2 className="text-2xl font-display font-bold text-foreground">Personality Quest</h2>
                <p className="text-muted-foreground text-sm mt-2 max-w-xs mx-auto">
                  Answer 7 thought-provoking questions to discover your true archetype and unlock the VIP card.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {["🔍 Deep", "🎭 Fun", "⚡ Quick", "👑 VIP Reward"].map((tag) => (
                  <span key={tag} className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">{tag}</span>
                ))}
              </div>
              <button onClick={() => setPhase("quiz")}
                className="w-full py-3.5 rounded-xl gradient-vip text-primary-foreground font-semibold hover:opacity-90 transition-all glow-primary flex items-center justify-center gap-2">
                Begin the Quest <ArrowRight size={18} />
              </button>
            </motion.div>
          )}

          {/* QUIZ QUESTIONS */}
          {phase === "quiz" && (
            <motion.div key={`q-${currentQ}`} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} className="p-8 space-y-6">
              {/* Progress */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Question {currentQ + 1} of {quizQuestions.length}</span>
                  <span>{Math.round(((currentQ + 1) / quizQuestions.length) * 100)}%</span>
                </div>
                <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full gradient-vip"
                    initial={{ width: `${(currentQ / quizQuestions.length) * 100}%` }}
                    animate={{ width: `${((currentQ + 1) / quizQuestions.length) * 100}%` }}
                    transition={{ duration: 0.4 }}
                  />
                </div>
              </div>

              {/* Question */}
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-primary-foreground shrink-0">
                  {quizQuestions[currentQ].icon}
                </div>
                <h3 className="text-lg font-display font-semibold text-foreground leading-snug pt-1">
                  {quizQuestions[currentQ].question}
                </h3>
              </div>

              {/* Options */}
              <div className="space-y-3">
                {quizQuestions[currentQ].options.map((opt, i) => (
                  <motion.button
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08 }}
                    onClick={() => handleAnswer(opt.traits)}
                    className="w-full text-left px-5 py-4 rounded-xl bg-secondary border border-border hover:border-primary/50 hover:bg-primary/5 transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground group-hover:gradient-primary group-hover:text-primary-foreground transition-all">
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span className="text-sm text-foreground font-medium">{opt.text}</span>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {/* ANALYZING */}
          {phase === "analyzing" && (
            <motion.div key="analyzing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-12 text-center space-y-6">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="w-16 h-16 mx-auto rounded-2xl gradient-vip flex items-center justify-center"
              >
                <Brain size={32} className="text-primary-foreground" />
              </motion.div>
              <div>
                <h3 className="text-xl font-display font-bold text-foreground">Analyzing Your Mind...</h3>
                <p className="text-muted-foreground text-sm mt-2">Decoding personality patterns</p>
              </div>
              <div className="flex justify-center gap-1">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-2.5 h-2.5 rounded-full gradient-primary"
                    animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {/* RESULTS */}
          {phase === "result" && archetype && (
            <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-8 space-y-6">
              {/* Archetype Header */}
              <div className="text-center space-y-3">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                  className="text-5xl"
                >
                  {archetype.emoji}
                </motion.div>
                <div>
                  <p className="text-xs text-primary font-semibold uppercase tracking-widest">Your Archetype</p>
                  <h2 className="text-2xl font-display font-bold text-foreground mt-1">{archetype.name}</h2>
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed max-w-sm mx-auto">{archetype.description}</p>
              </div>

              {/* Trait Bars */}
              <div className="space-y-3">
                <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Dominant Traits</p>
                {topTraits.map((t, i) => {
                  const info = traitLabels[t.trait] || { label: t.trait, emoji: "✨" };
                  const pct = Math.round((t.score / maxTraitScore) * 100);
                  return (
                    <motion.div
                      key={t.trait}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + i * 0.1 }}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs text-foreground font-medium">{info.emoji} {info.label}</span>
                        <span className="text-xs text-muted-foreground font-semibold">{pct}%</span>
                      </div>
                      <div className="h-2 bg-secondary rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ delay: 0.5 + i * 0.1, duration: 0.6, ease: "easeOut" }}
                          className="h-full rounded-full gradient-vip"
                        />
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* VIP Unlock Button */}
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 }}
                onClick={handleUnlockVIP}
                className="w-full py-3.5 rounded-xl gradient-vip text-primary-foreground font-semibold hover:opacity-90 transition-all glow-primary flex items-center justify-center gap-2"
              >
                <Trophy size={18} /> Claim VIP Card
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
};

export default PersonalityQuiz;
