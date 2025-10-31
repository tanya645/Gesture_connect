// Simple gesture recognition using hand landmark comparison
import type { HandLandmarks } from "./useMediaPipeHands";
import type { Gesture } from "@shared/schema";

// Calculate Euclidean distance between two points
function distance(p1: number[], p2: number[]): number {
  return Math.sqrt(
    Math.pow(p1[0] - p2[0], 2) +
    Math.pow(p1[1] - p2[1], 2) +
    Math.pow(p1[2] - p2[2], 2)
  );
}

// Calculate similarity between two sets of hand landmarks
// Returns a value between 0 (completely different) and 1 (identical)
export function calculateGestureSimilarity(
  landmarks1: number[][],
  landmarks2: number[][]
): number {
  if (landmarks1.length !== landmarks2.length) {
    return 0;
  }

  // Normalize landmarks relative to wrist (landmark 0)
  const normalize = (landmarks: number[][]) => {
    const wrist = landmarks[0];
    return landmarks.map((point) => [
      point[0] - wrist[0],
      point[1] - wrist[1],
      point[2] - wrist[2],
    ]);
  };

  const norm1 = normalize(landmarks1);
  const norm2 = normalize(landmarks2);

  // Calculate average distance between corresponding landmarks
  let totalDistance = 0;
  for (let i = 0; i < norm1.length; i++) {
    totalDistance += distance(norm1[i], norm2[i]);
  }

  const avgDistance = totalDistance / norm1.length;

  // Convert distance to similarity score (0-1)
  // Using exponential decay: smaller distance = higher similarity
  const similarity = Math.exp(-avgDistance * 20);

  return similarity;
}

// Match current hand landmarks against saved gestures
export function matchGesture(
  currentLandmarks: HandLandmarks,
  savedGestures: Gesture[]
): { gesture: Gesture; confidence: number } | null {
  let bestMatch: { gesture: Gesture; confidence: number } | null = null;

  for (const gesture of savedGestures) {
    // Get stored landmarks from training data
    const storedLandmarks = gesture.trainingData?.landmarks;
    if (!storedLandmarks || !Array.isArray(storedLandmarks)) {
      continue;
    }

    // Calculate similarity
    const similarity = calculateGestureSimilarity(
      currentLandmarks.landmarks,
      storedLandmarks
    );

    // Check if this is the best match and meets the confidence threshold
    if (
      similarity >= gesture.confidenceThreshold &&
      (!bestMatch || similarity > bestMatch.confidence)
    ) {
      bestMatch = {
        gesture,
        confidence: similarity,
      };
    }
  }

  return bestMatch;
}
