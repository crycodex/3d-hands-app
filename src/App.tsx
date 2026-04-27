import { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { useHandDistance } from './hooks/useHandDistance';
import { Scene3D } from './components/Scene3D';
import './App.css';

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { distance, videoRef } = useHandDistance(canvasRef);

  return (
    <div className="app-container">
      {/* Hidden/Overlay Video for Tracking */}
      <div className="camera-container">
        <video
          ref={videoRef}
          className="camera-feed"
          autoPlay
          playsInline
          muted
        />
        <canvas
          ref={canvasRef}
          className="camera-canvas"
        />
      </div>

      <div className="canvas-wrapper">
        <Canvas camera={{ position: [0, 0, 5], fov: 75 }}>
          <color attach="background" args={['#050505']} />
          <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
          <Scene3D distance={distance} />
          <OrbitControls makeDefault />
        </Canvas>
      </div>

      <div className="ui-overlay">
        <h1>Sphere Gesture Control</h1>
        <p>Distancia entre manos: {distance.toFixed(2)}</p>
        <p className="hint">Mueve tus manos frente a la cámara para escalar la esfera</p>
      </div>
    </div>
  );
}

export default App;
