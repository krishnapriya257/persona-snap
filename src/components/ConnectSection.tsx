import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAppContext } from "@/context/AppContext";
import { Heart, MessageCircle } from "lucide-react";

interface ConnectUser {
  name: string;
  username: string;
  about: string;
  profilePhoto: string | null;
}

const ConnectSection: React.FC = () => {
  const { authUser } = useAppContext();
  const [users, setUsers] = useState<ConnectUser[]>([]);

  useEffect(() => {
    const fetchUsers = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("name, username, about, profile_photo")
        .neq("user_id", authUser?.id || "")
        .limit(20);
      if (data) {
        setUsers(data.map((u) => ({
          name: u.name,
          username: u.username,
          about: u.about || "",
          profilePhoto: u.profile_photo,
        })));
      }
    };
    fetchUsers();
  }, [authUser]);

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="text-2xl font-display font-bold text-foreground">Connect</h2>
        <p className="text-muted-foreground text-sm">Discover people on their growth journey</p>
      </motion.div>

      {users.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6 text-center">
          <p className="text-muted-foreground text-sm">No other users yet. Invite friends with your referral code!</p>
        </motion.div>
      )}

      {users.map((u, i) => (
        <motion.div key={u.username + i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
          className="glass-card p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center text-primary-foreground font-bold text-lg shrink-0 overflow-hidden">
            {u.profilePhoto ? (
              <img src={u.profilePhoto} alt={u.name} className="w-full h-full object-cover" />
            ) : (
              u.name.charAt(0).toUpperCase()
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-foreground text-sm">{u.name}</h4>
            <p className="text-muted-foreground text-xs">@{u.username}</p>
            {u.about && <p className="text-muted-foreground text-xs mt-0.5 truncate">{u.about}</p>}
          </div>
          <div className="flex gap-2 shrink-0">
            <button className="w-9 h-9 rounded-xl bg-secondary flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all">
              <Heart size={16} />
            </button>
            <button className="w-9 h-9 rounded-xl bg-secondary flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all">
              <MessageCircle size={16} />
            </button>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default ConnectSection;
