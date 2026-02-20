"use client";
const FUTURISTIC_PARTICLE_COUNT = 500;
const FUTURISTIC_POSITIONS = new Float32Array(FUTURISTIC_PARTICLE_COUNT * 3);
const FUTURISTIC_COLORS = new Float32Array(FUTURISTIC_PARTICLE_COUNT * 3);
for (let i = 0; i < FUTURISTIC_PARTICLE_COUNT; i++) {
  FUTURISTIC_POSITIONS[i * 3] = (Math.random() - 0.5) * 60;
  FUTURISTIC_POSITIONS[i * 3 + 1] = Math.random() * 20 - 2;
  FUTURISTIC_POSITIONS[i * 3 + 2] = (Math.random() - 0.5) * 60;
  const colorChoice = Math.random();
  if (colorChoice > 0.5) {
    FUTURISTIC_COLORS[i * 3] = 0;
    FUTURISTIC_COLORS[i * 3 + 1] = 1;
    FUTURISTIC_COLORS[i * 3 + 2] = 1;
  } else {
    FUTURISTIC_COLORS[i * 3] = 1;
    FUTURISTIC_COLORS[i * 3 + 1] = 0;
    FUTURISTIC_COLORS[i * 3 + 2] = 1;
  }
}
import React, { useRef, useState, useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  useGLTF,
  OrbitControls,
  Environment,
  Backdrop,
} from "@react-three/drei";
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
// Futuristic ground with neon grid and lighting effects
const FuturisticGround: React.FC = () => {
  const groundRef = useRef<THREE.Mesh>(null);
  const glowLinesRef = useRef<THREE.LineSegments>(null);

  // Animate neon glow pulse
  useFrame((state) => {
    if (
      groundRef.current &&
      groundRef.current.material instanceof THREE.MeshStandardMaterial
    ) {
      // Pulsing emissive effect
      const pulse = Math.sin(state.clock.elapsedTime * 0.5) * 0.5 + 0.5;
      groundRef.current.material.emissiveIntensity = pulse * 0.3;
    }

    // Animate neon grid lines
    if (
      glowLinesRef.current &&
      glowLinesRef.current.material instanceof THREE.LineBasicMaterial
    ) {
      const glowPulse = Math.sin(state.clock.elapsedTime * 1.5) * 0.3 + 0.7;
      glowLinesRef.current.material.opacity = glowPulse;
    }
  });

  // Create neon grid lines
  const neonGridGeometry = useMemo(() => {
    const points = [];
    const size = 50;
    const divisions = 50;
    const step = size / divisions;

    // Horizontal lines with glow
    for (let i = 0; i <= divisions; i++) {
      const y = -size / 2 + i * step;
      points.push(new THREE.Vector3(-size / 2, y, 0.01));
      points.push(new THREE.Vector3(size / 2, y, 0.01));
    }

    // Vertical lines with glow
    for (let i = 0; i <= divisions; i++) {
      const x = -size / 2 + i * step;
      points.push(new THREE.Vector3(x, -size / 2, 0.01));
      points.push(new THREE.Vector3(x, size / 2, 0.01));
    }

    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    return geometry;
  }, []);

  return (
    <group>
      {/* Main ground plane with dark futuristic texture */}
      <mesh
        ref={groundRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -2, 0]}
        receiveShadow
      >
        <planeGeometry args={[50, 50, 50, 50]} />
        <meshStandardMaterial
          color="#0a0e1a"
          roughness={0.2}
          metalness={0.9}
          emissive="#00ffff"
          emissiveIntensity={0.1}
          envMapIntensity={1}
        />
      </mesh>

      {/* Neon grid overlay */}
      <lineSegments
        ref={glowLinesRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -1.98, 0]}
        geometry={neonGridGeometry}
      >
        <lineBasicMaterial
          color="#00ffff"
          transparent
          opacity={0.6}
          linewidth={2}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

      {/* Center glow circle - landing pad effect */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.96, 0]}>
        <circleGeometry args={[8, 64]} />
        <meshStandardMaterial
          color="#0066ff"
          emissive="#0099ff"
          emissiveIntensity={0.5}
          transparent
          opacity={0.3}
          roughness={0.1}
          metalness={1}
        />
      </mesh>

      {/* Inner core glow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.94, 0]}>
        <circleGeometry args={[5, 64]} />
        <meshStandardMaterial
          color="#00ffff"
          emissive="#00ffff"
          emissiveIntensity={0.8}
          transparent
          opacity={0.4}
          roughness={0.05}
          metalness={1}
        />
      </mesh>

      {/* Holographic ring markers */}
      {[3, 6, 9, 12].map((radius, index) => (
        <mesh
          key={index}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -1.92, 0]}
        >
          <ringGeometry args={[radius - 0.05, radius + 0.05, 64]} />
          <meshBasicMaterial
            color="#00ffff"
            transparent
            opacity={0.4 - index * 0.08}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}

      {/* Corner accent lights */}
      {[
        [-20, -20],
        [20, -20],
        [-20, 20],
        [20, 20],
      ].map(([x, z], index) => (
        <group key={index}>
          <pointLight
            position={[x, 0, z]}
            color="#00ffff"
            intensity={2}
            distance={15}
            decay={2}
          />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x, -1.95, z]}>
            <circleGeometry args={[0.5, 32]} />
            <meshBasicMaterial
              color="#00ffff"
              transparent
              opacity={0.8}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      ))}

      {/* Neon underglow strips */}
      {[-15, -5, 5, 15].map((x, index) => (
        <mesh
          key={`strip-x-${index}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[x, -1.97, 0]}
        >
          <planeGeometry args={[0.1, 50]} />
          <meshBasicMaterial
            color="#ff00ff"
            transparent
            opacity={0.3}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}

      {[-15, -5, 5, 15].map((z, index) => (
        <mesh
          key={`strip-z-${index}`}
          rotation={[-Math.PI / 2, 0, Math.PI / 2]}
          position={[0, -1.97, z]}
        >
          <planeGeometry args={[0.1, 50]} />
          <meshBasicMaterial
            color="#ff00ff"
            transparent
            opacity={0.3}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}

      {/* Holographic data panels floating above ground */}
      {[
        [-10, -10, 0],
        [10, -10, Math.PI / 4],
        [-10, 10, Math.PI / 2],
        [10, 10, Math.PI / 3],
      ].map(([x, z, rotation], index) => (
        <mesh
          key={`panel-${index}`}
          position={[x, -1.5, z]}
          rotation={[0, rotation as number, 0]}
        >
          <planeGeometry args={[2, 3]} />
          <meshBasicMaterial
            color="#00ffff"
            transparent
            opacity={0.15}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  );
};

// Enhanced neon architectural grid
const NeonArchitecturalGrid: React.FC = () => {
  const gridRef = useRef<THREE.GridHelper>(null);

  useFrame((state) => {
    if (gridRef.current) {
      const material = gridRef.current.material as THREE.LineBasicMaterial;
      if (material) {
        const pulse = Math.sin(state.clock.elapsedTime * 2) * 0.2 + 0.6;
        material.opacity = pulse;
      }
    }
  });
  useEffect(() => {
    if (gridRef.current) {
      const material = gridRef.current.material as THREE.LineBasicMaterial;
      if (material) {
        material.transparent = true;
        material.blending = THREE.AdditiveBlending;
      }
    }
  }, []);

  return (
    <gridHelper
      ref={gridRef}
      args={[50, 50, "#00ffff", "#0066ff"]}
      position={[0, -1.99, 0]}
    />
  );
};

// Particle field for sci-fi atmosphere
const FuturisticParticles: React.FC = () => {
  const particlesRef = useRef<THREE.Points>(null);
  const particleCount = FUTURISTIC_PARTICLE_COUNT;
  const positions = FUTURISTIC_POSITIONS;
  const colors = FUTURISTIC_COLORS;
  useFrame((state) => {
    if (!particlesRef.current) return;
    particlesRef.current.rotation.y += 0.0005;
    const positions = particlesRef.current.geometry.attributes.position
      .array as Float32Array;
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      positions[i3 + 1] += Math.sin(state.clock.elapsedTime + i) * 0.01;
    }
    particlesRef.current.geometry.attributes.position.needsUpdate = true;
  });
  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={positions}
          itemSize={3}
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          count={particleCount}
          array={colors}
          itemSize={3}
          args={[colors, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.15}
        vertexColors
        transparent
        opacity={0.6}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

// Holographic scan lines effect
const ScanLines: React.FC = () => {
  const scanRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!scanRef.current) return;
    // Move scan lines upward
    scanRef.current.position.y = ((state.clock.elapsedTime * 2) % 20) - 2;
  });

  return (
    <mesh ref={scanRef} position={[0, -2, 0]}>
      <cylinderGeometry args={[15, 15, 0.1, 64, 1, true]} />
      <meshBasicMaterial
        color="#00ffff"
        transparent
        opacity={0.2}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
      />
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
  const [cameraAnimationComplete, setCameraAnimationComplete] = useState(false);
  const animationStartTime = useRef<number>(0);
  const { camera, gl } = useThree();
  const controlsRef = useRef(null);
  const gltf = useGLTF("/models/fun-model.glb") as { scene: THREE.Group };
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Spring animation for bounce effect on click
  const { scale, positionY } = useSpring({
    scale: clicked ? 1.1 : 1,
    positionY: clicked ? 0.3 : 0,
    config: clicked ? config.wobbly : config.gentle,
  });

  // Camera entrance animation + 360 rotation
  useFrame((state) => {
    if (!cameraAnimationComplete) {
      if (animationStartTime.current === 0) {
        animationStartTime.current = state.clock.elapsedTime;
      }
      const elapsed = state.clock.elapsedTime - animationStartTime.current;
      const duration = 8;
      if (elapsed < duration) {
        if (elapsed < 2) {
          const progress = elapsed / 2;
          const easeProgress = 1 - Math.pow(1 - progress, 3);
          const startZ = 10;
          const endZ = 15;
          const startY = 3;
          const endY = 8;
          camera.position.set(
            camera.position.x,
            THREE.MathUtils.lerp(startY, endY, easeProgress),
            THREE.MathUtils.lerp(startZ, endZ, easeProgress),
          );
          camera.lookAt(0, 0, 0);
        } else {
          const rotationProgress = (elapsed - 2) / 6;
          const angle = rotationProgress * Math.PI * 2;
          const radius = 15;
          camera.position.set(
            Math.sin(angle) * radius,
            8,
            Math.cos(angle) * radius,
          );
          camera.lookAt(0, 0, 0);
        }
      } else {
        setCameraAnimationComplete(true);
      }
    }
    if (cameraAnimationComplete && groupRef.current) {
      const t = state.clock.elapsedTime;
      groupRef.current.position.y = Math.sin(t * 0.3) * 0.05 + scrollY * 0.001;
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
        groupRef.current.rotation.y += 0.002;
      }
    }
  });

  // Mouse tracking for tilt effect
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

  // Click animation - bounce + confetti
  const handleClick = React.useCallback(() => {
    setClicked(true);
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
    setTimeout(() => {
      setConfetti([]);
      setClicked(false);
    }, 2000);
  }, []);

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

  return (
    <>
      <Environment preset="city" />

      <FuturisticGround />
      <NeonArchitecturalGrid />
      <FuturisticParticles />
      <ScanLines />
      <ArchitecturalGrid />
      <animated.group
        ref={groupRef}
        scale={scale}
        position-y={positionY}
        position={[0, 0, 0]}
      >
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
        <group ref={modelRef} onClick={handleClick}>
          {gltf && gltf.scene ? (
            <primitive
              object={gltf.scene}
              scale={0.032}
              position={[0, -1.7, 0]}
              castShadow
              receiveShadow
            />
          ) : (
            <PlaceholderMesh hovered={hovered} onClick={handleClick} />
          )}
        </group>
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
