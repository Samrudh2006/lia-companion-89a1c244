import { motion, AnimatePresence } from "framer-motion";
import { Maximize2, Mic, MicOff, X } from "lucide-react";
import { LiaState } from "@/components/LiaAvatar";
import liaAvatar from "@/assets/lia-avatar.png";

interface FloatingWidgetProps {
  isVisible: boolean;
  state: LiaState;
  isListening: boolean;
  onExpand: () => void;
  onClose: () => void;
  onVoiceToggle: () => void;
  lastMessage?: string;
}

export const FloatingWidget = ({
  isVisible,
  state,
  isListening,
  onExpand,
  onClose,
  onVoiceToggle,
  lastMessage,
}: FloatingWidgetProps) => {
  const getGlowClass = () => {
    switch (state) {
      case "listening": return "glow-listening";
      case "thinking": return "glow-thinking";
      case "speaking": return "glow-speaking";
      default: return "glow-primary";
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ scale: 0, opacity: 0, y: 100 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0, opacity: 0, y: 100 }}
          transition={{ type: "spring", damping: 20, stiffness: 300 }}
          className="fixed bottom-6 right-6 z-50"
        >
          <div className="relative">
            {/* Pulse rings when active */}
            {state !== "idle" && (
              <>
                <motion.div
                  initial={{ scale: 1, opacity: 0.3 }}
                  animate={{ scale: 2, opacity: 0 }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="absolute inset-0 rounded-full bg-primary/30"
                />
                <motion.div
                  initial={{ scale: 1, opacity: 0.2 }}
                  animate={{ scale: 2.5, opacity: 0 }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
                  className="absolute inset-0 rounded-full bg-primary/20"
                />
              </>
            )}

            {/* Main widget */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              className={`relative w-20 h-20 rounded-full bg-card border border-border cursor-pointer overflow-hidden ${getGlowClass()}`}
              onClick={onExpand}
            >
              {/* Avatar image */}
              <img
                src={liaAvatar}
                alt="LIA"
                className="w-full h-full object-cover"
              />

              {/* Lip sync overlay when speaking */}
              <AnimatePresence>
                {state === "speaking" && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute bottom-2 left-1/2 -translate-x-1/2"
                  >
                    <motion.div
                      animate={{
                        scaleY: [1, 1.5, 0.8, 1.3, 1],
                        scaleX: [1, 0.9, 1.1, 0.95, 1],
                      }}
                      transition={{
                        duration: 0.3,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="w-6 h-2 rounded-full bg-primary/60 backdrop-blur-sm"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* State indicator dot */}
              <div className={`absolute top-1 right-1 w-3 h-3 rounded-full ${
                state === "listening" ? "bg-lia-listening animate-pulse" :
                state === "thinking" ? "bg-lia-thinking animate-pulse" :
                state === "speaking" ? "bg-lia-speaking animate-pulse" :
                "bg-primary/50"
              }`} />
            </motion.div>

            {/* Action buttons */}
            <div className="absolute -left-14 top-1/2 -translate-y-1/2 flex flex-col gap-2">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onVoiceToggle();
                }}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  isListening
                    ? "bg-lia-listening text-white glow-listening"
                    : "bg-card border border-border hover:bg-secondary"
                }`}
              >
                {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onExpand();
                }}
                className="w-10 h-10 rounded-full bg-card border border-border flex items-center justify-center hover:bg-secondary transition-colors"
              >
                <Maximize2 className="w-4 h-4" />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onClose();
                }}
                className="w-10 h-10 rounded-full bg-card border border-border flex items-center justify-center hover:bg-destructive/20 hover:text-destructive transition-colors"
              >
                <X className="w-4 h-4" />
              </motion.button>
            </div>

            {/* Last message preview */}
            <AnimatePresence>
              {lastMessage && (
                <motion.div
                  initial={{ opacity: 0, x: 20, scale: 0.8 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 20, scale: 0.8 }}
                  className="absolute bottom-full right-0 mb-2 max-w-xs"
                >
                  <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
                    <p className="text-sm text-foreground line-clamp-2">{lastMessage}</p>
                  </div>
                  <div className="absolute -bottom-1 right-6 w-3 h-3 bg-card border-r border-b border-border rotate-45" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
