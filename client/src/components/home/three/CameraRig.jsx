import { useFrame, useThree } from "@react-three/fiber";
import { MathUtils } from "three";

export default function CameraRig() {
  const { camera, mouse } = useThree();

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const scrollY = window.scrollY || 0;
    const height = window.innerHeight || 1;
    const progress = Math.min(scrollY / height, 1.2);

    // Floating idle animation
    const idleX = Math.sin(time * 0.2) * 0.25;
    const idleY = Math.cos(time * 0.15) * 0.15;

    // Mouse Parallax (limited to ~5 degrees equivalent)
    const mouseX = mouse.x * 0.45;
    const mouseY = mouse.y * 0.25;

    // Transition baseline coordinates as scroll progress increases
    const scrollX = progress * -5.0;      // 5 -> 0 (moves to front)
    const scrollYOffset = progress * 1.7;  // 2.8 -> 4.5 (tilts down from higher up)
    const scrollZ = progress * 3.0;       // 8 -> 11 (pulls back slightly)

    const targetX = 5 + scrollX + idleX + mouseX;
    const targetY = 2.8 + scrollYOffset + idleY + mouseY;
    const targetZ = 8 + scrollZ;

    camera.position.x = MathUtils.lerp(camera.position.x, targetX, 0.04);
    camera.position.y = MathUtils.lerp(camera.position.y, targetY, 0.04);
    camera.position.z = MathUtils.lerp(camera.position.z, targetZ, 0.04);

    // Smoothly shift target lookAt point downwards to follow the layout transition
    const lookAtY = MathUtils.lerp(0.8, 0.1, progress);
    camera.lookAt(0, lookAtY, 0);
  });

  return null;
}