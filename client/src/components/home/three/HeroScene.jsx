import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";

import Playground from "./Playground";
import Lights from "./Lights";
import CameraRig from "./CameraRig";


export default function HeroScene({ className = "" }) {
  return (
    <div className={`absolute inset-0 ${className}`}>

      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{
          position: [5, 3, 8],
          fov: 26,
        }}
      >
        
        <Suspense fallback={null}>
          

          <Lights />
          <Playground />
          <CameraRig />
          <ContactShadows
            position={[0, -1.5, 0]}
            opacity={0.4}
            scale={20}
            blur={2.8}
            far={8}
          />
        </Suspense>
      </Canvas>

    </div>
  );
}