import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, Trash2, X, Check, XCircle } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface Memory {
  id: string;
  memory_type: string;
  key: string;
  value: string;
  importance: number;
  remembered: boolean; // Added remembered field
}

interface MemoryPanelProps {
  memories: Memory[];
  onClearMemory: (key?: string) => void;
  onToggleMemory: (id: string, remembered: boolean) => void; // New prop
  isOpen: boolean;
  onClose: () => void;
}

const memoryTypeColors: Record<string, string> = {
  user_info: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  preference: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  topic: 'bg-green-500/20 text-green-400 border-green-500/30',
  conversation: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
};

export const MemoryPanel = ({ memories, onClearMemory, onToggleMemory, isOpen, onClose }: MemoryPanelProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, x: 300 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 300 }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="fixed right-0 top-0 h-full w-80 glass border-l border-border/50 z-50 flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border/30">
            <div className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-foreground">What I Know About You</h3>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-secondary transition-colors"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>

          {/* Memory list */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {memories.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                <Brain className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No memories yet.</p>
                <p className="text-xs mt-1">I'll remember important things as we talk.</p>
              </div>
            ) : (
              memories.map((memory) => (
                <motion.div
                  key={memory.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-3 rounded-lg border ${memoryTypeColors[memory.memory_type] || 'bg-secondary/50 border-border/30'} ${!memory.remembered ? 'opacity-50 grayscale' : ''}`}
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-medium uppercase opacity-70">
                            {memory.memory_type.replace('_', ' ')}
                          </span>
                          <span className="text-xs opacity-50">
                            ★ {memory.importance}
                          </span>
                        </div>
                        <p className="text-xs font-medium opacity-80">{memory.key}</p>
                        <p className="text-sm mt-1">{memory.value}</p>
                      </div>
                      <button
                        onClick={() => onClearMemory(memory.key)}
                        className="p-1 rounded hover:bg-destructive/20 transition-colors"
                        title="Delete memory"
                      >
                        <Trash2 className="w-3 h-3 text-destructive" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-border/30">
                      <Label htmlFor={`remember-switch-${memory.id}`} className="text-xs flex items-center gap-1">
                        {memory.remembered ? <Check className="w-3 h-3 text-green-500" /> : <XCircle className="w-3 h-3 text-red-500" />}
                        {memory.remembered ? "Used in responses" : "Not used"}
                      </Label>
                      <Switch
                        id={`remember-switch-${memory.id}`}
                        checked={memory.remembered}
                        onCheckedChange={(checked) => onToggleMemory(memory.id, checked)}
                      />
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>

          {/* Clear all button */}
          {memories.length > 0 && (
            <div className="p-4 border-t border-border/30">
              <button
                onClick={() => onClearMemory()}
                className="w-full py-2 px-4 text-sm text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
              >
                Clear All Memories
              </button>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};