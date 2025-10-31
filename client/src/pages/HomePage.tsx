import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ProfileCard } from "@/components/ProfileCard";
import { Plus, Loader2 } from "lucide-react";
import type { Profile } from "@shared/schema";

export default function HomePage() {
  const { data: profiles, isLoading } = useQuery<Profile[]>({
    queryKey: ["/api/profiles"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  const hasProfiles = profiles && profiles.length > 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="text-center mb-12 md:mb-16">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-4 bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
            Gesture Connect
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground">
            Communicate through simple gestures
          </p>
        </div>

        {hasProfiles ? (
          <>
            <h2 className="text-2xl md:text-3xl font-semibold mb-6 text-center">
              Select a Profile
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {profiles.map((profile) => (
                <Link key={profile.id} href={`/communicate/${profile.id}`}>
                  <ProfileCard
                    profile={profile}
                    onSelect={() => {}}
                  />
                </Link>
              ))}
            </div>
            <div className="text-center">
              <Link href="/profiles">
                <Button size="lg" className="gap-2 min-h-16 px-8 text-lg" data-testid="button-manage-profiles">
                  <Plus className="w-6 h-6" />
                  Create New Profile
                </Button>
              </Link>
            </div>
          </>
        ) : (
          <div className="max-w-2xl mx-auto text-center">
            <div className="mb-8 text-8xl">👋</div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Welcome!</h2>
            <p className="text-lg md:text-xl text-muted-foreground mb-8">
              Let's create your first profile to get started with gesture communication.
            </p>
            <Link href="/profiles">
              <Button size="lg" className="gap-2 min-h-16 px-12 text-xl" data-testid="button-create-first-profile">
                <Plus className="w-6 h-6" />
                Create Profile
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
