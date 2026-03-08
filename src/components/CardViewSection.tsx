import React, { useState } from "react";
import { motion } from "framer-motion";
import { useAppContext } from "@/context/AppContext";
import { Lock, Sparkles } from "lucide-react";

const CardViewSection: React.FC = () => {
  const { profile } = useAppContext();
  const [flippedCard, setFlippedCard] = useState<string | null>(null);

  if (!profile) return null;

  const cards = [
    { tier: "bronze" as const, label: "Bronze", unlocked: true, gradient: "gradient-bronze" },
    { tier: "silver" as const, label: "Silver", unlocked: profile.cardTier === "silver" || profile.cardTier === "gold" || profile.cardTier === "vip", gradient: "gradient-silver" },
    { tier: "gold" as const, label: "Gold", unlocked: profile.cardTier === "gold" || profile.cardTier === "vip", gradient: "gradient-gold" },
    { tier: "vip" as const, label: "VIP", unlocked: profile.cardTier === "vip", gradient: "gradient-vip" },
  ];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="text-2xl font-display font-bold text-foreground">Your Cards</h2>
        <p className="text-muted-foreground text-sm">Complete goals to unlock premium cards</p>
      </motion.div>

      <div className="grid grid-cols-1 gap-4">
        {cards.map((card, i) => (
          <motion.div key={card.tier} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            onClick={() => card.unlocked && setFlippedCard(flippedCard === card.tier ? null : card.tier)}
            className={`relative rounded-2xl overflow-hidden cursor-pointer transition-all ${!card.unlocked ? "opacity-60" : "hover:scale-[1.02]"}`}>
            <div className={`${card.gradient} p-6 min-h-[140px] flex items-center justify-between`}>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles size={14} className="text-primary-foreground/70" />
                  <span className="text-xs font-semibold text-primary-foreground/80 uppercase tracking-wider">{card.label} Card</span>
                </div>
                {card.unlocked ? (
                  <>
                    <h3 className="text-lg font-display font-bold text-primary-foreground">{profile.name}</h3>
                    <p className="text-primary-foreground/60 text-xs mt-1">@{profile.username}</p>
                  </>
                ) : (
                  <p className="text-primary-foreground/60 text-sm mt-1">Complete goals to unlock</p>
                )}
              </div>
              {!card.unlocked && (
                <div className="w-12 h-12 rounded-full bg-primary-foreground/10 backdrop-blur-sm flex items-center justify-center">
                  <Lock size={20} className="text-primary-foreground/60" />
                </div>
              )}
              {card.unlocked && profile.profilePhoto && (
                <div className="w-14 h-14 rounded-full border-2 border-primary-foreground/30 overflow-hidden">
                  <img src={profile.profilePhoto} alt="Profile" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
            {!card.unlocked && <div className="absolute inset-0 backdrop-blur-[2px]" />}
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default CardViewSection;
