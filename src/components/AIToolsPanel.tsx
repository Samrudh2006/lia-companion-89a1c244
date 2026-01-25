import { motion, AnimatePresence } from "framer-motion";
import { 
  X, Search, Calculator, Calendar, Clock, Globe, BookOpen, 
  FileText, Image, Music, Video, Code, Palette, 
  BarChart3, Lightbulb, Languages, Mic, Camera, Map, Newspaper, Bookmark
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";

interface AIToolsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onToolSelect: (tool: AITool) => void;
}

export interface AITool {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  category: "productivity" | "creative" | "research" | "utilities" | "media";
  prompt: string;
}

const aiTools: AITool[] = [
  // Productivity Tools
  { id: "summarizer", name: "Summarizer", description: "Summarize long texts and articles", icon: FileText, category: "productivity", prompt: "Summarize the following text:" },
  { id: "scheduler", name: "Scheduler", description: "Help plan and organize your day", icon: Calendar, category: "productivity", prompt: "Help me create a schedule for:" },
  { id: "timer", name: "Pomodoro Timer", description: "Focus timer with breaks", icon: Clock, category: "productivity", prompt: "Start a pomodoro session for:" },
  { id: "notes", name: "Smart Notes", description: "Organize and structure your notes", icon: Bookmark, category: "productivity", prompt: "Help me organize these notes:" },
  
  // Research Tools
  { id: "research", name: "Research Assistant", description: "Help with research topics", icon: Search, category: "research", prompt: "Research the following topic:" },
  { id: "factcheck", name: "Fact Checker", description: "Verify information accuracy", icon: Lightbulb, category: "research", prompt: "Verify this information:" },
  { id: "news", name: "News Digest", description: "Get latest news summaries", icon: Newspaper, category: "research", prompt: "Give me the latest news about:" },
  { id: "citation", name: "Citation Helper", description: "Generate citations and references", icon: BookOpen, category: "research", prompt: "Create a citation for:" },
  
  // Creative Tools
  { id: "writer", name: "Creative Writer", description: "Generate creative content", icon: Palette, category: "creative", prompt: "Write creatively about:" },
  { id: "brainstorm", name: "Brainstormer", description: "Generate ideas and concepts", icon: Lightbulb, category: "creative", prompt: "Brainstorm ideas for:" },
  { id: "storyteller", name: "Story Generator", description: "Create engaging stories", icon: BookOpen, category: "creative", prompt: "Create a story about:" },
  { id: "poetry", name: "Poetry Writer", description: "Write poems and verses", icon: FileText, category: "creative", prompt: "Write a poem about:" },
  
  // Utilities
  { id: "calculator", name: "Calculator", description: "Advanced math calculations", icon: Calculator, category: "utilities", prompt: "Calculate:" },
  { id: "translator", name: "Translator", description: "Translate between languages", icon: Languages, category: "utilities", prompt: "Translate the following:" },
  { id: "coder", name: "Code Helper", description: "Help with programming", icon: Code, category: "utilities", prompt: "Help me with this code:" },
  { id: "analyzer", name: "Data Analyzer", description: "Analyze data patterns", icon: BarChart3, category: "utilities", prompt: "Analyze this data:" },
  
  // Media Tools
  { id: "image", name: "Image Describer", description: "Describe and analyze images", icon: Image, category: "media", prompt: "Describe this image:" },
  { id: "audio", name: "Audio Helper", description: "Audio transcription and analysis", icon: Music, category: "media", prompt: "Help with this audio:" },
  { id: "video", name: "Video Analyzer", description: "Analyze video content", icon: Video, category: "media", prompt: "Analyze this video:" },
  { id: "maps", name: "Location Helper", description: "Get location information", icon: Map, category: "media", prompt: "Tell me about this location:" },
];

const categoryColors: Record<string, string> = {
  productivity: "from-green-500/20 to-emerald-500/20 border-green-500/30",
  creative: "from-purple-500/20 to-pink-500/20 border-purple-500/30",
  research: "from-blue-500/20 to-cyan-500/20 border-blue-500/30",
  utilities: "from-orange-500/20 to-amber-500/20 border-orange-500/30",
  media: "from-red-500/20 to-rose-500/20 border-red-500/30",
};

const categoryIcons: Record<string, string> = {
  productivity: "text-green-400",
  creative: "text-purple-400",
  research: "text-blue-400",
  utilities: "text-orange-400",
  media: "text-red-400",
};

export const AIToolsPanel = ({ isOpen, onClose, onToolSelect }: AIToolsPanelProps) => {
  const handleToolClick = (tool: AITool) => {
    onToolSelect(tool);
    toast.success(`${tool.name} activated!`, {
      description: tool.description,
    });
  };

  const groupedTools = aiTools.reduce((acc, tool) => {
    if (!acc[tool.category]) acc[tool.category] = [];
    acc[tool.category].push(tool);
    return acc;
  }, {} as Record<string, AITool[]>);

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
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed bottom-0 left-0 right-0 h-[70vh] bg-card border-t border-border rounded-t-3xl z-50 flex flex-col"
          >
            {/* Handle */}
            <div className="flex justify-center py-2">
              <div className="w-12 h-1.5 rounded-full bg-border" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-3 border-b border-border">
              <div className="flex items-center gap-3">
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-lia-glow-secondary flex items-center justify-center"
                >
                  <Lightbulb className="w-5 h-5 text-primary-foreground" />
                </motion.div>
                <div>
                  <h2 className="text-lg font-semibold">AI Tools</h2>
                  <p className="text-xs text-muted-foreground">20 powerful tools at your fingertips</p>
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
            <ScrollArea className="flex-1 px-6 py-4">
              <div className="space-y-6">
                {Object.entries(groupedTools).map(([category, tools]) => (
                  <div key={category}>
                    <h3 className={`text-sm font-medium mb-3 capitalize ${categoryIcons[category]}`}>
                      {category}
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
                      {tools.map((tool, index) => {
                        const Icon = tool.icon;
                        return (
                          <motion.button
                            key={tool.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            whileHover={{ scale: 1.05, y: -5 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleToolClick(tool)}
                            className={`p-4 rounded-xl bg-gradient-to-br ${categoryColors[category]} border backdrop-blur-sm flex flex-col items-center gap-2 transition-all hover:shadow-lg hover:shadow-primary/10`}
                          >
                            <motion.div
                              animate={{ 
                                boxShadow: [
                                  "0 0 10px hsl(var(--primary) / 0.3)",
                                  "0 0 20px hsl(var(--primary) / 0.5)",
                                  "0 0 10px hsl(var(--primary) / 0.3)",
                                ]
                              }}
                              transition={{ duration: 2, repeat: Infinity }}
                              className="w-10 h-10 rounded-full bg-background/50 flex items-center justify-center"
                            >
                              <Icon className={`w-5 h-5 ${categoryIcons[category]}`} />
                            </motion.div>
                            <span className="text-xs font-medium text-center">{tool.name}</span>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
