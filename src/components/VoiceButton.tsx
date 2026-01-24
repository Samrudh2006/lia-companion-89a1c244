import { motion } from "framer-motion";
import { Mic, MicOff } from "lucide-react";

interface VoiceButtonProps {
  isListening: boolean;
  onToggle: () => void;
}

export const VoiceButton = ({ isListening, onToggle }: VoiceButtonProps) => {
  return (
    <motion.button
      onClick={onToggle}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`relative w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 ${
        isListening 
          ? "bg-lia-listening glow-listening" 
          : "bg-secondary hover:bg-secondary/80 border border-border"
      }`}
    >
      {/* Pulse rings when listening */}
      {isListening && (
        <>
          <motion.div
            animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="absolute inset-0 rounded-full bg-lia-listening/30"
          />
          <motion.div
            animate={{ scale: [1, 1.3], opacity: [0.3, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
            className="absolute inset-0 rounded-full bg-lia-listening/20"
          />
        </>
      )}
      
      <motion.div
        initial={false}
        animate={{ rotate: isListening ? 0 : 0 }}
      >
        {isListening ? (
          <Mic className="w-6 h-6 text-primary-foreground" />
        ) : (
          <MicOff className="w-6 h-6 text-muted-foreground" />
        )}
      </motion.div>
    </motion.button>
  );
};
