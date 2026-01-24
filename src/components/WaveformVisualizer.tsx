import { motion } from "framer-motion";

interface WaveformVisualizerProps {
  isActive: boolean;
  barCount?: number;
}

export const WaveformVisualizer = ({ isActive, barCount = 5 }: WaveformVisualizerProps) => {
  return (
    <div className="flex items-center justify-center gap-1 h-8">
      {Array.from({ length: barCount }).map((_, i) => (
        <motion.div
          key={i}
          animate={
            isActive
              ? {
                  height: [8, 24, 12, 28, 8],
                  opacity: [0.5, 1, 0.7, 1, 0.5],
                }
              : { height: 8, opacity: 0.3 }
          }
          transition={{
            duration: 0.8,
            repeat: isActive ? Infinity : 0,
            delay: i * 0.1,
            ease: "easeInOut",
          }}
          className="w-1 rounded-full bg-primary"
          style={{ minHeight: 8 }}
        />
      ))}
    </div>
  );
};
