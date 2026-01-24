import { motion } from "framer-motion";
import { LiaState } from "./LiaAvatar";

interface StatusIndicatorProps {
  state: LiaState;
}

const statusMessages = {
  idle: "Ready to help",
  listening: "I'm listening...",
  thinking: "Let me think...",
  speaking: "Speaking...",
};

const statusColors = {
  idle: "text-muted-foreground",
  listening: "text-lia-listening",
  thinking: "text-lia-thinking",
  speaking: "text-primary",
};

export const StatusIndicator = ({ state }: StatusIndicatorProps) => {
  return (
    <motion.div
      key={state}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex items-center gap-3"
    >
      {/* Animated dots for active states */}
      {state !== "idle" && (
        <div className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
              className={`w-2 h-2 rounded-full ${
                state === "listening" ? "bg-lia-listening" : 
                state === "thinking" ? "bg-lia-thinking" : 
                "bg-primary"
              }`}
            />
          ))}
        </div>
      )}
      
      <span className={`text-lg font-medium ${statusColors[state]} transition-colors duration-300`}>
        {statusMessages[state]}
      </span>
    </motion.div>
  );
};
