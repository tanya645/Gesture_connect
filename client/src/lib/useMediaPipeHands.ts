import { useEffect, useRef, useState } from "react";
import { FilesetResolver, HandLandmarker, DrawingUtils } from "@mediapipe/tasks-vision";

export interface HandLandmarks {
  landmarks: number[][];
  timestamp: number;
}

interface UseMediaPipeHandsOptions {
  onHandsDetected?: (landmarks: HandLandmarks) => void;
  sensitivity?: number;
}

export function useMediaPipeHands(
  videoRef: React.RefObject<HTMLVideoElement>,
  canvasRef: React.RefObject<HTMLCanvasElement>,
  options: UseMediaPipeHandsOptions = {}
) {
  const { onHandsDetected, sensitivity = 0.7 } = options;
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    let isMounted = true;

    async function initializeHandLandmarker() {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );

        const handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate: "GPU",
          },
          runningMode: "VIDEO",
          numHands: 2,
          minHandDetectionConfidence: sensitivity,
          minHandPresenceConfidence: sensitivity,
          minTrackingConfidence: sensitivity,
        });

        if (isMounted) {
          handLandmarkerRef.current = handLandmarker;
          setIsLoading(false);
          setIsDetecting(true);
        }
      } catch (err) {
        console.error("Error initializing MediaPipe:", err);
        if (isMounted) {
          setError("Failed to initialize hand detection");
          setIsLoading(false);
        }
      }
    }

    initializeHandLandmarker();

    return () => {
      isMounted = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (handLandmarkerRef.current) {
        handLandmarkerRef.current.close();
      }
    };
  }, [sensitivity]);

  useEffect(() => {
    if (!handLandmarkerRef.current || !videoRef.current || !canvasRef.current || !isDetecting) {
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let lastVideoTime = -1;

    async function detectHands() {
      if (!handLandmarkerRef.current || !video || !canvas || !ctx || !isDetecting) {
        return;
      }

      const videoTime = video.currentTime;
      
      // Only process if we have a new frame
      if (videoTime !== lastVideoTime) {
        lastVideoTime = videoTime;

        try {
          const results = await handLandmarkerRef.current.detectForVideo(video, Date.now());

          // Clear canvas
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          if (results.landmarks && results.landmarks.length > 0) {
            // Draw hand landmarks
            const drawingUtils = new DrawingUtils(ctx);
            
            for (const landmarks of results.landmarks) {
              drawingUtils.drawConnectors(
                landmarks,
                HandLandmarker.HAND_CONNECTIONS,
                { color: "#00FF00", lineWidth: 2 }
              );
              drawingUtils.drawLandmarks(landmarks, {
                color: "#FF0000",
                lineWidth: 1,
                radius: 3,
              });
            }

            // Convert landmarks to array format and call callback
            if (onHandsDetected && results.landmarks[0]) {
              const landmarksArray = results.landmarks[0].map((landmark) => [
                landmark.x,
                landmark.y,
                landmark.z || 0,
              ]);

              onHandsDetected({
                landmarks: landmarksArray,
                timestamp: Date.now(),
              });
            }
          }
        } catch (err) {
          console.error("Error detecting hands:", err);
        }
      }

      animationFrameRef.current = requestAnimationFrame(detectHands);
    }

    // Start detection loop
    detectHands();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [videoRef, canvasRef, isDetecting, onHandsDetected]);

  return {
    isLoading,
    error,
    isDetecting,
    setIsDetecting,
  };
}
