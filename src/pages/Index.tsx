import React from "react";
import { AppProvider, useAppContext } from "@/context/AppContext";
import AuthPage from "@/pages/AuthPage";
import OnboardingPage from "@/pages/OnboardingPage";
import PersonalityCardPage from "@/pages/PersonalityCardPage";
import HomePage from "@/pages/HomePage";

const AppFlow: React.FC = () => {
  const { authUser, profile, loading } = useAppContext();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto" />
          <p className="text-muted-foreground text-sm">Loading your pulse...</p>
        </div>
      </div>
    );
  }

  if (!authUser) return <AuthPage />;
  if (profile && !profile.onboardingDone) return <OnboardingPage />;
  if (profile && !profile.hasSeenCard) return <PersonalityCardPage />;
  return <HomePage />;
};

const Index = () => (
  <AppProvider>
    <AppFlow />
  </AppProvider>
);

export default Index;
