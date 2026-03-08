import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppContext } from "@/context/AppContext";
import { supabase } from "@/integrations/supabase/client";
import FloatingParticles from "@/components/FloatingParticles";
import { ArrowRight, Upload, Music, Heart, Pencil } from "lucide-react";
import { toast } from "sonner";

const OnboardingPage: React.FC = () => {
  const { authUser, updateProfile } = useAppContext();
  const [step, setStep] = useState(0);
  const [hobbies, setHobbies] = useState("");
  const [musicTaste, setMusicTaste] = useState("");
  const [about, setAbout] = useState("");
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const stepsConfig = [
    { label: "Your Hobbies", icon: <Heart size={20} />, desc: "What do you love doing?" },
    { label: "Music Taste", icon: <Music size={20} />, desc: "What sounds move you?" },
    { label: "About You", icon: <Pencil size={20} />, desc: "Tell us about yourself" },
    { label: "Profile Photo", icon: <Upload size={20} />, desc: "Upload your best photo" },
  ];

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onload = (ev) => setPhotoPreview(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleNext = async () => {
    if (step < 3) {
      setStep((p) => p + 1);
    } else {
      setIsSubmitting(true);
      let photoUrl: string | null = null;

      // Upload photo to storage if provided
      if (photoFile && authUser) {
        const ext = photoFile.name.split(".").pop();
        const filePath = `${authUser.id}/avatar.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("profile-photos")
          .upload(filePath, photoFile, { upsert: true });
        if (!uploadError) {
          const { data: urlData } = supabase.storage.from("profile-photos").getPublicUrl(filePath);
          photoUrl = urlData.publicUrl;
        }
      }

      await updateProfile({
        hobbies,
        musicTaste,
        about,
        profilePhoto: photoUrl,
        onboardingDone: true,
      });
      setIsSubmitting(false);
      toast.success("Profile personalized!");
    }
  };

  const hobbyOptions = ["Reading", "Gaming", "Cooking", "Sports", "Art", "Travel", "Music", "Photography"];
  const musicOptions = ["Pop", "Rock", "Hip-Hop", "Jazz", "Classical", "EDM", "R&B", "Indie"];

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
      <FloatingParticles />
      <div className="absolute top-[-15%] right-[-10%] w-[400px] h-[400px] rounded-full bg-accent/10 blur-3xl" />
      <div className="absolute bottom-[-15%] left-[-10%] w-[400px] h-[400px] rounded-full bg-primary/10 blur-3xl" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 w-full max-w-lg mx-4 glass-card-elevated p-8 lg:p-10">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-display font-bold text-foreground">Personalize Your Pulse</h2>
          <p className="text-muted-foreground text-sm mt-1">Step {step + 1} of 4</p>
          <div className="flex gap-1.5 mt-4 max-w-xs mx-auto">
            {stepsConfig.map((_, i) => (
              <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= step ? "gradient-primary" : "bg-secondary"}`} />
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
            <div className="flex items-center gap-3 text-primary">
              {stepsConfig[step].icon}
              <div>
                <h3 className="font-semibold text-foreground">{stepsConfig[step].label}</h3>
                <p className="text-sm text-muted-foreground">{stepsConfig[step].desc}</p>
              </div>
            </div>

            {step === 0 && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {hobbyOptions.map((h) => (
                    <button key={h} onClick={() => setHobbies((p) => p.includes(h) ? p.replace(h + ", ", "").replace(h, "") : p ? p + ", " + h : h)}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${hobbies.includes(h) ? "gradient-primary text-primary-foreground" : "bg-secondary text-foreground border border-border hover:border-primary/50"}`}>
                      {h}
                    </button>
                  ))}
                </div>
                <input value={hobbies} onChange={(e) => setHobbies(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-secondary border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-foreground text-sm" placeholder="Or type your hobbies..." />
              </div>
            )}

            {step === 1 && (
              <div className="flex flex-wrap gap-2">
                {musicOptions.map((m) => (
                  <button key={m} onClick={() => setMusicTaste((p) => p.includes(m) ? p.replace(m + ", ", "").replace(m, "") : p ? p + ", " + m : m)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${musicTaste.includes(m) ? "gradient-primary text-primary-foreground" : "bg-secondary text-foreground border border-border hover:border-primary/50"}`}>
                    {m}
                  </button>
                ))}
              </div>
            )}

            {step === 2 && (
              <textarea value={about} onChange={(e) => setAbout(e.target.value)} rows={4}
                className="w-full px-4 py-3 rounded-xl bg-secondary border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-foreground text-sm resize-none"
                placeholder="Tell us something interesting about yourself..." />
            )}

            {step === 3 && (
              <div className="flex flex-col items-center gap-4">
                <label className="w-32 h-32 rounded-full bg-secondary border-2 border-dashed border-primary/40 flex items-center justify-center cursor-pointer hover:border-primary transition-all overflow-hidden">
                  {photoPreview ? (
                    <img src={photoPreview} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <Upload className="text-primary/50" size={32} />
                  )}
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
                <p className="text-xs text-muted-foreground">Click to upload your photo</p>
              </div>
            )}

            <button onClick={handleNext} disabled={isSubmitting}
              className="w-full py-3 rounded-xl gradient-primary text-primary-foreground font-semibold hover:opacity-90 transition-all glow-primary flex items-center justify-center gap-2 disabled:opacity-50">
              {isSubmitting ? "Saving..." : step === 3 ? "Generate My Card" : "Continue"} <ArrowRight size={18} />
            </button>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default OnboardingPage;
