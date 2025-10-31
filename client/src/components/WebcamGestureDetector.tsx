import { useEffect, useRef, useState } from "react";
import Webcam from "react-webcam";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Camera, CameraOff } from "lucide-react";
import { useMediaPipeHands, type HandLandmarks } from "@/lib/useMediaPipeHands";

interface WebcamGestureDetectorProps {
  onGestureDetected?: (landmarks: HandLandmarks) => void;
  isRecording?: boolean;
  sensitivity?: number;
  confidence?: number;
  children?: React.ReactNode;
}

export function WebcamGestureDetector({ 
  onGestureDetected, 
  isRecording = false,
  sensitivity = 0.7,
  confidence = 0,
  children 
}: WebcamGestureDetectorProps) {
  const webcamRef = useRef<Webcam>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  useEffect(() => {
    // Request camera permission
    navigator.mediaDevices.getUserMedia({ video: true })
      .then(() => setHasPermission(true))
      .catch(() => setHasPermission(false));
  }, []);

  // Initialize MediaPipe hand detection
  const { isLoading, error, isDetecting } = useMediaPipeHands(
    videoRef,
    canvasRef,
    {
      onHandsDetected: onGestureDetected,
      sensitivity,
    }
  );

  // Sync webcam video to the video element for MediaPipe
  useEffect(() => {
    const interval = setInterval(() => {
      if (webcamRef.current?.video && videoRef.current) {
        const webcamVideo = webcamRef.current.video;
        const canvas = canvasRef.current;

        if (canvas && webcamVideo.readyState === 4) {
          canvas.width = webcamVideo.videoWidth;
          canvas.height = webcamVideo.videoHeight;

          if (videoRef.current.srcObject !== webcamVideo.srcObject) {
            videoRef.current.srcObject = webcamVideo.srcObject;
          }
        }
      }
    }, 100);

    return () => clearInterval(interval);
  }, []);

  if (hasPermission === null) {
    return (
      <Card className="aspect-video flex items-center justify-center p-8">
        <div className="text-center">
          <Camera className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <p className="text-lg text-muted-foreground">Requesting camera access...</p>
        </div>
      </Card>
    );
  }

  if (hasPermission === false) {
    return (
      <Card className="aspect-video flex items-center justify-center p-8 border-destructive">
        <div className="text-center">
          <CameraOff className="w-16 h-16 mx-auto text-destructive mb-4" />
          <h3 className="text-xl font-semibold text-destructive mb-2">Camera Access Denied</h3>
          <p className="text-muted-foreground">Please allow camera access to use gesture recognition.</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden rounded-2xl border-8 border-primary/20 relative" data-testid="webcam-container">
        <div className="relative">
          <Webcam
            ref={webcamRef}
            audio={false}
            screenshotFormat="image/jpeg"
            className="w-full aspect-video object-cover"
            videoConstraints={{
              facingMode: "user",
              width: 1280,
              height: 720,
            }}
          />
          
          {/* Hidden video element for MediaPipe */}
          <video
            ref={videoRef}
            className="hidden"
            playsInline
            autoPlay
          />

          {/* Hand skeleton overlay */}
          <canvas 
            ref={canvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none"
          />
        </div>
        
        {/* Status indicator */}
        <div className="absolute top-4 right-4">
          <Badge 
            variant={isDetecting ? "default" : "secondary"}
            className="text-base py-2 px-4"
            data-testid="badge-detection-status"
          >
            {isRecording ? (
              <>
                <span className="animate-pulse inline-block w-2 h-2 bg-red-500 rounded-full mr-2" />
                Recording...
              </>
            ) : isLoading ? (
              "Loading..."
            ) : error ? (
              "Error"
            ) : isDetecting ? (
              "Detecting"
            ) : (
              "Ready"
            )}
          </Badge>
        </div>
      </Card>

      {/* Confidence meter */}
      {confidence > 0 && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="font-medium">Gesture Confidence</span>
            <span className="text-muted-foreground">{Math.round(confidence * 100)}%</span>
          </div>
          <Progress value={confidence * 100} className="h-4" />
        </div>
      )}

      {children}
    </div>
  );
}
