import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

// Mediapipe packages use a non-standard export format. Use namespace imports and fallback resolution strategy.
import * as mpHands from '@mediapipe/hands';
import * as mpCamera from '@mediapipe/camera_utils';
import * as mpDrawing from '@mediapipe/drawing_utils';

const Hands = mpHands.Hands || (mpHands as any).default?.Hands || (window as any).Hands;
const Camera = mpCamera.Camera || (mpCamera as any).default?.Camera || (window as any).Camera;
const drawConnectors = mpDrawing.drawConnectors || (mpDrawing as any).default?.drawConnectors || (window as any).drawConnectors;
const drawLandmarks = mpDrawing.drawLandmarks || (mpDrawing as any).default?.drawLandmarks || (window as any).drawLandmarks;
const HAND_CONNECTIONS = mpHands.HAND_CONNECTIONS || (mpHands as any).default?.HAND_CONNECTIONS || (window as any).HAND_CONNECTIONS || [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15],
  [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]
];

export const useHandDistance = (canvasRef?: RefObject<HTMLCanvasElement | null>) => {
  const [distance, setDistance] = useState(1);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  useEffect(() => {
    const videoElement = videoRef.current;
    if (!videoElement || !Hands || !Camera) return;

    const hands = new Hands({
      locateFile: (file: string) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
      },
    });

    hands.setOptions({
      maxNumHands: 2,
      modelComplexity: 1,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    hands.onResults((results: any) => {
      if (canvasRef && canvasRef.current && videoElement) {
        const canvasCtx = canvasRef.current.getContext('2d');
        if (canvasCtx) {
          canvasRef.current.width = videoElement.videoWidth;
          canvasRef.current.height = videoElement.videoHeight;
          canvasCtx.save();
          canvasCtx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
          
          if (results.multiHandLandmarks) {
            for (const landmarks of results.multiHandLandmarks) {
              if (drawConnectors) {
                drawConnectors(canvasCtx, landmarks, HAND_CONNECTIONS,
                              {color: '#00FF00', lineWidth: 5});
              }
              if (drawLandmarks) {
                drawLandmarks(canvasCtx, landmarks, {color: '#FF0000', lineWidth: 2});
              }
            }
          }
          canvasCtx.restore();
        }
      }

      if (results.multiHandLandmarks && results.multiHandLandmarks.length === 2) {
        const hand1 = results.multiHandLandmarks[0][0]; // Wrist of hand 1
        const hand2 = results.multiHandLandmarks[1][0]; // Wrist of hand 2

        // Calculate Euclidean distance between wrists
        const dist = Math.sqrt(
          Math.pow(hand1.x - hand2.x, 2) +
          Math.pow(hand1.y - hand2.y, 2) +
          Math.pow(hand1.z - hand2.z, 2)
        );

        // Normalize distance: map [0.1, 0.7] to [0.5, 3] approx
        const normalizedDist = Math.max(0.5, Math.min(5, dist * 6));
        setDistance(normalizedDist);
      }
    });

    let camera: any = null;

    const initCamera = async () => {
      try {
        // Pedir permisos explícitamente para asegurar que el navegador muestre el prompt
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          // Liberamos este stream inicial, el utility Camera de MediaPipe creará el suyo
          stream.getTracks().forEach(track => track.stop());
        } else {
          console.error("navigator.mediaDevices.getUserMedia no está soportado en este navegador.");
          alert("Tu navegador no soporta el acceso a la cámara.");
          return;
        }

        camera = new Camera(videoElement, {
          onFrame: async () => {
            await hands.send({ image: videoElement });
          },
          width: 640,
          height: 480,
        });
        await camera.start();
      } catch (error) {
        console.error("Error al acceder a la cámara:", error);
        alert("Por favor, permite el acceso a la cámara en los permisos de tu navegador para poder usar la aplicación.");
      }
    };

    initCamera();

    return () => {
      if (camera) {
        camera.stop();
      }
      hands.close();
    };
  }, []);

  return { distance, videoRef };
};
