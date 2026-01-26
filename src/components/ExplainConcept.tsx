import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, Send, BookOpen, Globe, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface ExplainConceptProps {
  isOpen: boolean;
  onClose: () => void;
  sendMessage: (message: string) => void;
}

export const ExplainConcept = ({ isOpen, onClose, sendMessage }: ExplainConceptProps) => {
  const [concept, setConcept] = useState("");
  const [explanationLevel, setExplanationLevel] = useState("5"); // Default to '5'
  const [useSyllabusExamples, setUseSyllabusExamples] = useState(false);
  const [useRealWorldAnalogies, setUseRealWorldAnalogies] = useState(false);

  const handleExplain = () => {
    if (!concept.trim()) {
      toast.error("Please enter a concept to explain.");
      return;
    }

    let prompt = `Explain the concept "${concept}"`;
    
    if (explanationLevel === "5") {
      prompt += " like I'm 5 years old.";
    } else if (explanationLevel === "12") {
      prompt += " like I'm 12 years old.";
    } else if (explanationLevel === "college") {
      prompt += " at a college level.";
    } else if (explanationLevel === "interview") {
      prompt += " as if I'm preparing for a job interview.";
    }

    if (useSyllabusExamples) {
      prompt += " Use examples from my study syllabus (if available in my documents/memories).";
    }
    if (useRealWorldAnalogies) {
      prompt += " Use real-world analogies to make it easier to understand.";
    }

    sendMessage(prompt);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40"
          />

          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-card border border-border rounded-2xl p-8 z-50"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-secondary transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col items-center gap-6">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-semibold text-center">Explain Concept</h2>
              <p className="text-sm text-muted-foreground text-center">
                Get a tailored explanation for any topic.
              </p>

              <div className="w-full space-y-4">
                <div>
                  <label htmlFor="concept" className="text-sm font-medium mb-1 block">Concept to Explain</label>
                  <Input
                    id="concept"
                    value={concept}
                    onChange={(e) => setConcept(e.target.value)}
                    placeholder="e.g., Quantum Entanglement, Supply and Demand"
                  />
                </div>

                <div>
                  <label htmlFor="level" className="text-sm font-medium mb-1 block">Explanation Level</label>
                  <Select value={explanationLevel} onValueChange={setExplanationLevel}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">Like I'm 5 years old</SelectItem>
                      <SelectItem value="12">Like I'm 12 years old</SelectItem>
                      <SelectItem value="college">College Level</SelectItem>
                      <SelectItem value="interview">Job Interview Prep</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between space-x-2">
                  <Label htmlFor="syllabus-examples" className="text-sm flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-muted-foreground" /> Use syllabus examples
                  </Label>
                  <Switch
                    id="syllabus-examples"
                    checked={useSyllabusExamples}
                    onCheckedChange={setUseSyllabusExamples}
                  />
                </div>

                <div className="flex items-center justify-between space-x-2">
                  <Label htmlFor="real-world-analogies" className="text-sm flex items-center gap-2">
                    <Globe className="w-4 h-4 text-muted-foreground" /> Use real-world analogies
                  </Label>
                  <Switch
                    id="real-world-analogies"
                    checked={useRealWorldAnalogies}
                    onCheckedChange={setUseRealWorldAnalogies}
                  />
                </div>

                <Button onClick={handleExplain} className="w-full gap-2">
                  <Lightbulb className="w-5 h-5" />
                  Get Explanation
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};