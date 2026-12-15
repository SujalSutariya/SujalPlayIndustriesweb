import { useState } from "react";
import { Html, useGLTF } from "@react-three/drei";

function Hotspot({ position, title, details }) {
  const [hovered, setHovered] = useState(false);

  return (
    <Html position={position} center distanceFactor={10}>
      <div
        className="relative flex items-center justify-center cursor-pointer group"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{ transform: "translate3d(0,0,0)" }}
      >
        {/* Glowing Pulsing Ring */}
        <div className="absolute w-8 h-8 rounded-full bg-red-600/35 animate-ping pointer-events-none" />
        
        {/* Core Dot */}
        <div className="w-4 h-4 rounded-full bg-red-700 border-2 border-white shadow-xl relative z-10 transition-all duration-300 group-hover:scale-100 group-hover:bg-red-800" />

        {/* Tooltip Card (Premium Glassmorphic style) */}
        <div
          className={`absolute left-6 top-1/2 -translate-y-1/2 w-40 p-2 rounded-xl border border-white/20 bg-white/90 backdrop-blur-md shadow-2xl transition-all duration-300 origin-left ${
            hovered
              ? "opacity-100 translate-x-0 pointer-events-auto scale-100"
              : "opacity-0 -translate-x-2 pointer-events-none scale-95"
          }`}
        >
          <h4 className="font-bold text-gray- text-sm tracking-wide">{title}</h4>
          <div className="h-[1px] w-5 bg-red-700 my-1.5" />
          <ul className="space-y-1">
            {details.map((detail, index) => (
              <li
                key={index}
                className="text-xs text-gray-600 flex items-center gap-1.5"
              >
                <span className="w-1 h-1 rounded-full bg-red-700" />
                {detail}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Html>
  );
}

export default function Playground() {
  const { scene } = useGLTF("/model/multiplay.glb");

  // Traverse model to enable shadows on all children meshes
  scene.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  return (
    <primitive
      object={scene}
      scale={2}
      position={[0,-1.2,0]}
      rotation={[0, Math.PI / 7, 0]}
    >
      <Hotspot
        position={[-0, 0, 0.4]}
        title="Weatherproof Roof"
        details={["Weather Resistant", "Fade Resistant", "Anti-UV Shield"]}
      />
      <Hotspot
        position={[-0, 0, 0.4]}
        title="Double Wave Slide"
        details={["UV Stabilized LLDPE", "Child Safe Edges", "Seamless Slide Glide"]}
      />
      <Hotspot
        position={[-0.7, -0.1, -0.1]}
        title="Adventure Tunnel"
        details={["Anti-Slip Ribbing", "Heavy Duty Structure", "High Safety Rating"]}
      />
    </primitive>
  );
}

useGLTF.preload("/model/multiplay.glb");