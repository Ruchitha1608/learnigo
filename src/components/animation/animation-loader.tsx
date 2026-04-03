import { motion } from "framer-motion";

import { cn } from "@/lib/utils";

interface LoadingDotsProps {
  className?: string;
}

export const LoadingDots: React.FC<LoadingDotsProps> = ({ className }) => {
  return (
    <div className="my-1 flex gap-1">
      {[1, 2, 3].map((dot) => (
        <motion.div
          key={dot}
          className={cn("bg-primary", className)}
          style={{
            width: 5,
            height: 5,
            borderRadius: "50%",
          }}
          animate={{ y: [0, -8, 0] }}
          transition={{
            duration: 1,
            repeat: Infinity,
            delay: dot * 0.2,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
};
