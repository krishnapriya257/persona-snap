import React from "react";
import { motion } from "framer-motion";
import { useAppContext } from "@/context/AppContext";
import { Edit3, Trophy, Flame, TrendingUp, LogOut } from "lucide-react";

const ProfileSection: React.FC = () => {
  const { profile, achievements, signOut } = useAppContext();
  if (!profile) return null;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 text-center">
        <div className="w-20 h-20 rounded-full mx-auto mb-3 overflow-hidden gradient-primary flex items-center justify-center">
          {profile.profilePhoto ? (
            <img src={profile.profilePhoto} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <span className="text-3xl font-bold text-primary-foreground">{profile.name.charAt(0)}</span>
          )}
        </div>
        <h2 className="text-xl font-display font-bold text-foreground">{profile.name}</h2>
        <p className="text-muted-foreground text-sm">@{profile.username}</p>
        <div className="flex justify-center gap-6 mt-4">
          <div className="text-center">
            <p className="font-bold text-foreground">{profile.daysActive}</p>
            <p className="text-[10px] text-muted-foreground">Days Active</p>
          </div>
          <div className="text-center">
            <p className="font-bold text-foreground">{profile.streak}🔥</p>
            <p className="text-[10px] text-muted-foreground">Streak</p>
          </div>
          <div className="text-center">
            <p className="font-bold text-foreground">{achievements.length}</p>
            <p className="text-[10px] text-muted-foreground">Badges</p>
          </div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-5">
        <div className="flex items-center gap-2 mb-3">
          <Trophy size={16} className="text-primary" />
          <h3 className="font-semibold text-foreground text-sm">Achievements</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {achievements.map((a) => (
            <span key={a} className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">{a}</span>
          ))}
          {["Early Bird", "Social Butterfly", "Deep Thinker"].map((a) => (
            <span key={a} className="px-3 py-1 rounded-full bg-secondary text-muted-foreground text-xs font-medium opacity-50">🔒 {a}</span>
          ))}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-5">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp size={16} className="text-primary" />
          <h3 className="font-semibold text-foreground text-sm">Most Improved</h3>
        </div>
        <div className="flex items-center gap-3">
          <Flame size={20} className="text-accent" />
          <div>
            <p className="font-semibold text-foreground text-sm">Creativity</p>
            <p className="text-xs text-muted-foreground">+12% this week</p>
          </div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <button className="w-full py-3 rounded-xl bg-secondary text-foreground font-medium flex items-center justify-center gap-2 hover:bg-secondary/80 transition-all">
          <Edit3 size={16} /> Edit Profile
        </button>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <button onClick={signOut} className="w-full py-3 rounded-xl border border-destructive/30 text-destructive font-medium flex items-center justify-center gap-2 hover:bg-destructive/5 transition-all">
          <LogOut size={16} /> Sign Out
        </button>
      </motion.div>
    </div>
  );
};

export default ProfileSection;
