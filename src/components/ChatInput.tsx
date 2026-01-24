import { useState } from "react";
import { motion } from "framer-motion";
import { Send, Paperclip } from "lucide-react";
import { VoiceButton } from "./VoiceButton";

interface ChatInputProps {
  onSend: (message: string) => void;
  isListening: boolean;
  onVoiceToggle: () => void;
  placeholder?: string;
}

export const ChatInput = ({ onSend, isListening, onVoiceToggle, placeholder = "Type a message or say \"Hey LIA\"..." }: ChatInputProps) => {
  const [message, setMessage] = useState("");

  const handleSend = () => {
    if (message.trim()) {
      onSend(message.trim());
      setMessage("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex items-center gap-4 p-4 glass rounded-2xl">
      {/* Attachment button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="w-10 h-10 rounded-full flex items-center justify-center bg-secondary/50 hover:bg-secondary transition-colors"
      >
        <Paperclip className="w-5 h-5 text-muted-foreground" />
      </motion.button>

      {/* Text input */}
      <div className="flex-1 relative">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none text-sm py-2"
        />
      </div>

      {/* Voice button */}
      <VoiceButton isListening={isListening} onToggle={onVoiceToggle} />

      {/* Send button */}
      <motion.button
        onClick={handleSend}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        disabled={!message.trim()}
        className="w-12 h-12 rounded-full bg-primary flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
      >
        <Send className="w-5 h-5 text-primary-foreground" />
      </motion.button>
    </div>
  );
};
