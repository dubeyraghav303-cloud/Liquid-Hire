"use client";

import { useEffect, useState } from "react";

type ProctorState = {
  isCheating: boolean;
  warningMessage: string;
};

type UseProctoringArgs = {
  videoElement: HTMLVideoElement | null;
};

type Detection = {
  categories?: Array<{ categoryName?: string }>;
  categoryName?: string;
};

type ObjectDetectorInstance = {
  detectForVideo: (video: HTMLVideoElement, timestamp: number) => { detections?: Detection[] };
  close?: () => void;
};

export function useProctoring({ videoElement }: UseProctoringArgs): ProctorState {
  const [state, setState] = useState<ProctorState>({
    isCheating: false,
    warningMessage: "",
  });

  useEffect(() => {
    if (!videoElement) return;

    let cancelled = false;
    let detector: ObjectDetectorInstance | null = null;
    let intervalId: number | null = null;

    const setup = async () => {
      try {
        const visionModule = await import("@mediapipe/tasks-vision");
        const { FilesetResolver, ObjectDetector } = visionModule;

        const filesetResolver = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
        );

        detector = (await ObjectDetector.createFromOptions(filesetResolver, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite2/float16/1/efficientdet_lite2.tflite",
          },
          scoreThreshold: 0.5,
          runningMode: "VIDEO",
        })) as ObjectDetectorInstance;

        if (cancelled) {
          detector?.close?.();
          return;
        }

        intervalId = window.setInterval(() => {
          if (
            !detector ||
            !videoElement ||
            videoElement.readyState < 2 ||
            videoElement.videoWidth === 0 ||
            videoElement.videoHeight === 0
          ) {
            return;
          }

          let categories: Detection[] = [];
          try {
            const result = detector.detectForVideo(videoElement, performance.now());
            categories = result?.detections ?? [];
          } catch {
            return;
          }

          let peopleCount = 0;
          let hasPhone = false;
          let hasBook = false;

          for (const det of categories) {
            const label =
              det.categories?.[0]?.categoryName?.toLowerCase() ??
              det.categoryName?.toLowerCase() ??
              "";

            if (label.includes("person")) peopleCount += 1;
            if (label.includes("cell phone") || label.includes("phone")) hasPhone = true;
            if (label.includes("book")) hasBook = true;
          }

          let warningMessage = "";
          if (peopleCount > 1) {
            warningMessage = "Multiple people detected";
          } else if (hasPhone) {
            warningMessage = "Prohibited object: Phone";
          } else if (hasBook) {
            warningMessage = "Prohibited object: Book";
          }

          setState((prev) => {
            const isCheating = Boolean(warningMessage);
            if (prev.isCheating === isCheating && prev.warningMessage === warningMessage) {
              return prev;
            }
            return { isCheating, warningMessage };
          });
        }, 700);
      } catch (err) {
        console.error("Proctoring initialization failed", err);
      }
    };

    void setup();

    return () => {
      cancelled = true;
      if (intervalId !== null) {
        window.clearInterval(intervalId);
      }
      detector?.close?.();
    };
  }, [videoElement]);

  return state;
}
