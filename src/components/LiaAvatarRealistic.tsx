import { motion, AnimatePresence } from "framer-motion";
import { Mic, Brain, Volume2, User } from "lucide-react";
import liaAvatar from "@/assets/lia-avatar.png";

export type LiaState = "idle" | "listening" | "thinking" | "speaking";

interface LiaAvatarRealisticProps {
  state: LiaState;
  className?: string;
}

const stateConfig = {
  idle: {
    glowClass: "glow-primary",
    icon: User,
    ringColor: "border-primary/30",
    pulseColor: "bg-primary/20",
    iconGlow: "glow-icon",
  },
  listening: {
    glowClass: "glow-listening",
    icon: Mic,
    ringColor: "border-lia-listening/50",
    pulseColor: "bg-lia-listening/30",
    iconGlow: "glow-icon-listening",
  },
  thinking: {
    glowClass: "glow-thinking",
    icon: Brain,
    ringColor: "border-lia-thinking/50",
    pulseColor: "bg-lia-thinking/30",
    iconGlow: "glow-icon-thinking",
  },
  speaking: {
    glowClass: "glow-speaking",
    icon: Volume2,
    ringColor: "border-lia-speaking/50",
    pulseColor: "bg-lia-speaking/30",
    iconGlow: "glow-icon-speaking",
  },
};

export const LiaAvatarRealistic = ({ state, className = "" }: LiaAvatarRealisticProps) => {
  const config = stateConfig[state];
  const Icon = config.icon;

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {/* Outer pulse rings */}
      <AnimatePresence>
        {state !== "idle" && (
          <>
            <motion.div
              initial={{ scale: 1, opacity: 0.4 }}
              animate={{ scale: 1.8, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
              className={`absolute w-64 h-64 rounded-full ${config.pulseColor}`}
            />
            <motion.div
              initial={{ scale: 1, opacity: 0.3 }}
              animate={{ scale: 1.5, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeOut", delay: 0.5 }}
              className={`absolute w-64 h-64 rounded-full ${config.pulseColor}`}
            />
            <motion.div
              initial={{ scale: 1, opacity: 0.2 }}
              animate={{ scale: 2, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "easeOut", delay: 1 }}
              className={`absolute w-64 h-64 rounded-full ${config.pulseColor}`}
            />
          </>
        )}
      </AnimatePresence>

      {/* Main avatar container */}
      <motion.div
        animate={state === "idle" ? { scale: [1, 1.02, 1] } : { scale: 1 }}
        transition={state === "idle" ? { duration: 4, repeat: Infinity, ease: "easeInOut" } : {}}
        className={`relative w-64 h-64 rounded-full ${config.glowClass} transition-all duration-500 overflow-hidden`}
      >
        {/* Avatar ring with gradient */}
        <motion.div 
          animate={state !== "idle" ? { rotate: 360 } : {}}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          className={`absolute inset-0 rounded-full border-4 ${config.ringColor} transition-colors duration-500`}
          style={{
            background: state !== "idle" 
              ? `conic-gradient(from 0deg, transparent, hsl(var(--primary) / 0.3), transparent)`
              : undefined
          }}
        />
        
        {/* Inner glow layer */}
        <motion.div
          animate={{ opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-2 rounded-full bg-gradient-to-br from-card/50 to-secondary/30"
        />

        {/* Avatar image */}
        <div className="absolute inset-4 rounded-full overflow-hidden">
          <img 
            src={liaAvatar}
            alt="LIA Avatar"
            className="w-full h-full object-cover"
          />
          
          {/* Lip sync overlay when speaking */}
          <AnimatePresence>
            {state === "speaking" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute bottom-[22%] left-1/2 -translate-x-1/2 pointer-events-none"
              >
                {/* Mouth animation overlay */}
                <motion.div
                  animate={{
                    scaleY: [1, 1.8, 0.6, 1.4, 1],
                    scaleX: [1, 0.85, 1.15, 0.9, 1],
                  }}
                  transition={{
                    duration: 0.25,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="w-8 h-3 rounded-full"
                  style={{
                    background: "rgba(180, 120, 110, 0.6)",
                    boxShadow: "0 0 10px rgba(0,0,0,0.3)",
                    mixBlendMode: "multiply",
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Listening indicator glow on face */}
          <AnimatePresence>
            {state === "listening" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: [0.2, 0.4, 0.2] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="absolute inset-0 rounded-full bg-lia-listening/20"
              />
            )}
          </AnimatePresence>

          {/* Thinking indicator on face */}
          <AnimatePresence>
            {state === "thinking" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: [0.1, 0.3, 0.1] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1, repeat: Infinity }}
                className="absolute inset-0 rounded-full bg-lia-thinking/20"
              />
            )}
          </AnimatePresence>
        </div>

        {/* State icon badge */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          key={state}
          className={`absolute -bottom-2 left-1/2 -translate-x-1/2 w-14 h-14 rounded-full bg-card border-2 border-border flex items-center justify-center ${config.iconGlow}`}
        >
          <motion.div
            animate={state !== "idle" ? { scale: [1, 1.2, 1] } : {}}
            transition={{ duration: 1, repeat: Infinity }}
          >
            <Icon className="w-6 h-6 text-primary" />
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Floating particles when active */}
      <AnimatePresence>
        {state !== "idle" && (
          <>
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0 }}
                animate={{
                  opacity: [0, 1, 0],
                  scale: [0, 1, 0],
                  x: [0, (i % 2 === 0 ? 1 : -1) * (50 + i * 20)],
                  y: [0, -80 - i * 15],
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 2 + i * 0.3,
                  repeat: Infinity,
                  delay: i * 0.3,
                }}
                className={`absolute w-2 h-2 rounded-full ${
                  state === "listening" ? "bg-lia-listening" :
                  state === "thinking" ? "bg-lia-thinking" :
                  "bg-primary"
                }`}
              />
            ))}
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
