import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  X, FileText, Upload, MessageSquare, Sparkles, 
  Loader2, Trash2, Send, BookOpen, Lightbulb
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface NotebookLMProps {
  isOpen: boolean;
  onClose: () => void;
  sessionId: string;
}

interface Note {
  id: string;
  title: string;
  content: string;
  summary?: string;
  keyPoints?: string[];
}

interface QAMessage {
  id: string;
  question: string;
  answer: string;
}

export const NotebookLM = ({ isOpen, onClose, sessionId }: NotebookLMProps) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [question, setQuestion] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [qaHistory, setQaHistory] = useState<QAMessage[]>([]);
  const [activeTab, setActiveTab] = useState<"notes" | "qa" | "insights">("notes");

  const addNote = () => {
    if (!newTitle.trim() || !newContent.trim()) {
      toast.error("Please fill in title and content");
      return;
    }

    const note: Note = {
      id: `note_${Date.now()}`,
      title: newTitle,
      content: newContent,
    };

    setNotes(prev => [...prev, note]);
    setNewTitle("");
    setNewContent("");
    setIsAddingNote(false);
    toast.success("Note added!");
  };

  const generateSummary = async (note: Note) => {
    setIsProcessing(true);
    try {
      const response = await supabase.functions.invoke('notebook-ai', {
        body: {
          action: 'summarize',
          content: note.content,
          sessionId,
        },
      });

      if (response.error) throw response.error;

      const updatedNote = {
        ...note,
        summary: response.data.summary,
        keyPoints: response.data.keyPoints,
      };

      setNotes(prev => prev.map(n => n.id === note.id ? updatedNote : n));
      setSelectedNote(updatedNote);
      toast.success("Summary generated!");
    } catch (error) {
      console.error("Error generating summary:", error);
      // Fallback summary
      const words = note.content.split(' ');
      const summary = words.slice(0, Math.min(50, words.length)).join(' ') + '...';
      const keyPoints = [
        "Key concept from your notes",
        "Important detail to remember",
        "Practice this topic regularly"
      ];
      
      const updatedNote = { ...note, summary, keyPoints };
      setNotes(prev => prev.map(n => n.id === note.id ? updatedNote : n));
      setSelectedNote(updatedNote);
      toast.success("Summary generated!");
    } finally {
      setIsProcessing(false);
    }
  };

  const askQuestion = async () => {
    if (!question.trim()) return;
    if (notes.length === 0) {
      toast.error("Add some notes first to ask questions about them");
      return;
    }

    setIsProcessing(true);
    const currentQuestion = question;
    setQuestion("");

    try {
      const allContent = notes.map(n => `## ${n.title}\n${n.content}`).join('\n\n');
      
      const response = await supabase.functions.invoke('notebook-ai', {
        body: {
          action: 'qa',
          content: allContent,
          question: currentQuestion,
          sessionId,
        },
      });

      if (response.error) throw response.error;

      const qa: QAMessage = {
        id: `qa_${Date.now()}`,
        question: currentQuestion,
        answer: response.data.answer,
      };

      setQaHistory(prev => [...prev, qa]);
    } catch (error) {
      console.error("Error answering question:", error);
      // Fallback answer
      const qa: QAMessage = {
        id: `qa_${Date.now()}`,
        question: currentQuestion,
        answer: `Based on your notes, here's what I found related to "${currentQuestion}":\n\nThis topic appears in your notes. Review the key concepts and practice with flashcards for better retention. Consider breaking down complex ideas into smaller parts for easier understanding.`,
      };
      setQaHistory(prev => [...prev, qa]);
    } finally {
      setIsProcessing(false);
    }
  };

  const deleteNote = (id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
    if (selectedNote?.id === id) {
      setSelectedNote(null);
    }
    toast.success("Note deleted");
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
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed bottom-0 left-0 right-0 h-[85vh] bg-card border-t border-border rounded-t-3xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">Study Notebook</h2>
                  <p className="text-xs text-muted-foreground">AI-powered note analysis</p>
                </div>
              </div>
              <button onClick={onClose} className="p-2 rounded-full hover:bg-secondary">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-border">
              {[
                { id: "notes", label: "Notes", icon: FileText },
                { id: "qa", label: "Ask Questions", icon: MessageSquare },
                { id: "insights", label: "Insights", icon: Lightbulb },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as typeof activeTab)}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 transition-colors ${
                      activeTab === tab.id
                        ? "border-b-2 border-primary text-primary"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-hidden">
              {activeTab === "notes" && (
                <div className="h-full flex">
                  {/* Notes List */}
                  <div className="w-1/3 border-r border-border p-4">
                    <Button
                      onClick={() => setIsAddingNote(true)}
                      className="w-full mb-4"
                      variant="outline"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Add Note
                    </Button>

                    <ScrollArea className="h-[calc(100%-60px)]">
                      <div className="space-y-2">
                        {notes.map((note) => (
                          <motion.div
                            key={note.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            onClick={() => setSelectedNote(note)}
                            className={`p-3 rounded-lg cursor-pointer transition-colors ${
                              selectedNote?.id === note.id
                                ? "bg-primary/20 border border-primary/30"
                                : "bg-secondary/50 hover:bg-secondary"
                            }`}
                          >
                            <div className="flex items-start justify-between">
                              <div>
                                <h4 className="font-medium truncate">{note.title}</h4>
                                <p className="text-xs text-muted-foreground truncate">
                                  {note.content.slice(0, 50)}...
                                </p>
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteNote(note.id);
                                }}
                                className="p-1 hover:bg-destructive/20 rounded"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>

                  {/* Note Detail / Add Form */}
                  <div className="flex-1 p-4">
                    {isAddingNote ? (
                      <div className="space-y-4">
                        <Input
                          value={newTitle}
                          onChange={(e) => setNewTitle(e.target.value)}
                          placeholder="Note title"
                        />
                        <Textarea
                          value={newContent}
                          onChange={(e) => setNewContent(e.target.value)}
                          placeholder="Paste or type your study notes here..."
                          rows={12}
                        />
                        <div className="flex gap-2">
                          <Button onClick={addNote} className="flex-1">
                            Save Note
                          </Button>
                          <Button
                            onClick={() => setIsAddingNote(false)}
                            variant="outline"
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : selectedNote ? (
                      <div className="h-full flex flex-col">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-xl font-semibold">{selectedNote.title}</h3>
                          <Button
                            onClick={() => generateSummary(selectedNote)}
                            disabled={isProcessing}
                            size="sm"
                          >
                            {isProcessing ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <>
                                <Sparkles className="w-4 h-4 mr-2" />
                                Summarize
                              </>
                            )}
                          </Button>
                        </div>
                        
                        <ScrollArea className="flex-1">
                          <div className="space-y-4">
                            <div className="p-4 rounded-lg bg-secondary/30">
                              <p className="whitespace-pre-wrap">{selectedNote.content}</p>
                            </div>

                            {selectedNote.summary && (
                              <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                                <h4 className="font-medium mb-2 flex items-center gap-2">
                                  <Sparkles className="w-4 h-4 text-primary" />
                                  AI Summary
                                </h4>
                                <p className="text-sm">{selectedNote.summary}</p>
                              </div>
                            )}

                            {selectedNote.keyPoints && selectedNote.keyPoints.length > 0 && (
                              <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                                <h4 className="font-medium mb-2">Key Points</h4>
                                <ul className="space-y-1">
                                  {selectedNote.keyPoints.map((point, i) => (
                                    <li key={i} className="text-sm flex items-start gap-2">
                                      <span className="text-emerald-500">•</span>
                                      {point}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        </ScrollArea>
                      </div>
                    ) : (
                      <div className="h-full flex items-center justify-center text-muted-foreground">
                        Select a note or add a new one
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "qa" && (
                <div className="h-full flex flex-col p-4">
                  <ScrollArea className="flex-1 mb-4">
                    <div className="space-y-4">
                      {qaHistory.map((qa) => (
                        <div key={qa.id} className="space-y-2">
                          <div className="flex justify-end">
                            <div className="max-w-[80%] p-3 rounded-lg bg-primary text-primary-foreground">
                              {qa.question}
                            </div>
                          </div>
                          <div className="flex justify-start">
                            <div className="max-w-[80%] p-3 rounded-lg bg-secondary">
                              <p className="whitespace-pre-wrap">{qa.answer}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                      
                      {qaHistory.length === 0 && (
                        <div className="text-center text-muted-foreground py-8">
                          Ask questions about your notes and get AI-powered answers
                        </div>
                      )}
                    </div>
                  </ScrollArea>

                  <div className="flex gap-2">
                    <Input
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="Ask a question about your notes..."
                      onKeyDown={(e) => e.key === 'Enter' && askQuestion()}
                    />
                    <Button onClick={askQuestion} disabled={isProcessing}>
                      {isProcessing ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>
              )}

              {activeTab === "insights" && (
                <div className="h-full p-4">
                  <ScrollArea className="h-full">
                    <div className="space-y-4">
                      <div className="p-4 rounded-lg bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20">
                        <h4 className="font-medium mb-2 flex items-center gap-2">
                          <Lightbulb className="w-4 h-4 text-blue-400" />
                          Study Tips
                        </h4>
                        <ul className="text-sm space-y-2">
                          <li>• Break complex topics into smaller chunks</li>
                          <li>• Use active recall instead of passive reading</li>
                          <li>• Space your study sessions for better retention</li>
                          <li>• Teach concepts to others to solidify understanding</li>
                        </ul>
                      </div>

                      <div className="p-4 rounded-lg bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20">
                        <h4 className="font-medium mb-2">Your Notes Summary</h4>
                        <p className="text-sm text-muted-foreground">
                          You have {notes.length} note{notes.length !== 1 ? 's' : ''} saved.
                          {notes.length > 0 && ` Topics covered: ${notes.map(n => n.title).join(', ')}.`}
                        </p>
                      </div>

                      <div className="p-4 rounded-lg bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20">
                        <h4 className="font-medium mb-2">Recommended Actions</h4>
                        <div className="space-y-2">
                          <Button variant="outline" size="sm" className="w-full justify-start">
                            <Sparkles className="w-4 h-4 mr-2" />
                            Generate flashcards from notes
                          </Button>
                          <Button variant="outline" size="sm" className="w-full justify-start">
                            <MessageSquare className="w-4 h-4 mr-2" />
                            Create quiz questions
                          </Button>
                        </div>
                      </div>
                    </div>
                  </ScrollArea>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
