import { Environment } from "@react-three/drei";

export default function SceneEnvironment() {
  return (
    <>
      <Environment preset="park" />
      <fog attach="fog" args={["#b7a5a5", 12, 30]} />
    </>
  );
}