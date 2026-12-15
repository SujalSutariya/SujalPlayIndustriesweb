import { Plane } from "@react-three/drei";

function Tree({ position, scale = 1 }) {
  return (
    <group position={position} scale={[scale, scale * 1.2, scale]}>
      {/* Trunk */}
      <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.08, 0.14, 1.2, 5]} />
        <meshStandardMaterial color="#6B4423" roughness={0.95} />
      </mesh>
      {/* Leaves Lower Layer */}
      <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
        <coneGeometry args={[0.55, 1.1, 5]} />
        <meshStandardMaterial color="#4A7545" roughness={0.8} flatShading />
      </mesh>
      {/* Leaves Upper Layer */}
      <mesh position={[0, 2.0, 0]} castShadow receiveShadow>
        <coneGeometry args={[0.4, 0.8, 5]} />
        <meshStandardMaterial color="#0c4304" roughness={0.8} flatShading />
      </mesh>
    </group>
  );
}

export default function Ground() {
  return (
    <>
      {/* Grass */}
      <Plane
        args={[50, 50]}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -1.5, 0]}
        receiveShadow
      >
        <meshStandardMaterial
          color="#1c750a"
          roughness={10}
        />
      </Plane>

      {/* Rubber Flooring */}
      <Plane
        args={[10, 8]}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -1.49, 0]}
        receiveShadow
      >
        <meshStandardMaterial
          color="#4e030b"
          roughness={0}
        />
      </Plane>

      {/* Stylized background trees framing the scene */}
      <Tree position={[-7, -1.5, -5]} scale={1.2} />
      <Tree position={[-7, -1.5, 2]} scale={1.1} />
      <Tree position={[-6, -1.5, 6.5]} scale={0.9} />
      <Tree position={[7, -1.5, -6]} scale={1.4} />
      <Tree position={[8.5, -1.5, -1.5]} scale={1.2} />
      <Tree position={[6.5, -1.5, 5]} scale={0.85} />
    </>
  );
}