import { motion, AnimatePresence } from "framer-motion";
import { Mic, Brain, Volume2, User } from "lucide-react";

export type LiaState = "idle" | "listening" | "thinking" | "speaking";
export type LiaMood = "neutral" | "happy" | "warning"; // Added mood type

interface LiaAvatarRealisticProps {
  state: LiaState;
  mood?: LiaMood; // Added mood prop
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

export const LiaAvatarRealistic = ({ state, mood = "neutral", className = "" }: LiaAvatarRealisticProps) => {
  const config = stateConfig[state];
  const Icon = config.icon;

  const eyeBlinkVariants = {
    blink: {
      scaleY: [1, 0.2, 1],
      transition: { duration: 0.1, repeat: Infinity, repeatDelay: Math.random() * 5 + 2 },
    },
    open: { scaleY: 1 },
  };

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
        {/* Animated 3D Avatar Face */}
        <div className="absolute inset-0 flex items-center justify-center">
          {/* Head */}
          <motion.div
            animate={{
              y: state === "speaking" ? [0, -5, 0] : 0,
            }}
            transition={{ duration: 0.5, repeat: state === "speaking" ? Infinity : 0 }}
            className="relative w-48 h-48"
          >
            {/* Face circle */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-amber-100 to-amber-200 border-4 border-amber-300/30" />
            
            {/* Hair */}
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-40 h-32 bg-gradient-to-b from-amber-900 to-amber-800 rounded-t-full" />
            <div className="absolute -top-4 left-8 w-24 h-20 bg-gradient-to-br from-amber-900 to-amber-800 rounded-full" />
            <div className="absolute -top-4 right-8 w-24 h-20 bg-gradient-to-bl from-amber-900 to-amber-800 rounded-full" />
            
            {/* Eyes */}
            <div className="absolute top-16 left-12 flex gap-8">
              <motion.div
                variants={eyeBlinkVariants}
                animate={state === "idle" || state === "thinking" ? "blink" : "open"}
                className="relative"
              >
                <div className="w-6 h-6 bg-gradient-to-br from-amber-900 to-amber-950 rounded-full" />
                <motion.div
                  animate={{
                    scale: state === "listening" ? [1, 1.2, 1] : 1,
                  }}
                  transition={{ duration: 1, repeat: state === "listening" ? Infinity : 0 }}
                  className="absolute inset-1 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full"
                />
                <div className="absolute top-1 left-1 w-2 h-2 bg-white rounded-full" />
              </motion.div>
              
              <motion.div
                variants={eyeBlinkVariants}
                animate={state === "idle" || state === "thinking" ? "blink" : "open"}
                className="relative"
              >
                <div className="w-6 h-6 bg-gradient-to-br from-amber-900 to-amber-950 rounded-full" />
                <motion.div
                  animate={{
                    scale: state === "listening" ? [1, 1.2, 1] : 1,
                  }}
                  transition={{ duration: 1, repeat: state === "listening" ? Infinity : 0 }}
                  className="absolute inset-1 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full"
                />
                <div className="absolute top-1 left-1 w-2 h-2 bg-white rounded-full" />
              </motion.div>
            </div>
            
            {/* Nose */}
            <div className="absolute top-24 left-1/2 -translate-x-1/2 w-3 h-4 bg-gradient-to-b from-amber-200 to-amber-300 rounded-full" />
            
            {/* Mouth - animated for speaking */}
            <div className="absolute top-32 left-1/2 -translate-x-1/2">
              <AnimatePresence mode="wait">
                {state === "speaking" ? (
                  <motion.div
                    key="speaking"
                    initial={{ scaleY: 0 }}
                    animate={{ 
                      scaleY: [0.5, 1.5, 0.8, 1.3, 0.6, 1.2, 0.7],
                      scaleX: [1, 0.9, 1.1, 0.95, 1.05, 0.92, 1],
                    }}
                    exit={{ scaleY: 0 }}
                    transition={{ duration: 0.5, repeat: Infinity }}
                    className="w-8 h-6 bg-gradient-to-b from-rose-400 to-rose-500 rounded-full"
                  />
                ) : state === "thinking" ? (
                  <motion.div
                    key="thinking"
                    animate={{ x: [-2, 2, -2] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="w-8 h-2 bg-amber-400 rounded-full"
                  />
                ) : (
                  <motion.div
                    key="idle"
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="w-8 h-3 bg-gradient-to-b from-rose-300 to-rose-400 rounded-full"
                  />
                )}
              </AnimatePresence>
            </div>
            
            {/* Cheeks */}
            <motion.div
              animate={{
                opacity: state === "speaking" ? [0.3, 0.6, 0.3] : 0.3,
              }}
              transition={{ duration: 0.5, repeat: state === "speaking" ? Infinity : 0 }}
              className="absolute top-20 left-6 w-8 h-8 bg-rose-300 rounded-full opacity-30 blur-sm"
            />
            <motion.div
              animate={{
                opacity: state === "speaking" ? [0.3, 0.6, 0.3] : 0.3,
              }}
              transition={{ duration: 0.5, repeat: state === "speaking" ? Infinity : 0 }}
              className="absolute top-20 right-6 w-8 h-8 bg-rose-300 rounded-full opacity-30 blur-sm"
            />
          </motion.div>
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