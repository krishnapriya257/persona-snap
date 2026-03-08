import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useAppContext } from "@/context/AppContext";
import { supabase } from "@/integrations/supabase/client";
import { Sparkles, RotateCcw } from "lucide-react";
import FloatingParticles from "@/components/FloatingParticles";

interface PersonalityData {
  positiveTraits: string[];
  darkTraits: string[];
  emotionalAnalysis: string;
  growthPotential: string;
  prediction: string;
}

const fallbackData: PersonalityData = {
  positiveTraits: ["Creative Thinker", "Empathetic Listener", "Natural Leader"],
  darkTraits: ["Overthinks decisions", "Can be too self-critical", "Perfectionist tendencies"],
  emotionalAnalysis: "You carry a depth that most don't see. Behind your composure lies a rich inner world of emotions.",
  growthPotential: "Embrace imperfection. Your greatest breakthroughs will come when you trust your own voice.",
  prediction: "You will find unexpected joy in small moments this month.",
};

const PersonalityCardPage: React.FC = () => {
  const { profile, updateProfile } = useAppContext();
  const [isFlipped, setIsFlipped] = useState(false);
  const [personalityData, setPersonalityData] = useState<PersonalityData>(fallbackData);
  const [aiLoading, setAiLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    const fetchAI = async () => {
      try {
        const { data, error } = await supabase.functions.invoke("personality-ai", {
          body: {
            type: "personality",
            userData: {
              name: profile.name,
              age: profile.age,
              gender: profile.gender,
              hobbies: profile.hobbies,
              musicTaste: profile.musicTaste,
              about: profile.about,
            },
          },
        });
        if (!error && data && !data.error) {
          setPersonalityData(data);
        }
      } catch {
        // Use fallback
      }
      setAiLoading(false);
    };
    fetchAI();
  }, [profile]);

  if (!profile) return null;

  const marriageYear = profile.birthdate
    ? new Date(profile.birthdate).getFullYear() + 25
    : 2050;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background relative overflow-hidden p-4">
      <FloatingParticles />
      <div className="absolute top-[-10%] left-[20%] w-[300px] h-[300px] rounded-full bg-bronze/10 blur-3xl" />

      <motion.h2 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-display font-bold text-foreground mb-2 z-10">
        Your Bronze Personality Card
      </motion.h2>
      <p className="text-muted-foreground text-sm mb-8 z-10">
        {aiLoading ? "AI is analyzing your personality..." : "Tap the card to reveal your hidden side"}
      </p>

      <div className="perspective-1000 z-10 cursor-pointer" onClick={() => setIsFlipped(!isFlipped)}>
        <motion.div
          className="relative w-[340px] h-[480px] sm:w-[380px] sm:h-[520px]"
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6, type: "spring", stiffness: 80 }}
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Front */}
          <div className="absolute inset-0 backface-hidden rounded-3xl gradient-bronze p-6 flex flex-col justify-between overflow-hidden" style={{ backfaceVisibility: "hidden" }}>
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/30 rounded-3xl" />
            <div className="absolute top-4 right-4 flex items-center gap-1 bg-black/20 backdrop-blur-sm rounded-full px-3 py-1">
              <Sparkles size={12} className="text-yellow-200" />
              <span className="text-xs font-semibold text-yellow-100">BRONZE</span>
            </div>
            <div className="relative z-10 flex flex-col items-center pt-6">
              <div className="w-24 h-24 rounded-full border-4 border-yellow-100/50 overflow-hidden bg-black/20 mb-3">
                {profile.profilePhoto ? (
                  <img src={profile.profilePhoto} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-yellow-100">
                    {profile.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <h3 className="text-xl font-display font-bold text-yellow-50">{profile.name}</h3>
              <p className="text-yellow-100/70 text-xs">@{profile.username}</p>
            </div>
            <div className="relative z-10 space-y-3 mt-4">
              <div>
                <p className="text-yellow-100/60 text-[10px] uppercase tracking-wider">Personality Traits</p>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {personalityData.positiveTraits.map((t) => (
                    <span key={t} className="px-2 py-0.5 rounded-full bg-yellow-100/15 text-yellow-50 text-[11px] font-medium">{t}</span>
                  ))}
                </div>
              </div>
              {profile.hobbies && (
                <div>
                  <p className="text-yellow-100/60 text-[10px] uppercase tracking-wider">Hobbies</p>
                  <p className="text-yellow-50 text-xs mt-0.5">{profile.hobbies}</p>
                </div>
              )}
              <div>
                <p className="text-yellow-100/60 text-[10px] uppercase tracking-wider">Marriage Prediction</p>
                <p className="text-yellow-50 text-xs mt-0.5">~{marriageYear}</p>
              </div>
              <div className="bg-yellow-100/10 rounded-xl p-3 backdrop-blur-sm">
                <p className="text-yellow-50 text-xs italic">✨ {personalityData.prediction}</p>
              </div>
            </div>
            <div className="relative z-10 flex items-center justify-center mt-3">
              <RotateCcw size={14} className="text-yellow-100/40 mr-1" />
              <span className="text-yellow-100/40 text-[10px]">Tap to flip</span>
            </div>
          </div>

          {/* Back */}
          <div className="absolute inset-0 backface-hidden rounded-3xl bg-foreground p-6 flex flex-col justify-between overflow-hidden rotate-y-180" style={{ backfaceVisibility: "hidden" }}>
            <div className="absolute inset-0 bg-gradient-to-b from-primary/20 via-transparent to-accent/20 rounded-3xl" />
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-6">
                <Sparkles size={16} className="text-primary" />
                <h3 className="text-lg font-display font-bold text-primary-foreground">Hidden Side</h3>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-primary-foreground/50 text-[10px] uppercase tracking-wider mb-2">Shadow Traits</p>
                  {personalityData.darkTraits.map((t) => (
                    <div key={t} className="flex items-center gap-2 mb-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                      <p className="text-primary-foreground/80 text-sm">{t}</p>
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-primary-foreground/50 text-[10px] uppercase tracking-wider mb-2">Emotional Analysis</p>
                  <p className="text-primary-foreground/70 text-xs leading-relaxed">{personalityData.emotionalAnalysis}</p>
                </div>
                <div>
                  <p className="text-primary-foreground/50 text-[10px] uppercase tracking-wider mb-2">Growth Potential</p>
                  <p className="text-primary-foreground/70 text-xs leading-relaxed">{personalityData.growthPotential}</p>
                </div>
              </div>
            </div>
            <div className="relative z-10 flex items-center justify-center">
              <RotateCcw size={14} className="text-primary-foreground/30 mr-1" />
              <span className="text-primary-foreground/30 text-[10px]">Tap to flip back</span>
            </div>
          </div>
        </motion.div>
      </div>

      <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
        onClick={() => updateProfile({ hasSeenCard: true })}
        className="mt-8 px-8 py-3 rounded-xl gradient-primary text-primary-foreground font-semibold hover:opacity-90 transition-all glow-primary z-10">
        Continue to Dashboard
      </motion.button>
    </div>
  );
};

export default PersonalityCardPage;
