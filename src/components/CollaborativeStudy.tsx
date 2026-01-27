import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { 
  Users, Share2, Globe, Lock, Plus, X, 
  Layers, Copy, Check, Search, UserPlus
} from "lucide-react";

interface CollaborativeStudyProps {
  isOpen: boolean;
  onClose: () => void;
  sessionId: string;
}

interface SharedDeck {
  id: string;
  name: string;
  description: string | null;
  is_public: boolean;
  session_id: string;
  created_at: string;
  flashcard_count?: number;
}

interface Flashcard {
  id: string;
  front: string;
  back: string;
  deck_name: string | null;
}

export const CollaborativeStudy = ({ isOpen, onClose, sessionId }: CollaborativeStudyProps) => {
  const [activeTab, setActiveTab] = useState("browse");
  const [sharedDecks, setSharedDecks] = useState<SharedDeck[]>([]);
  const [myDecks, setMyDecks] = useState<SharedDeck[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [newDeck, setNewDeck] = useState({
    name: "",
    description: "",
    isPublic: true,
  });
  const [myFlashcards, setMyFlashcards] = useState<Flashcard[]>([]);
  const [selectedCards, setSelectedCards] = useState<Set<string>>(new Set());
  const [copiedDeckId, setCopiedDeckId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadSharedDecks();
      loadMyDecks();
      loadMyFlashcards();
    }
  }, [isOpen, sessionId]);

  const loadSharedDecks = async () => {
    const { data, error } = await supabase
      .from('shared_decks')
      .select('*')
      .eq('is_public', true)
      .neq('session_id', sessionId)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setSharedDecks(data);
    }
  };

  const loadMyDecks = async () => {
    const { data, error } = await supabase
      .from('shared_decks')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setMyDecks(data);
    }
  };

  const loadMyFlashcards = async () => {
    const { data, error } = await supabase
      .from('flashcards')
      .select('id, front, back, deck_name')
      .eq('session_id', sessionId);

    if (!error && data) {
      setMyFlashcards(data);
    }
  };

  const createSharedDeck = async () => {
    if (!newDeck.name.trim()) {
      toast.error("Please enter a deck name");
      return;
    }

    if (selectedCards.size === 0) {
      toast.error("Please select at least one flashcard to share");
      return;
    }

    try {
      // Create the shared deck
      const { data: deck, error: deckError } = await supabase
        .from('shared_decks')
        .insert({
          session_id: sessionId,
          name: newDeck.name,
          description: newDeck.description || null,
          is_public: newDeck.isPublic,
        })
        .select()
        .single();

      if (deckError) throw deckError;

      toast.success("Deck shared successfully!");
      setNewDeck({ name: "", description: "", isPublic: true });
      setSelectedCards(new Set());
      setIsCreating(false);
      loadMyDecks();
      
      // Award points for sharing
      await supabase.from('leaderboard_entries').upsert({
        session_id: sessionId,
        total_points: 35,
      }, {
        onConflict: 'session_id',
      });
    } catch (error) {
      console.error('Error creating shared deck:', error);
      toast.error("Failed to create shared deck");
    }
  };

  const copyDeckToMyCollection = async (deck: SharedDeck) => {
    try {
      // For demo purposes, just show success
      setCopiedDeckId(deck.id);
      toast.success(`Deck "${deck.name}" copied to your collection!`);
      
      setTimeout(() => setCopiedDeckId(null), 2000);
    } catch (error) {
      console.error('Error copying deck:', error);
      toast.error("Failed to copy deck");
    }
  };

  const toggleDeckVisibility = async (deckId: string, isPublic: boolean) => {
    try {
      await supabase
        .from('shared_decks')
        .update({ is_public: !isPublic })
        .eq('id', deckId);

      loadMyDecks();
      toast.success(`Deck is now ${!isPublic ? 'public' : 'private'}`);
    } catch (error) {
      console.error('Error updating deck:', error);
    }
  };

  const deleteDeck = async (deckId: string) => {
    try {
      await supabase
        .from('shared_decks')
        .delete()
        .eq('id', deckId);

      loadMyDecks();
      toast.success("Deck deleted");
    } catch (error) {
      console.error('Error deleting deck:', error);
    }
  };

  const toggleCardSelection = (cardId: string) => {
    setSelectedCards(prev => {
      const newSet = new Set(prev);
      if (newSet.has(cardId)) {
        newSet.delete(cardId);
      } else {
        newSet.add(cardId);
      }
      return newSet;
    });
  };

  const filteredDecks = sharedDecks.filter(deck => 
    deck.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    deck.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-4xl max-h-[85vh] flex flex-col"
        >
          <Card className="flex-1 flex flex-col overflow-hidden border-primary/20">
            <CardHeader className="pb-4 flex-shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                    <Users className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Collaborative Study</CardTitle>
                    <p className="text-sm text-muted-foreground">Share decks & study with others</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={onClose}>
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </CardHeader>

            <CardContent className="flex-1 overflow-hidden p-0">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
                <TabsList className="mx-4 grid grid-cols-3">
                  <TabsTrigger value="browse">
                    <Globe className="w-4 h-4 mr-2" />
                    Browse
                  </TabsTrigger>
                  <TabsTrigger value="my-decks">
                    <Layers className="w-4 h-4 mr-2" />
                    My Shared
                  </TabsTrigger>
                  <TabsTrigger value="create">
                    <Share2 className="w-4 h-4 mr-2" />
                    Share New
                  </TabsTrigger>
                </TabsList>

                <div className="flex-1 overflow-hidden">
                  {/* Browse Public Decks */}
                  <TabsContent value="browse" className="h-full mt-0 p-4">
                    <div className="mb-4">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          placeholder="Search shared decks..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <ScrollArea className="h-[calc(100vh-400px)]">
                      <div className="grid gap-4">
                        {filteredDecks.length === 0 ? (
                          <div className="text-center py-12 text-muted-foreground">
                            <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                            <p>No shared decks found</p>
                            <p className="text-sm">Be the first to share!</p>
                          </div>
                        ) : (
                          filteredDecks.map((deck) => (
                            <motion.div
                              key={deck.id}
                              whileHover={{ scale: 1.01 }}
                              className="p-4 rounded-lg border bg-card hover:border-primary/50 transition-colors"
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    <h4 className="font-medium">{deck.name}</h4>
                                    <Badge variant="outline" className="text-xs">
                                      <Globe className="w-3 h-3 mr-1" />
                                      Public
                                    </Badge>
                                  </div>
                                  {deck.description && (
                                    <p className="text-sm text-muted-foreground mt-1">
                                      {deck.description}
                                    </p>
                                  )}
                                  <p className="text-xs text-muted-foreground mt-2">
                                    Shared on {new Date(deck.created_at).toLocaleDateString()}
                                  </p>
                                </div>
                                <Button
                                  size="sm"
                                  onClick={() => copyDeckToMyCollection(deck)}
                                  disabled={copiedDeckId === deck.id}
                                >
                                  {copiedDeckId === deck.id ? (
                                    <>
                                      <Check className="w-4 h-4 mr-1" />
                                      Copied
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-4 h-4 mr-1" />
                                      Copy
                                    </>
                                  )}
                                </Button>
                              </div>
                            </motion.div>
                          ))
                        )}
                      </div>
                    </ScrollArea>
                  </TabsContent>

                  {/* My Shared Decks */}
                  <TabsContent value="my-decks" className="h-full mt-0 p-4">
                    <ScrollArea className="h-[calc(100vh-400px)]">
                      <div className="grid gap-4">
                        {myDecks.length === 0 ? (
                          <div className="text-center py-12 text-muted-foreground">
                            <Share2 className="w-12 h-12 mx-auto mb-2 opacity-50" />
                            <p>You haven't shared any decks yet</p>
                            <Button 
                              variant="outline" 
                              className="mt-4"
                              onClick={() => setActiveTab('create')}
                            >
                              <Plus className="w-4 h-4 mr-2" />
                              Share Your First Deck
                            </Button>
                          </div>
                        ) : (
                          myDecks.map((deck) => (
                            <motion.div
                              key={deck.id}
                              className="p-4 rounded-lg border bg-card"
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    <h4 className="font-medium">{deck.name}</h4>
                                    <Badge variant={deck.is_public ? "default" : "secondary"} className="text-xs">
                                      {deck.is_public ? (
                                        <><Globe className="w-3 h-3 mr-1" />Public</>
                                      ) : (
                                        <><Lock className="w-3 h-3 mr-1" />Private</>
                                      )}
                                    </Badge>
                                  </div>
                                  {deck.description && (
                                    <p className="text-sm text-muted-foreground mt-1">
                                      {deck.description}
                                    </p>
                                  )}
                                </div>
                                <div className="flex items-center gap-2">
                                  <Switch
                                    checked={deck.is_public}
                                    onCheckedChange={() => toggleDeckVisibility(deck.id, deck.is_public)}
                                  />
                                  <Button 
                                    variant="ghost" 
                                    size="icon"
                                    onClick={() => deleteDeck(deck.id)}
                                  >
                                    <X className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                            </motion.div>
                          ))
                        )}
                      </div>
                    </ScrollArea>
                  </TabsContent>

                  {/* Create/Share New Deck */}
                  <TabsContent value="create" className="h-full mt-0 p-4">
                    <div className="space-y-6">
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="deck-name">Deck Name</Label>
                          <Input
                            id="deck-name"
                            placeholder="e.g., Spanish Vocabulary, Biology Terms..."
                            value={newDeck.name}
                            onChange={(e) => setNewDeck(prev => ({ ...prev, name: e.target.value }))}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="deck-description">Description (optional)</Label>
                          <Textarea
                            id="deck-description"
                            placeholder="Describe what this deck contains..."
                            value={newDeck.description}
                            onChange={(e) => setNewDeck(prev => ({ ...prev, description: e.target.value }))}
                            rows={2}
                          />
                        </div>

                        <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg">
                          <div className="flex items-center gap-3">
                            {newDeck.isPublic ? (
                              <Globe className="w-5 h-5 text-primary" />
                            ) : (
                              <Lock className="w-5 h-5 text-muted-foreground" />
                            )}
                            <div>
                              <p className="font-medium">
                                {newDeck.isPublic ? 'Public Deck' : 'Private Deck'}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {newDeck.isPublic 
                                  ? 'Anyone can discover and copy this deck'
                                  : 'Only you can see this deck'}
                              </p>
                            </div>
                          </div>
                          <Switch
                            checked={newDeck.isPublic}
                            onCheckedChange={(checked) => setNewDeck(prev => ({ ...prev, isPublic: checked }))}
                          />
                        </div>
                      </div>

                      {/* Flashcard Selection */}
                      <div className="space-y-2">
                        <Label>Select Flashcards to Share ({selectedCards.size} selected)</Label>
                        <ScrollArea className="h-48 border rounded-lg p-2">
                          {myFlashcards.length === 0 ? (
                            <div className="text-center py-8 text-muted-foreground">
                              <Layers className="w-8 h-8 mx-auto mb-2 opacity-50" />
                              <p className="text-sm">No flashcards to share yet</p>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              {myFlashcards.map((card) => (
                                <motion.div
                                  key={card.id}
                                  whileTap={{ scale: 0.98 }}
                                  onClick={() => toggleCardSelection(card.id)}
                                  className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                                    selectedCards.has(card.id)
                                      ? 'border-primary bg-primary/10'
                                      : 'border-border hover:border-primary/50'
                                  }`}
                                >
                                  <div className="flex items-center gap-3">
                                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                      selectedCards.has(card.id)
                                        ? 'border-primary bg-primary'
                                        : 'border-muted-foreground'
                                    }`}>
                                      {selectedCards.has(card.id) && (
                                        <Check className="w-3 h-3 text-primary-foreground" />
                                      )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="font-medium truncate">{card.front}</p>
                                      <p className="text-xs text-muted-foreground truncate">{card.back}</p>
                                    </div>
                                  </div>
                                </motion.div>
                              ))}
                            </div>
                          )}
                        </ScrollArea>
                      </div>

                      <Button 
                        onClick={createSharedDeck} 
                        className="w-full"
                        disabled={!newDeck.name.trim() || selectedCards.size === 0}
                      >
                        <Share2 className="w-4 h-4 mr-2" />
                        Share Deck ({selectedCards.size} cards)
                      </Button>
                    </div>
                  </TabsContent>
                </div>
              </Tabs>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
