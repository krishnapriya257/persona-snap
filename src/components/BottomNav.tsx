import React from "react";
import { motion } from "framer-motion";
import { useAppContext } from "@/context/AppContext";
import { LayoutDashboard, CreditCard, User, Users, Target } from "lucide-react";

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "card", label: "Card", icon: CreditCard },
  { id: "connect", label: "Connect", icon: Users },
  { id: "goals", label: "Goals", icon: Target },
  { id: "profile", label: "Profile", icon: User },
];

const BottomNav: React.FC = () => {
  const { currentPage, setCurrentPage } = useAppContext();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50">
      <div className="glass-card-elevated mx-4 mb-4 rounded-2xl px-2 py-2 flex items-center justify-around">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setCurrentPage(id)}
            className={`relative flex flex-col items-center gap-0.5 py-2 px-3 rounded-xl transition-all ${
              currentPage === id ? "text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {currentPage === id && (
              <motion.div
                layoutId="nav-indicator"
                className="absolute inset-0 bg-primary/10 rounded-xl"
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
              />
            )}
            <Icon size={20} className="relative z-10" />
            <span className="text-[10px] font-medium relative z-10">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default BottomNav;
