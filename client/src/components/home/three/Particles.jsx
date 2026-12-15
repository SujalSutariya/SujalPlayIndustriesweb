import { Float } from "@react-three/drei";

export default function Particles() {

    return (

        <>
            {Array.from({ length: 25 }).map((_, i) => (

                <Float
                    key={i}
                    speed={1}
                    rotationIntensity={1}
                    floatIntensity={2}
                >

                    <mesh
                        position={[
                            (Math.random() - 0.5) * 20,
                            Math.random() * 8,
                            (Math.random() - 0.5) * 20,
                        ]}
                    >

                        <sphereGeometry args={[0.03, 8, 8]} />

                        <meshStandardMaterial
                            color="#ffffff"
                            emissive="#ffffff"
                            emissiveIntensity={2}
                        />

                    </mesh>

                </Float>

            ))}
        </>

    );

}