import { motion, AnimatePresence } from "framer-motion";
import { Mic, Brain, Volume2, User } from "lucide-react";

export type LiaState = "idle" | "listening" | "thinking" | "speaking";

interface LiaAvatarProps {
  state: LiaState;
  className?: string;
}

const stateConfig = {
  idle: {
    glowClass: "glow-primary",
    icon: User,
    ringColor: "border-primary/30",
    pulseColor: "bg-primary/20",
  },
  listening: {
    glowClass: "glow-listening",
    icon: Mic,
    ringColor: "border-lia-listening/50",
    pulseColor: "bg-lia-listening/30",
  },
  thinking: {
    glowClass: "glow-thinking",
    icon: Brain,
    ringColor: "border-lia-thinking/50",
    pulseColor: "bg-lia-thinking/30",
  },
  speaking: {
    glowClass: "glow-speaking",
    icon: Volume2,
    ringColor: "border-lia-speaking/50",
    pulseColor: "bg-lia-speaking/30",
  },
};

export const LiaAvatar = ({ state, className = "" }: LiaAvatarProps) => {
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
              className={`absolute w-48 h-48 rounded-full ${config.pulseColor}`}
            />
            <motion.div
              initial={{ scale: 1, opacity: 0.3 }}
              animate={{ scale: 1.5, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeOut", delay: 0.5 }}
              className={`absolute w-48 h-48 rounded-full ${config.pulseColor}`}
            />
          </>
        )}
      </AnimatePresence>

      {/* Main avatar container */}
      <motion.div
        animate={state === "idle" ? { scale: [1, 1.02, 1] } : { scale: 1 }}
        transition={state === "idle" ? { duration: 4, repeat: Infinity, ease: "easeInOut" } : {}}
        className={`relative w-48 h-48 rounded-full ${config.glowClass} transition-all duration-500`}
      >
        {/* Avatar ring */}
        <div className={`absolute inset-0 rounded-full border-2 ${config.ringColor} transition-colors duration-500`} />
        
        {/* Inner glow layer */}
        <motion.div
          animate={{ opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-2 rounded-full bg-gradient-to-br from-card to-secondary/50"
        />

        {/* Avatar face container */}
        <div className="absolute inset-4 rounded-full bg-gradient-to-br from-secondary to-card flex items-center justify-center overflow-hidden">
          {/* Stylized face representation */}
          <div className="relative w-full h-full flex flex-col items-center justify-center">
            {/* Eyes */}
            <div className="flex gap-8 mb-4">
              <motion.div
                animate={state === "speaking" ? { scaleY: [1, 0.3, 1] } : { scaleY: 1 }}
                transition={{ duration: 0.3, repeat: state === "speaking" ? Infinity : 0, repeatDelay: 2 }}
                className="w-3 h-3 rounded-full bg-primary"
              />
              <motion.div
                animate={state === "speaking" ? { scaleY: [1, 0.3, 1] } : { scaleY: 1 }}
                transition={{ duration: 0.3, repeat: state === "speaking" ? Infinity : 0, repeatDelay: 2 }}
                className="w-3 h-3 rounded-full bg-primary"
              />
            </div>
            
            {/* Mouth / voice indicator */}
            <motion.div
              animate={
                state === "speaking" 
                  ? { scaleY: [1, 2, 0.5, 1.5, 1], scaleX: [1, 0.8, 1.2, 0.9, 1] }
                  : state === "listening"
                  ? { scaleY: [1, 1.2, 1] }
                  : { scaleY: 1 }
              }
              transition={{ 
                duration: state === "speaking" ? 0.4 : 1.5, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
              className="w-8 h-2 rounded-full bg-primary/80"
            />
          </div>
        </div>

        {/* State icon badge */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          key={state}
          className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-card border border-border flex items-center justify-center"
        >
          <Icon className="w-5 h-5 text-primary" />
        </motion.div>
      </motion.div>
    </div>
  );
};
