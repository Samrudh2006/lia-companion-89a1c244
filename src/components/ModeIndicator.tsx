import { motion } from "framer-motion";
import { Crown, Wrench, PenTool, Activity } from "lucide-react";

export type AssistantMode = "default" | "ceo" | "builder" | "content" | "operations";

interface ModeIndicatorProps {
  mode: AssistantMode;
  onModeChange: (mode: AssistantMode) => void;
}

const modes = [
  { id: "default" as const, label: "Auto", icon: Activity, description: "Auto-detect mode" },
  { id: "ceo" as const, label: "CEO", icon: Crown, description: "Task routing & planning" },
  { id: "builder" as const, label: "Builder", icon: Wrench, description: "Technical execution" },
  { id: "content" as const, label: "Content", icon: PenTool, description: "Writing & branding" },
  { id: "operations" as const, label: "Ops", icon: Activity, description: "Tracking & productivity" },
];

export const ModeIndicator = ({ mode, onModeChange }: ModeIndicatorProps) => {
  return (
    <div className="flex gap-1 p-1 rounded-full bg-secondary/50 backdrop-blur-sm border border-border/50">
      {modes.map((m) => {
        const Icon = m.icon;
        const isActive = mode === m.id;
        
        return (
          <button
            key={m.id}
            onClick={() => onModeChange(m.id)}
            className="relative px-3 py-1.5 rounded-full transition-colors duration-300"
            title={m.description}
          >
            {isActive && (
              <motion.div
                layoutId="activeMode"
                className="absolute inset-0 bg-primary/20 rounded-full border border-primary/30"
                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
              />
            )}
            <span className="relative flex items-center gap-1.5">
              <Icon className={`w-3.5 h-3.5 transition-colors ${isActive ? "text-primary" : "text-muted-foreground"}`} />
              <span className={`text-xs font-medium transition-colors ${isActive ? "text-foreground" : "text-muted-foreground"}`}>
                {m.label}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
};
