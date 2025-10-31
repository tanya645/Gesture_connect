import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { WebcamGestureDetector } from "@/components/WebcamGestureDetector";
import { TemplateButton } from "@/components/TemplateButton";
import { SuccessFeedback } from "@/components/SuccessFeedback";
import { Header } from "@/components/Header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Volume2, Plus, Loader2 } from "lucide-react";
import { speak } from "@/lib/speech";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { matchGesture } from "@/lib/gestureRecognition";
import type { HandLandmarks } from "@/lib/useMediaPipeHands";
import type { Profile, Template, Gesture, InsertCommunicationLog } from "@shared/schema";

export default function CommunicationPage() {
  const [, params] = useRoute("/communicate/:id");
  const [, setLocation] = useLocation();
  const profileId = params?.id;

  const [currentMessage, setCurrentMessage] = useState("");
  const [currentEmoji, setCurrentEmoji] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [gestureConfidence, setGestureConfidence] = useState(0);
  const lastMatchedGestureRef = useRef<string | null>(null);

  const { data: profile, isLoading: profileLoading } = useQuery<Profile>({
    queryKey: ["/api/profiles", profileId],
    enabled: !!profileId,
  });

  const { data: templates = [], isLoading: templatesLoading } = useQuery<Template[]>({
    queryKey: ["/api/templates"],
  });

  const { data: gestures = [] } = useQuery<Gesture[]>({
    queryKey: ["/api/gestures", profileId],
    enabled: !!profileId,
  });

  const logMutation = useMutation({
    mutationFn: async (data: InsertCommunicationLog) => {
      return await apiRequest("POST", "/api/logs", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/logs"] });
    },
  });

  const handleTemplateClick = (template: Template) => {
    setCurrentMessage(template.label);
    setCurrentEmoji(template.emoji);
    speak(template.label);
    setShowSuccess(true);

    if (profileId) {
      logMutation.mutate({
        profileId,
        message: template.label,
        emoji: template.emoji,
        type: "template",
      });
    }
  };

  const handleSpeak = () => {
    if (currentMessage) {
      speak(currentMessage);
    }
  };

  const handleGestureDetected = (landmarks: HandLandmarks) => {
    if (!gestures || gestures.length === 0) return;

    const match = matchGesture(landmarks, gestures);

    if (match) {
      setGestureConfidence(match.confidence);

      // Only trigger if this is a new gesture (not the same as last one)
      if (match.gesture.id !== lastMatchedGestureRef.current) {
        lastMatchedGestureRef.current = match.gesture.id;

        setCurrentMessage(match.gesture.label);
        setCurrentEmoji(match.gesture.emoji);
        speak(match.gesture.label);
        setShowSuccess(true);

        if (profileId) {
          logMutation.mutate({
            profileId,
            message: match.gesture.label,
            emoji: match.gesture.emoji,
            type: "gesture",
          });
        }

        // Reset after 2 seconds to allow detecting the same gesture again
        setTimeout(() => {
          lastMatchedGestureRef.current = null;
          setGestureConfidence(0);
        }, 2000);
      }
    } else {
      setGestureConfidence(0);
      // Reset last matched after some time of no match
      if (lastMatchedGestureRef.current) {
        setTimeout(() => {
          lastMatchedGestureRef.current = null;
        }, 1000);
      }
    }
  };

  if (profileLoading || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  const categories = Array.from(new Set(templates.map(t => t.category)));

  return (
    <div className="min-h-screen bg-background">
      <Header currentProfile={profile} onProfileClick={() => setLocation("/")} />

      <div className="container mx-auto px-4 py-6 md:py-8 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
          {/* Left column - Webcam */}
          <div className="lg:col-span-2">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">Gesture Recognition</h2>
            <WebcamGestureDetector 
              sensitivity={profile.sensitivity}
              confidence={gestureConfidence}
              onGestureDetected={handleGestureDetected}
            />

            {/* Current Message Display */}
            <Card className="mt-6 p-6 md:p-8 min-h-32 md:min-h-40 rounded-3xl bg-gradient-to-br from-primary/10 to-purple-500/10">
              {currentMessage ? (
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 flex-1">
                    {currentEmoji && (
                      <span className="text-6xl md:text-8xl" role="img" aria-label={currentMessage}>
                        {currentEmoji}
                      </span>
                    )}
                    <p className="text-3xl md:text-5xl font-bold text-foreground" data-testid="text-current-message">
                      {currentMessage}
                    </p>
                  </div>
                  <Button 
                    size="icon" 
                    className="w-14 h-14 md:w-16 md:h-16 rounded-full"
                    onClick={handleSpeak}
                    data-testid="button-speak"
                  >
                    <Volume2 className="w-7 h-7 md:w-8 h-8" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-center">
                  <p className="text-xl md:text-2xl text-muted-foreground">
                    Make a gesture or tap a button to communicate
                  </p>
                </div>
              )}
            </Card>
          </div>

          {/* Right column - Templates & Gestures */}
          <div>
            <Tabs defaultValue="templates" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="templates" className="text-base md:text-lg" data-testid="tab-templates">
                  Templates
                </TabsTrigger>
                <TabsTrigger value="gestures" className="text-base md:text-lg" data-testid="tab-gestures">
                  My Gestures ({gestures.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="templates" className="space-y-4">
                {templatesLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                ) : categories.length > 0 ? (
                  categories.map((category) => (
                    <div key={category}>
                      <h3 className="text-lg font-semibold mb-3 capitalize">{category}</h3>
                      <div className="grid grid-cols-2 gap-3">
                        {templates
                          .filter((t) => t.category === category)
                          .map((template) => (
                            <TemplateButton
                              key={template.id}
                              template={template}
                              onClick={handleTemplateClick}
                            />
                          ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground py-8">No templates available</p>
                )}
              </TabsContent>

              <TabsContent value="gestures" className="space-y-4">
                {gestures.length > 0 ? (
                  <div className="grid grid-cols-1 gap-3">
                    {gestures.map((gesture) => (
                      <Button
                        key={gesture.id}
                        variant="outline"
                        className="min-h-20 flex items-center justify-start gap-3 p-4"
                        onClick={() => {
                          setCurrentMessage(gesture.label);
                          setCurrentEmoji(gesture.emoji);
                          speak(gesture.label);
                          setShowSuccess(true);

                          logMutation.mutate({
                            profileId: profileId!,
                            message: gesture.label,
                            emoji: gesture.emoji,
                            type: "gesture",
                          });
                        }}
                        data-testid={`button-use-gesture-${gesture.id}`}
                      >
                        <span className="text-4xl">{gesture.emoji}</span>
                        <span className="text-lg font-semibold">{gesture.label}</span>
                      </Button>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground mb-4">No custom gestures yet</p>
                    <Button 
                      onClick={() => setLocation(`/training/${profileId}`)}
                      data-testid="button-create-gesture"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Create Gesture
                    </Button>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

      <SuccessFeedback
        message={currentMessage}
        emoji={currentEmoji}
        show={showSuccess}
        onComplete={() => setShowSuccess(false)}
      />
    </div>
  );
}
