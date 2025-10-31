import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Hand, Trash2 } from "lucide-react";
import type { Gesture } from "@shared/schema";

interface GestureCardProps {
  gesture: Gesture;
  onDelete?: (gesture: Gesture) => void;
}

export function GestureCard({ gesture, onDelete }: GestureCardProps) {
  return (
    <Card className="p-4 md:p-6 hover-elevate transition-all" data-testid={`card-gesture-${gesture.id}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4 flex-1">
          <div className="text-5xl md:text-6xl" role="img" aria-label={gesture.label}>
            {gesture.emoji}
          </div>
          
          <div className="flex-1">
            <h3 className="text-xl md:text-2xl font-bold text-foreground" data-testid={`text-gesture-name-${gesture.id}`}>
              {gesture.name}
            </h3>
            <p className="text-lg md:text-xl text-muted-foreground mt-1">
              Says: "{gesture.label}"
            </p>
            <Badge className="mt-2" variant="secondary">
              <Hand className="w-3 h-3 mr-1" />
              Confidence: {Math.round(gesture.confidenceThreshold * 100)}%
            </Badge>
          </div>
        </div>

        {onDelete && (
          <Button
            size="icon"
            variant="destructive"
            onClick={() => onDelete(gesture)}
            data-testid={`button-delete-gesture-${gesture.id}`}
          >
            <Trash2 className="w-5 h-5" />
          </Button>
        )}
      </div>
    </Card>
  );
}
