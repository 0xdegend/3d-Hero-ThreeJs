"use client";
import React, { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Preload } from "@react-three/drei";
import FunModel from "./FunModel";

interface Hero3DProps {
  title?: string;
  subtitle?: string;
  ctaText?: string;
  onCtaClick?: () => void;
}

const Hero3D: React.FC<Hero3DProps> = ({
  title = "Welcome to the Future",
  subtitle = "Experience interactive 3D like never before",
  ctaText = "Get Started",
  onCtaClick = () => console.log("CTA clicked"),
}) => {
  const [scrollY, setScrollY] = useState(0);

  // Track scroll position for parallax effect
  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center justify-between min-h-screen py-12 gap-8">
          {/* Text Column - Left side on desktop */}
          <div className="flex-1 z-10 text-center lg:text-left max-w-xl">
            <h1 className="text-5xl lg:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-300 mb-6 leading-tight">
              {title}
            </h1>
            <p className="text-xl lg:text-2xl text-gray-300 mb-8 leading-relaxed">
              {subtitle}
            </p>
            <button
              onClick={onCtaClick}
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-blue-300"
            >
              {ctaText}
            </button>
          </div>

          {/* 3D Canvas - Right side on desktop, full width on mobile */}
          <div className="flex-1 w-full h-[60vh] lg:h-[80vh] relative">
            <Canvas
              camera={{
                position: [0, 8, 15], // Elevated view, good distance
                fov: 50,
                near: 0.1,
                far: 1000,
              }}
              role="img"
              aria-label="Interactive 3D model - use mouse to drag and rotate, click or press Enter/Space to trigger animation"
              tabIndex={0}
              className="bg-linear-to-b from-slate-900 to-slate-800"
              shadows
            >
              {/* Lighting setup - architectural lighting */}
              <ambientLight intensity={0.4} />

              {/* Key light - simulates sun */}
              <directionalLight
                position={[10, 20, 10]}
                intensity={1.5}
                castShadow
                color="#ffffff"
                shadow-mapSize-width={2048}
                shadow-mapSize-height={2048}
              />

              {/* Fill light */}
              <directionalLight
                position={[-10, 10, -10]}
                intensity={0.5}
                color="#a5b4fc"
              />

              {/* Rim light for definition */}
              <pointLight
                position={[0, 15, -10]}
                intensity={0.8}
                color="#60a5fa"
              />

              {/* Main 3D Model with Suspense */}
              <Suspense fallback={null}>
                <FunModel scrollY={scrollY} />
                <Preload all />
              </Suspense>
            </Canvas>

            {/* Loading indicator overlay */}
            <div className="absolute top-4 right-4 text-sm text-gray-400 pointer-events-none bg-black/30 px-3 py-2 rounded-lg backdrop-blur-sm">
              Drag to rotate • Click for fun!
            </div>
          </div>
        </div>
      </div>

      {/* Decorative gradient orbs in background - updated colors for dark theme */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-blue-600 rounded-full mix-blend-screen filter blur-xl opacity-20 animate-blob" />
      <div className="absolute top-40 right-10 w-72 h-72 bg-cyan-600 rounded-full mix-blend-screen filter blur-xl opacity-20 animate-blob animation-delay-2000" />
      <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-indigo-600 rounded-full mix-blend-screen filter blur-xl opacity-20 animate-blob animation-delay-4000" />
    </section>
  );
};

export default Hero3D;
