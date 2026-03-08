import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { User } from "@supabase/supabase-js";

export interface UserProfile {
  name: string;
  username: string;
  birthdate: string;
  gender: string;
  age: number;
  hobbies: string;
  musicTaste: string;
  about: string;
  profilePhoto: string | null;
  cardTier: "bronze" | "silver" | "gold" | "vip";
  streak: number;
  daysActive: number;
  referralCode: string;
  goalsCompleted: number;
  onboardingDone: boolean;
  hasSeenCard: boolean;
}

export interface UserStats {
  confidence: number;
  focus: number;
  discipline: number;
  creativity: number;
  emotionalBalance: number;
}

interface AppContextType {
  authUser: User | null;
  profile: UserProfile | null;
  stats: UserStats | null;
  achievements: string[];
  loading: boolean;
  currentPage: string;
  setCurrentPage: (p: string) => void;
  refreshProfile: () => Promise<void>;
  refreshStats: () => Promise<void>;
  refreshAchievements: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  signOut: () => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

export const useAppContext = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be inside AppProvider");
  return ctx;
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [achievements, setAchievements] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState("dashboard");

  const fetchProfile = async (userId: string) => {
    const { data } = await supabase.from("profiles").select("*").eq("user_id", userId).single();
    if (data) {
      setProfile({
        name: data.name,
        username: data.username,
        birthdate: data.birthdate || "",
        gender: data.gender || "Other",
        age: data.age || 0,
        hobbies: data.hobbies || "",
        musicTaste: data.music_taste || "",
        about: data.about || "",
        profilePhoto: data.profile_photo,
        cardTier: data.card_tier as UserProfile["cardTier"],
        streak: data.streak,
        daysActive: data.days_active,
        referralCode: data.referral_code,
        goalsCompleted: data.goals_completed,
        onboardingDone: data.onboarding_done,
        hasSeenCard: data.has_seen_card,
      });
    }
  };

  const fetchStats = async (userId: string) => {
    const { data } = await supabase.from("user_stats").select("*").eq("user_id", userId).single();
    if (data) {
      setStats({
        confidence: data.confidence,
        focus: data.focus,
        discipline: data.discipline,
        creativity: data.creativity,
        emotionalBalance: data.emotional_balance,
      });
    }
  };

  const fetchAchievements = async (userId: string) => {
    const { data } = await supabase.from("achievements").select("achievement").eq("user_id", userId);
    if (data) setAchievements(data.map((a) => a.achievement));
  };

  const refreshProfile = async () => {
    if (authUser) await fetchProfile(authUser.id);
  };
  const refreshStats = async () => {
    if (authUser) await fetchStats(authUser.id);
  };
  const refreshAchievements = async () => {
    if (authUser) await fetchAchievements(authUser.id);
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!authUser) return;
    const dbUpdates: Record<string, unknown> = {};
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.username !== undefined) dbUpdates.username = updates.username;
    if (updates.birthdate !== undefined) dbUpdates.birthdate = updates.birthdate;
    if (updates.gender !== undefined) dbUpdates.gender = updates.gender;
    if (updates.age !== undefined) dbUpdates.age = updates.age;
    if (updates.hobbies !== undefined) dbUpdates.hobbies = updates.hobbies;
    if (updates.musicTaste !== undefined) dbUpdates.music_taste = updates.musicTaste;
    if (updates.about !== undefined) dbUpdates.about = updates.about;
    if (updates.profilePhoto !== undefined) dbUpdates.profile_photo = updates.profilePhoto;
    if (updates.onboardingDone !== undefined) dbUpdates.onboarding_done = updates.onboardingDone;
    if (updates.hasSeenCard !== undefined) dbUpdates.has_seen_card = updates.hasSeenCard;
    if (updates.cardTier !== undefined) dbUpdates.card_tier = updates.cardTier;

    await supabase.from("profiles").update(dbUpdates).eq("user_id", authUser.id);
    await refreshProfile();
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setAuthUser(null);
    setProfile(null);
    setStats(null);
    setAchievements([]);
  };

  useEffect(() => {
    // Set up auth listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        setAuthUser(session.user);
        // Use setTimeout to avoid Supabase deadlock
        setTimeout(async () => {
          await fetchProfile(session.user.id);
          await fetchStats(session.user.id);
          await fetchAchievements(session.user.id);
          setLoading(false);
        }, 0);
      } else {
        setAuthUser(null);
        setProfile(null);
        setStats(null);
        setAchievements([]);
        setLoading(false);
      }
    });

    // Then check existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <AppContext.Provider value={{
      authUser, profile, stats, achievements, loading,
      currentPage, setCurrentPage,
      refreshProfile, refreshStats, refreshAchievements,
      updateProfile, signOut,
    }}>
      {children}
    </AppContext.Provider>
  );
};
