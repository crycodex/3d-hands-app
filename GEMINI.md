# Project Overview: 3D Hands App

A React + Three.js application that uses MediaPipe Hands for real-time hand gesture control. The app tracks the distance between two hands (specifically the distance between wrists) and uses it to scale a 3D sphere in real-time.

## Tech Stack
- **Framework:** React 19 (TypeScript)
- **3D Engine:** Three.js via `@react-three/fiber` and `@react-three/drei`
- **Hand Tracking:** MediaPipe Hands (`@mediapipe/hands`, `@mediapipe/camera_utils`)
- **Build Tool:** Vite

## Architecture
- `src/hooks/useHandDistance.ts`: Core logic for webcam access and MediaPipe hand tracking. It returns the calculated distance and a video ref.
- `src/components/Scene3D.tsx`: Handles the 3D scene rendering, including the sphere, lights, and smooth scaling interpolation using `useFrame`.
- `src/App.tsx`: Main entry point that coordinates the hook and the 3D scene, providing an overlay UI.

## Building and Running
- **Install Dependencies:** `npm install`
- **Development Server:** `npm run dev`
- **Build for Production:** `npm run build`
- **Preview Build:** `npm run preview`
- **Linting:** `npm run lint`

## Development Conventions
- **Functional Components:** All React components are functional and use hooks.
- **Custom Hooks:** Business logic (especially device interaction like camera/MediaPipe) is encapsulated in custom hooks.
- **Strict Mode:** Enabled in `src/main.tsx`.
- **MediaPipe Imports:** 
  > **Note:** MediaPipe packages use a non-standard export format. Use namespace imports and a fallback resolution strategy as seen in `useHandDistance.ts`:
  ```typescript
  import * as mpHands from '@mediapipe/hands';
  const Hands = mpHands.Hands || (mpHands as any).default?.Hands || (window as any).Hands;
  ```
- **Vite Configuration:** MediaPipe packages must be included in `optimizeDeps.include` in `vite.config.ts` for proper pre-bundling.

## Key Files
- `src/hooks/useHandDistance.ts`: Hand tracking and distance calculation logic.
- `src/components/Scene3D.tsx`: 3D object rendering and animation.
- `vite.config.ts`: Project configuration including MediaPipe workarounds.
