import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { CheckCircle, Star } from "lucide-react";

interface SuccessFeedbackProps {
  message: string;
  emoji?: string;
  show: boolean;
  onComplete?: () => void;
}

export function SuccessFeedback({ message, emoji, show, onComplete }: SuccessFeedbackProps) {
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number }>>([]);

  useEffect(() => {
    if (show) {
      // Create confetti particles
      const newParticles = Array.from({ length: 20 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
      }));
      setParticles(newParticles);

      const timer = setTimeout(() => {
        setParticles([]);
        onComplete?.();
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
      {/* Confetti particles */}
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute animate-ping"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            animationDuration: `${0.5 + Math.random()}s`,
          }}
        >
          <Star className="w-4 h-4 md:w-6 md:h-6 text-yellow-400 fill-yellow-400" />
        </div>
      ))}

      {/* Success card */}
      <Card className="bg-green-500 text-white p-8 md:p-12 shadow-2xl animate-bounce pointer-events-auto">
        <div className="flex flex-col items-center gap-4">
          <CheckCircle className="w-16 h-16 md:w-20 md:h-20" />
          {emoji && (
            <span className="text-8xl md:text-9xl" role="img" aria-label={message}>
              {emoji}
            </span>
          )}
          <h2 className="text-4xl md:text-6xl font-bold text-center">
            {message}
          </h2>
          <p className="text-2xl md:text-3xl font-semibold">Great job!</p>
        </div>
      </Card>
    </div>
  );
}
