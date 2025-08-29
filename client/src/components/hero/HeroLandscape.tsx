
import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Text3D, OrbitControls } from '@react-three/drei';
import { motion } from 'framer-motion';
import * as THREE from 'three';

// Floating Island Component
function FloatingIsland({ position, color }: { position: [number, number, number], color: string }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
      <mesh ref={meshRef} position={position}>
        <cylinderGeometry args={[1.5, 1.8, 0.8, 8]} />
        <meshStandardMaterial color={color} roughness={0.8} metalness={0.1} />
        {/* Add some grass/details */}
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[1.6, 1.6, 0.1, 8]} />
          <meshStandardMaterial color="#9CAF88" roughness={0.9} />
        </mesh>
      </mesh>
    </Float>
  );
}

// Buddy Character (simplified 3D representation)
function BuddyCharacter() {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.1;
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.2;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.3} floatIntensity={0.3}>
      <group ref={groupRef} position={[2, 0.5, 1]}>
        {/* Body */}
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[0.6, 16, 16]} />
          <meshStandardMaterial color="#F4E4C1" roughness={0.8} />
        </mesh>
        {/* Head */}
        <mesh position={[0, 0.8, 0]}>
          <sphereGeometry args={[0.4, 16, 16]} />
          <meshStandardMaterial color="#F4E4C1" roughness={0.8} />
        </mesh>
        {/* Ears */}
        <mesh position={[-0.2, 1.1, 0]}>
          <sphereGeometry args={[0.15, 8, 8]} />
          <meshStandardMaterial color="#8B7355" roughness={0.8} />
        </mesh>
        <mesh position={[0.2, 1.1, 0]}>
          <sphereGeometry args={[0.15, 8, 8]} />
          <meshStandardMaterial color="#8B7355" roughness={0.8} />
        </mesh>
        {/* Tail */}
        <mesh position={[0, 0.2, -0.5]}>
          <sphereGeometry args={[0.2, 8, 8]} />
          <meshStandardMaterial color="#F4E4C1" roughness={0.8} />
        </mesh>
      </group>
    </Float>
  );
}

// 3D Scene Component
function Scene() {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
      <pointLight position={[-10, -10, -5]} intensity={0.3} />
      
      {/* Floating Islands */}
      <FloatingIsland position={[-3, 0, 0]} color="#A8C8EC" />
      <FloatingIsland position={[0, -0.5, -2]} color="#9CAF88" />
      <FloatingIsland position={[3, 0.5, -1]} color="#F4A261" />
      
      {/* Buddy Character */}
      <BuddyCharacter />
      
      {/* Background elements */}
      <mesh position={[0, -5, -10]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color="#C8B9FF" opacity={0.3} transparent />
      </mesh>
    </>
  );
}

// Fallback 2D Component for low-performance devices
function Fallback2D() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8 }}
      className="relative w-full h-full flex items-center justify-center"
    >
      <div className="relative">
        {/* Floating islands as CSS elements */}
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -left-32 top-16 w-24 h-16 bg-felt-sky rounded-full shadow-felt opacity-80"
        />
        <motion.div
          animate={{ y: [0, 15, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute -right-20 -top-8 w-32 h-20 bg-felt-sage rounded-full shadow-felt opacity-70"
        />
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute left-16 -bottom-8 w-28 h-18 bg-felt-sunset rounded-full shadow-felt opacity-60"
        />
        
        {/* Central mascot placeholder */}
        <motion.div
          animate={{ 
            y: [0, -5, 0],
            rotate: [0, 2, -2, 0] 
          }}
          transition={{ 
            duration: 3, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
          className="w-48 h-48 bg-felt-warm rounded-full shadow-felt-hover flex items-center justify-center"
        >
          <div className="text-6xl">🐕</div>
        </motion.div>
      </div>
    </motion.div>
  );
}

// Main Hero Landscape Component
export default function HeroLandscape() {
  const [use3D, setUse3D] = React.useState(true);

  // Detect device capabilities
  React.useEffect(() => {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    
    // Simple WebGL support check
    if (!gl || /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
      setUse3D(false);
    }
  }, []);

  if (!use3D) {
    return (
      <div className="w-full h-96 md:h-[500px]">
        <Fallback2D />
      </div>
    );
  }

  return (
    <div className="w-full h-96 md:h-[500px] rounded-3xl overflow-hidden shadow-felt-hover">
      <Canvas
        camera={{ position: [0, 2, 8], fov: 50 }}
        shadows
        className="bg-gradient-to-br from-felt-sky/20 to-felt-lavender/30"
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
        <OrbitControls 
          enableZoom={false} 
          enablePan={false}
          maxPolarAngle={Math.PI / 2}
          minPolarAngle={Math.PI / 3}
        />
      </Canvas>
    </div>
  );
}
