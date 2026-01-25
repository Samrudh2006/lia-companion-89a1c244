import { motion, AnimatePresence } from "framer-motion";
import { 
  X, BookOpen, Brain, Target, Timer, FileQuestion, 
  Sparkles, Layers, PenTool, CheckCircle2, RotateCcw
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";

interface StudyToolsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onToolSelect: (tool: StudyTool) => void;
}

export interface StudyTool {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  prompt: string;
}

const studyTools: StudyTool[] = [
  { 
    id: "flashcards", 
    name: "Flashcards", 
    description: "Create and review flashcards", 
    icon: Layers, 
    prompt: "Create flashcards for the topic:" 
  },
  { 
    id: "quiz", 
    name: "Quiz Me", 
    description: "Generate quiz questions", 
    icon: FileQuestion, 
    prompt: "Create a quiz about:" 
  },
  { 
    id: "explain", 
    name: "Explain Like I'm 5", 
    description: "Simple explanations of complex topics", 
    icon: Sparkles, 
    prompt: "Explain this simply:" 
  },
  { 
    id: "summarize", 
    name: "Summarize Notes", 
    description: "Condense your study materials", 
    icon: BookOpen, 
    prompt: "Summarize these notes:" 
  },
  { 
    id: "mindmap", 
    name: "Mind Map", 
    description: "Create concept connections", 
    icon: Brain, 
    prompt: "Create a mind map for:" 
  },
  { 
    id: "practice", 
    name: "Practice Problems", 
    description: "Generate practice exercises", 
    icon: PenTool, 
    prompt: "Create practice problems for:" 
  },
  { 
    id: "pomodoro", 
    name: "Pomodoro", 
    description: "Focus timer with breaks", 
    icon: Timer, 
    prompt: "Start a study session for:" 
  },
  { 
    id: "review", 
    name: "Spaced Review", 
    description: "Optimize retention with spaced repetition", 
    icon: RotateCcw, 
    prompt: "Schedule spaced review for:" 
  },
  { 
    id: "goals", 
    name: "Study Goals", 
    description: "Set and track learning objectives", 
    icon: Target, 
    prompt: "Help me set study goals for:" 
  },
  { 
    id: "check", 
    name: "Knowledge Check", 
    description: "Test your understanding", 
    icon: CheckCircle2, 
    prompt: "Test my understanding of:" 
  },
];

export const StudyToolsPanel = ({ isOpen, onClose, onToolSelect }: StudyToolsPanelProps) => {
  const handleToolClick = (tool: StudyTool) => {
    onToolSelect(tool);
    toast.success(`${tool.name} ready!`, {
      description: tool.description,
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: "-100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "-100%", opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed left-0 top-0 h-full w-full max-w-sm bg-card border-r border-border z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center gap-3">
                <motion.div
                  animate={{ 
                    boxShadow: [
                      "0 0 20px hsl(142 71% 45% / 0.3)",
                      "0 0 40px hsl(142 71% 45% / 0.5)",
                      "0 0 20px hsl(142 71% 45% / 0.3)",
                    ]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center"
                >
                  <BookOpen className="w-5 h-5 text-white" />
                </motion.div>
                <div>
                  <h2 className="text-lg font-semibold">Study Mode</h2>
                  <p className="text-xs text-muted-foreground">Tools for effective learning</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-secondary transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tools Grid */}
            <ScrollArea className="flex-1 p-4">
              <div className="grid grid-cols-2 gap-3">
                {studyTools.map((tool, index) => {
                  const Icon = tool.icon;
                  return (
                    <motion.button
                      key={tool.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ scale: 1.05, y: -3 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleToolClick(tool)}
                      className="p-4 rounded-xl bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20 backdrop-blur-sm flex flex-col items-center gap-3 transition-all hover:shadow-lg hover:shadow-green-500/10"
                    >
                      <motion.div
                        animate={{ 
                          boxShadow: [
                            "0 0 10px hsl(142 71% 45% / 0.2)",
                            "0 0 20px hsl(142 71% 45% / 0.4)",
                            "0 0 10px hsl(142 71% 45% / 0.2)",
                          ]
                        }}
                        transition={{ duration: 2, repeat: Infinity, delay: index * 0.1 }}
                        className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center"
                      >
                        <Icon className="w-6 h-6 text-green-400" />
                      </motion.div>
                      <div className="text-center">
                        <span className="text-sm font-medium block">{tool.name}</span>
                        <span className="text-xs text-muted-foreground">{tool.description}</span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </ScrollArea>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
