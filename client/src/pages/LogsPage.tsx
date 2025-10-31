import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/Header";
import { Loader2, MessageSquare, Hand } from "lucide-react";
import { format } from "date-fns";
import type { CommunicationLog, Profile } from "@shared/schema";

export default function LogsPage() {
  const { data: logs = [], isLoading: logsLoading } = useQuery<CommunicationLog[]>({
    queryKey: ["/api/logs"],
  });

  const { data: profiles = [] } = useQuery<Profile[]>({
    queryKey: ["/api/profiles"],
  });

  const getProfileName = (profileId: string) => {
    const profile = profiles.find((p) => p.id === profileId);
    return profile?.name || "Unknown";
  };

  if (logsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="container mx-auto px-4 py-6 md:py-8 max-w-5xl">
        <h1 className="text-3xl md:text-5xl font-bold mb-8">Communication History</h1>

        {logs.length > 0 ? (
          <div className="space-y-4">
            {logs.map((log) => (
              <Card key={log.id} className="p-4 md:p-6 hover-elevate transition-all" data-testid={`log-entry-${log.id}`}>
                <div className="flex items-start gap-4">
                  {log.emoji && (
                    <div className="text-4xl md:text-5xl flex-shrink-0" role="img" aria-label={log.message}>
                      {log.emoji}
                    </div>
                  )}
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <Badge variant={log.type === "gesture" ? "default" : "secondary"} className="gap-1">
                        {log.type === "gesture" ? (
                          <Hand className="w-3 h-3" />
                        ) : (
                          <MessageSquare className="w-3 h-3" />
                        )}
                        {log.type === "gesture" ? "Custom Gesture" : "Template"}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {getProfileName(log.profileId)}
                      </span>
                    </div>
                    
                    <p className="text-xl md:text-2xl font-semibold text-foreground mb-2" data-testid={`log-message-${log.id}`}>
                      {log.message}
                    </p>
                    
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(log.createdAt), "PPpp")}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <div className="text-6xl mb-4">📝</div>
            <h2 className="text-2xl font-semibold mb-2">No communication history yet</h2>
            <p className="text-muted-foreground">
              Start communicating to see your history here
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
