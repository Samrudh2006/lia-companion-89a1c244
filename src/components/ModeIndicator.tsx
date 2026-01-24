import { motion } from "framer-motion";
import { MessageCircle, BookOpen, Target } from "lucide-react";

export type AssistantMode = "default" | "study" | "focus";

interface ModeIndicatorProps {
  mode: AssistantMode;
  onModeChange: (mode: AssistantMode) => void;
}

const modes = [
  { id: "default" as const, label: "Default", icon: MessageCircle, description: "Friendly conversation" },
  { id: "study" as const, label: "Study", icon: BookOpen, description: "Patient teaching" },
  { id: "focus" as const, label: "Focus", icon: Target, description: "Minimal distractions" },
];

export const ModeIndicator = ({ mode, onModeChange }: ModeIndicatorProps) => {
  return (
    <div className="flex gap-2 p-1 rounded-full bg-secondary/50 backdrop-blur-sm border border-border/50">
      {modes.map((m) => {
        const Icon = m.icon;
        const isActive = mode === m.id;
        
        return (
          <button
            key={m.id}
            onClick={() => onModeChange(m.id)}
            className="relative px-4 py-2 rounded-full transition-colors duration-300"
          >
            {isActive && (
              <motion.div
                layoutId="activeMode"
                className="absolute inset-0 bg-primary/20 rounded-full border border-primary/30"
                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
              />
            )}
            <span className="relative flex items-center gap-2">
              <Icon className={`w-4 h-4 transition-colors ${isActive ? "text-primary" : "text-muted-foreground"}`} />
              <span className={`text-sm font-medium transition-colors ${isActive ? "text-foreground" : "text-muted-foreground"}`}>
                {m.label}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
};
