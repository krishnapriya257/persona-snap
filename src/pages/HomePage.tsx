import React from "react";
import { useAppContext } from "@/context/AppContext";
import BottomNav from "@/components/BottomNav";
import DashboardSection from "@/components/DashboardSection";
import CardViewSection from "@/components/CardViewSection";
import ConnectSection from "@/components/ConnectSection";
import GoalsSection from "@/components/GoalsSection";
import ProfileSection from "@/components/ProfileSection";
import FloatingParticles from "@/components/FloatingParticles";

const HomePage: React.FC = () => {
  const { currentPage } = useAppContext();

  const renderSection = () => {
    switch (currentPage) {
      case "dashboard": return <DashboardSection />;
      case "card": return <CardViewSection />;
      case "connect": return <ConnectSection />;
      case "goals": return <GoalsSection />;
      case "profile": return <ProfileSection />;
      default: return <DashboardSection />;
    }
  };

  return (
    <div className="min-h-screen bg-background relative pb-24">
      <FloatingParticles />
      <div className="absolute top-[-10%] right-[-10%] w-[300px] h-[300px] rounded-full bg-primary/5 blur-3xl" />
      <div className="relative z-10 max-w-lg mx-auto px-4 pt-8">
        {renderSection()}
      </div>
      <BottomNav />
    </div>
  );
};

export default HomePage;
