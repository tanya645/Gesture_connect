import { useState, useRef } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { WebcamGestureDetector } from "@/components/WebcamGestureDetector";
import { Header } from "@/components/Header";
import { ArrowLeft, Circle, CheckCircle, Loader2 } from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { HandLandmarks } from "@/lib/useMediaPipeHands";
import type { Profile, InsertGesture } from "@shared/schema";

const EMOJI_OPTIONS = ["👋", "👍", "👎", "✋", "👏", "🙏", "💚", "❤️", "😊", "😢", "😴", "🍎", "🎮", "📚", "🏠", "💡"];

export default function GestureTrainingPage() {
  const [, params] = useRoute("/training/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const profileId = params?.id;

  const [step, setStep] = useState<"record" | "configure">("record");
  const [isRecording, setIsRecording] = useState(false);
  const [recordedData, setRecordedData] = useState<any>(null);
  const [gestureName, setGestureName] = useState("");
  const [gestureLabel, setGestureLabel] = useState("");
  const [selectedEmoji, setSelectedEmoji] = useState("👋");
  const [confidenceThreshold, setConfidenceThreshold] = useState([80]);
  const recordedLandmarksRef = useRef<HandLandmarks[]>([]);

  const { data: profile } = useQuery<Profile>({
    queryKey: ["/api/profiles", profileId],
    enabled: !!profileId,
  });

  const createGestureMutation = useMutation({
    mutationFn: async (data: InsertGesture) => {
      return await apiRequest("POST", "/api/gestures", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/gestures"] });
      toast({
        title: "Success!",
        description: "Your custom gesture has been created.",
      });
      setLocation(`/communicate/${profileId}`);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create gesture. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleGestureDetected = (landmarks: HandLandmarks) => {
    if (isRecording) {
      recordedLandmarksRef.current.push(landmarks);
    }
  };

  const handleStartRecording = () => {
    recordedLandmarksRef.current = [];
    setIsRecording(true);

    // Record for 3 seconds
    setTimeout(() => {
      setIsRecording(false);

      if (recordedLandmarksRef.current.length > 0) {
        // Use the middle sample (most stable)
        const middleIndex = Math.floor(recordedLandmarksRef.current.length / 2);
        const selectedLandmarks = recordedLandmarksRef.current[middleIndex];
        
        setRecordedData({
          landmarks: selectedLandmarks.landmarks,
          sampleCount: recordedLandmarksRef.current.length,
        });

        toast({
          title: "Gesture captured!",
          description: `Recorded ${recordedLandmarksRef.current.length} samples.`,
        });
        
        setStep("configure");
      } else {
        toast({
          title: "No hand detected",
          description: "Please make sure your hand is visible in the camera.",
          variant: "destructive",
        });
      }
    }, 3000);
  };

  const handleSaveGesture = () => {
    if (!gestureName || !gestureLabel || !profileId) {
      toast({
        title: "Missing information",
        description: "Please fill in all fields.",
        variant: "destructive",
      });
      return;
    }

    createGestureMutation.mutate({
      profileId,
      name: gestureName,
      label: gestureLabel,
      emoji: selectedEmoji,
      trainingData: recordedData,
      confidenceThreshold: confidenceThreshold[0] / 100,
    });
  };

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header currentProfile={profile} onProfileClick={() => setLocation("/")} />

      <div className="container mx-auto px-4 py-6 md:py-8 max-w-5xl">
        <Button
          variant="ghost"
          onClick={() => setLocation(`/communicate/${profileId}`)}
          className="mb-6"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Communication
        </Button>

        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-5xl font-bold mb-4">Create Custom Gesture</h1>
          <p className="text-lg md:text-xl text-muted-foreground">
            Record a gesture and map it to a word or phrase
          </p>
        </div>

        {step === "record" ? (
          <div className="space-y-6">
            <Card className="p-6 md:p-8">
              <h2 className="text-2xl font-semibold mb-4">Step 1: Record Your Gesture</h2>
              <p className="text-muted-foreground mb-6">
                Position yourself in front of the camera and perform the gesture you want to record.
                Hold the gesture steady for a few seconds.
              </p>

              <WebcamGestureDetector 
                isRecording={isRecording} 
                sensitivity={profile.sensitivity}
                onGestureDetected={handleGestureDetected}
              />

              <div className="mt-6 text-center">
                {!recordedData ? (
                  <Button
                    size="lg"
                    onClick={handleStartRecording}
                    disabled={isRecording}
                    className="min-h-16 px-12 text-xl gap-3"
                    data-testid="button-start-recording"
                  >
                    {isRecording ? (
                      <>
                        <Circle className="w-6 h-6 animate-pulse fill-red-500 text-red-500" />
                        Recording...
                      </>
                    ) : (
                      <>
                        <Circle className="w-6 h-6" />
                        Start Recording
                      </>
                    )}
                  </Button>
                ) : (
                  <Button
                    size="lg"
                    onClick={() => setStep("configure")}
                    className="min-h-16 px-12 text-xl gap-3"
                    data-testid="button-next"
                  >
                    <CheckCircle className="w-6 h-6" />
                    Next Step
                  </Button>
                )}
              </div>
            </Card>
          </div>
        ) : (
          <div className="space-y-6">
            <Card className="p-6 md:p-8">
              <h2 className="text-2xl font-semibold mb-6">Step 2: Configure Gesture</h2>

              <div className="space-y-6">
                <div>
                  <Label htmlFor="gesture-name" className="text-lg font-semibold">
                    Gesture Name
                  </Label>
                  <p className="text-sm text-muted-foreground mb-2">
                    Give your gesture a descriptive name (e.g., "Wave Hello")
                  </p>
                  <Input
                    id="gesture-name"
                    value={gestureName}
                    onChange={(e) => setGestureName(e.target.value)}
                    placeholder="Wave Hello"
                    className="text-lg min-h-12"
                    data-testid="input-gesture-name"
                  />
                </div>

                <div>
                  <Label htmlFor="gesture-label" className="text-lg font-semibold">
                    What should it say?
                  </Label>
                  <p className="text-sm text-muted-foreground mb-2">
                    The word or phrase this gesture will speak
                  </p>
                  <Input
                    id="gesture-label"
                    value={gestureLabel}
                    onChange={(e) => setGestureLabel(e.target.value)}
                    placeholder="Hello"
                    className="text-lg min-h-12"
                    data-testid="input-gesture-label"
                  />
                </div>

                <div>
                  <Label className="text-lg font-semibold mb-3 block">Select Emoji</Label>
                  <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
                    {EMOJI_OPTIONS.map((emoji) => (
                      <Button
                        key={emoji}
                        variant={selectedEmoji === emoji ? "default" : "outline"}
                        className="text-4xl h-16 w-full"
                        onClick={() => setSelectedEmoji(emoji)}
                        data-testid={`button-emoji-${emoji}`}
                      >
                        {emoji}
                      </Button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-lg font-semibold mb-3 block">
                    Confidence Threshold: {confidenceThreshold[0]}%
                  </Label>
                  <p className="text-sm text-muted-foreground mb-3">
                    How precise the gesture must be to trigger (higher = more precise)
                  </p>
                  <Slider
                    value={confidenceThreshold}
                    onValueChange={setConfidenceThreshold}
                    min={50}
                    max={95}
                    step={5}
                    className="w-full"
                    data-testid="slider-confidence"
                  />
                </div>
              </div>

              <div className="flex gap-4 mt-8">
                <Button
                  variant="outline"
                  onClick={() => setStep("record")}
                  className="flex-1 min-h-14 text-lg"
                  data-testid="button-back-to-record"
                >
                  Back
                </Button>
                <Button
                  onClick={handleSaveGesture}
                  disabled={createGestureMutation.isPending}
                  className="flex-1 min-h-14 text-lg"
                  data-testid="button-save-gesture"
                >
                  {createGestureMutation.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Gesture"
                  )}
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
