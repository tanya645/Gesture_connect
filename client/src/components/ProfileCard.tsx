import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { UserCircle, Pencil, Trash2 } from "lucide-react";
import { getAvatarGradient } from "@/lib/colors";
import type { Profile } from "@shared/schema";

interface ProfileCardProps {
  profile: Profile;
  onSelect: (profile: Profile) => void;
  onEdit?: (profile: Profile) => void;
  onDelete?: (profile: Profile) => void;
}

export function ProfileCard({ profile, onSelect, onEdit, onDelete }: ProfileCardProps) {
  return (
    <Card 
      className="p-6 hover-elevate active-elevate-2 cursor-pointer transition-all"
      onClick={() => onSelect(profile)}
      data-testid={`card-profile-${profile.id}`}
    >
      <div className="flex flex-col items-center gap-4">
        <Avatar className="w-24 h-24 md:w-32 md:h-32">
          <AvatarFallback className={`bg-gradient-to-br ${getAvatarGradient(profile.avatarColor)} text-white text-3xl md:text-4xl font-bold`}>
            {profile.name.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        
        <div className="text-center">
          <h3 className="text-2xl md:text-3xl font-bold text-foreground" data-testid={`text-profile-name-${profile.id}`}>
            {profile.name}
          </h3>
          <p className="text-sm md:text-base text-muted-foreground mt-1">
            Tap to start
          </p>
        </div>

        {(onEdit || onDelete) && (
          <div className="flex gap-2 mt-2">
            {onEdit && (
              <Button
                size="sm"
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(profile);
                }}
                data-testid={`button-edit-profile-${profile.id}`}
              >
                <Pencil className="w-4 h-4 mr-2" />
                Edit
              </Button>
            )}
            {onDelete && (
              <Button
                size="sm"
                variant="destructive"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(profile);
                }}
                data-testid={`button-delete-profile-${profile.id}`}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </Button>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
