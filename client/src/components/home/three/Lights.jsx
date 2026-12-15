export default function Lights() {
  return (
    <>
      {/* Ambient */}
      <ambientLight intensity={1.2} />

      {/* Main Sun */}
      <directionalLight
        castShadow
        intensity={3}
        position={[10, 12, 8]}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />

      {/* Fill */}
      <directionalLight
        intensity={1}
        position={[-8, 5, -5]}
      />

      {/* Rim */}
      <pointLight
        intensity={1}
        position={[0, 6, -10]}
      />
      
      <spotLight
        position={[0, 10, 5]}
        angle={0.3}
        penumbra={1}
        intensity={2}
      />
    </>
  );
}