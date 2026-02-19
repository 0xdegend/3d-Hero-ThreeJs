"use client";
import React, { useRef, useState, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF, OrbitControls, Environment } from "@react-three/drei";
import { useSpring, animated, config } from "@react-spring/three";
import * as THREE from "three";

interface FunModelProps {
  scrollY: number;
}

// Confetti particle component for click animation
const ConfettiParticle: React.FC<{
  position: [number, number, number];
  color: string;
  delay: number;
}> = ({ position, color, delay }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [isActive, setIsActive] = useState(true);

  useFrame((state, delta) => {
    if (!meshRef.current || !isActive) return;

    // Particle falls and fades
    meshRef.current.position.y -= delta * 2;
    meshRef.current.rotation.x += delta * 5;
    meshRef.current.rotation.y += delta * 3;

    if (meshRef.current.material instanceof THREE.MeshBasicMaterial) {
      meshRef.current.material.opacity -= delta * 0.5;
      if (meshRef.current.material.opacity <= 0) {
        setIsActive(false);
      }
    }
  });

  useEffect(() => {
    const timer = setTimeout(() => setIsActive(true), delay * 100);
    return () => clearTimeout(timer);
  }, [delay]);

  if (!isActive) return null;

  return (
    <mesh ref={meshRef} position={position}>
      <boxGeometry args={[0.1, 0.1, 0.1]} />
      <meshBasicMaterial color={color} transparent opacity={1} />
    </mesh>
  );
};

// Ground plane for architectural context
const GroundPlane: React.FC = () => {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]} receiveShadow>
      <planeGeometry args={[50, 50]} />
      <meshStandardMaterial color="#1e293b" roughness={0.9} metalness={0.1} />
    </mesh>
  );
};

// Grid helper for architectural context
const ArchitecturalGrid: React.FC = () => {
  return (
    <gridHelper
      args={[50, 50, "#334155", "#1e293b"]}
      position={[0, -1.99, 0]}
    />
  );
};

// Placeholder mesh when model fails to load
const PlaceholderMesh: React.FC<{ hovered: boolean; onClick: () => void }> = ({
  hovered,
  onClick,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    // Minimal rotation for architectural model
    meshRef.current.rotation.y += 0.002;
  });

  return (
    <mesh ref={meshRef} onClick={onClick} position={[0, 0, 0]}>
      {/* Simple building placeholder */}
      <group>
        {/* Main tower */}
        <mesh position={[0, 1, 0]} castShadow>
          <boxGeometry args={[1.5, 4, 1.5]} />
          <meshStandardMaterial
            color={hovered ? "#3b82f6" : "#6b7280"}
            emissive={hovered ? "#3b82f6" : "#000000"}
            emissiveIntensity={hovered ? 0.2 : 0}
            roughness={0.3}
            metalness={0.7}
          />
        </mesh>
        {/* Side wing */}
        <mesh position={[2, 0.5, 0]} castShadow>
          <boxGeometry args={[1, 2, 1]} />
          <meshStandardMaterial
            color="#8b8b8b"
            roughness={0.4}
            metalness={0.6}
          />
        </mesh>
        {/* Base */}
        <mesh position={[0, -1.5, 0]} castShadow>
          <boxGeometry args={[3, 0.5, 3]} />
          <meshStandardMaterial
            color="#4b5563"
            roughness={0.6}
            metalness={0.3}
          />
        </mesh>
      </group>
    </mesh>
  );
};

const FunModel: React.FC<FunModelProps> = ({ scrollY }) => {
  const groupRef = useRef<THREE.Group>(null);
  const modelRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false);
  const [confetti, setConfetti] = useState<
    Array<{ id: number; position: [number, number, number]; color: string }>
  >([]);
  const [isDragging, setIsDragging] = useState(false);
  const { camera, gl } = useThree();
  const controlsRef = useRef(null);

  // Camera animation state
  const [cameraAnimationComplete, setCameraAnimationComplete] = useState(false);
  const animationStartTime = useRef<number>(0);

  // Load GLTF model
  const gltf = useGLTF("/models/fun-model.glb") as { scene: THREE.Group };

  // Click animation - bounce + confetti
  const handleClick = React.useCallback(() => {
    setClicked(true);
    // Generate confetti particles
    const colors = ["#3b82f6", "#8b5cf6", "#06b6d4", "#10b981", "#f59e0b"];
    const newConfetti = Array.from({ length: 15 }, (_, i) => ({
      id: Date.now() + i,
      position: [
        (Math.random() - 0.5) * 3,
        Math.random() * 3 + 1,
        (Math.random() - 0.5) * 3,
      ] as [number, number, number],
      color: colors[Math.floor(Math.random() * colors.length)],
    }));
    setConfetti(newConfetti);
    // Clear confetti after animation
    setTimeout(() => {
      setConfetti([]);
      setClicked(false);
    }, 2000);
  }, []);

  // Mouse tracking for tilt effect
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) {
        setMousePosition({
          x: (e.clientX / window.innerWidth) * 2 - 1,
          y: -(e.clientY / window.innerHeight) * 2 + 1,
        });
      }
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [isDragging]);

  // Keyboard interaction
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === "Enter" || e.code === "Space") {
        e.preventDefault();
        handleClick();
      }
    };
    gl.domElement.addEventListener("keydown", handleKeyPress);
    return () => gl.domElement.removeEventListener("keydown", handleKeyPress);
  }, [gl, handleClick]);

  // Spring animation for bounce effect on click
  const { scale, positionY } = useSpring({
    scale: clicked ? 1.1 : 1,
    positionY: clicked ? 0.3 : 0,
    config: clicked ? config.wobbly : config.gentle,
  });

  // Camera entrance animation + 360 rotation
  useFrame((state) => {
    if (!cameraAnimationComplete) {
      // Initialize animation start time
      if (animationStartTime.current === 0) {
        animationStartTime.current = state.clock.elapsedTime;
      }

      const elapsed = state.clock.elapsedTime - animationStartTime.current;
      const duration = 8; // Total animation duration in seconds

      if (elapsed < duration) {
        // Phase 1 (0-2s): Zoom out from close position
        if (elapsed < 2) {
          const progress = elapsed / 2;
          const easeProgress = 1 - Math.pow(1 - progress, 3); // ease-out cubic

          // Start close, zoom out to final position
          const startZ = 5;
          const endZ = 15;
          const startY = 3;
          const endY = 2;

          camera.position.z = THREE.MathUtils.lerp(startZ, endZ, easeProgress);
          camera.position.y = THREE.MathUtils.lerp(startY, endY, easeProgress);
          camera.lookAt(0, 0, 0);
        }
        // Phase 2 (2-8s): 360-degree rotation around the building
        else {
          const rotationProgress = (elapsed - 2) / 6; // 6 seconds for full rotation
          const angle = rotationProgress * Math.PI * 2; // Full 360 degrees

          const radius = 15;
          camera.position.x = Math.sin(angle) * radius;
          camera.position.z = Math.cos(angle) * radius;
          camera.position.y = 8;
          camera.lookAt(0, 0, 0);
        }
      } else {
        // Animation complete, allow user control
        setCameraAnimationComplete(true);
      }
    }

    // After animation, handle idle movement and user interactions
    if (cameraAnimationComplete && groupRef.current) {
      // Subtle float for architectural model
      const t = state.clock.elapsedTime;
      groupRef.current.position.y = Math.sin(t * 0.3) * 0.05 + scrollY * 0.001;

      // Subtle hover tilt (only when user is not dragging)
      if (!isDragging && hovered) {
        groupRef.current.rotation.y = THREE.MathUtils.lerp(
          groupRef.current.rotation.y,
          mousePosition.x * 0.15,
          0.05,
        );
        groupRef.current.rotation.x = THREE.MathUtils.lerp(
          groupRef.current.rotation.x,
          mousePosition.y * 0.1,
          0.05,
        );
      } else if (!isDragging) {
        // Very gentle idle rotation
        groupRef.current.rotation.y += 0.002;
      }
    }
  });

  // Set emissive color on hover
  useEffect(() => {
    if (hovered && gltf && gltf.scene) {
      gltf.scene.traverse((child: THREE.Object3D) => {
        if ((child as THREE.Mesh).isMesh && (child as THREE.Mesh).material) {
          const material = (child as THREE.Mesh)
            .material as THREE.MeshStandardMaterial;
          if (material.emissive) {
            material.emissive.set("#3b82f6");
            material.emissiveIntensity = 0.2;
          }
        }
      });
    } else if (gltf && gltf.scene) {
      gltf.scene.traverse((child: THREE.Object3D) => {
        if ((child as THREE.Mesh).isMesh && (child as THREE.Mesh).material) {
          const material = (child as THREE.Mesh)
            .material as THREE.MeshStandardMaterial;
          if (material.emissive) {
            material.emissive.set("#000000");
            material.emissiveIntensity = 0;
          }
        }
      });
    }
  }, [hovered, gltf]);

  return (
    <>
      {/* Add architectural environment */}
      <Environment preset="city" />
      <GroundPlane />
      <ArchitecturalGrid />

      <animated.group
        ref={groupRef}
        scale={scale}
        position-y={positionY}
        position={[0, 0, 0]}
      >
        {/* OrbitControls - only enabled after animation */}
        <OrbitControls
          ref={controlsRef}
          enabled={cameraAnimationComplete}
          enableZoom={true}
          enablePan={true}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 2.2}
          minDistance={8}
          maxDistance={25}
          onStart={() => setIsDragging(true)}
          onEnd={() => setIsDragging(false)}
        />

        {/* Render loaded model or placeholder */}
        <group
          ref={modelRef}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
          onClick={handleClick}
        >
          {gltf && gltf.scene ? (
            <primitive
              object={gltf.scene}
              scale={0.03}
              castShadow
              receiveShadow
            />
          ) : (
            <PlaceholderMesh hovered={hovered} onClick={handleClick} />
          )}
        </group>

        {/* Confetti particles */}
        {confetti.map((particle, index) => (
          <ConfettiParticle
            key={particle.id}
            position={particle.position}
            color={particle.color}
            delay={index}
          />
        ))}
      </animated.group>
    </>
  );
};

export default FunModel;
