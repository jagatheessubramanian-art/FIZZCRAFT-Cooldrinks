import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  OrbitControls,
} from '@react-three/drei';
import { Pause, Play, Droplets, RotateCcw } from 'lucide-react';
import * as THREE from 'three';

function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawWrappedText(ctx, text, cx, startY, maxWidth, lineHeight, maxLines = 2) {
  const words = text.split(' ');
  const lines = [];
  let currentLine = '';

  for (let i = 0; i < words.length; i += 1) {
    const testLine = currentLine ? `${currentLine} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = words[i];
      if (lines.length === maxLines - 1) {
        // Put remaining words on the last line and fit via maxWidth
        const rest = words.slice(i).join(' ');
        lines.push(rest);
        currentLine = '';
        break;
      }
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }

  const totalHeight = (lines.length - 1) * lineHeight;
  let y = startY - totalHeight / 2;
  for (const line of lines) {
    ctx.fillText(line, cx, y, maxWidth);
    y += lineHeight;
  }
}

function useDeviceProfile() {
  const [profile, setProfile] = useState(() => {
    if (typeof window === 'undefined') {
      return { isMobile: false, isLowEnd: false, prefersReducedMotion: false };
    }
    const isMobile = window.matchMedia?.('(max-width: 767px)').matches ?? false;
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    const prefersReducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const cores = navigator.hardwareConcurrency ?? 8;
    const memory = navigator.deviceMemory ?? 8;
    const isLowEnd = isMobile || isCoarse || cores <= 4 || memory <= 4;
    return { isMobile, isLowEnd, prefersReducedMotion };
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mqMobile = window.matchMedia('(max-width: 767px)');
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      const isMobile = mqMobile.matches;
      const isCoarse = window.matchMedia('(pointer: coarse)').matches;
      const prefersReducedMotion = mqMotion.matches;
      const cores = navigator.hardwareConcurrency ?? 8;
      const memory = navigator.deviceMemory ?? 8;
      setProfile({
        isMobile,
        isLowEnd: isMobile || isCoarse || cores <= 4 || memory <= 4,
        prefersReducedMotion,
      });
    };
    mqMobile.addEventListener?.('change', update);
    mqMotion.addEventListener?.('change', update);
    return () => {
      mqMobile.removeEventListener?.('change', update);
      mqMotion.removeEventListener?.('change', update);
    };
  }, []);

  return profile;
}

function createCanLabelTexture(drink, lowEnd = false) {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Rich diagonal gradient base
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, drink.labelDark);
  grad.addColorStop(0.28, drink.color);
  grad.addColorStop(0.5, drink.accentColor);
  grad.addColorStop(0.72, drink.color);
  grad.addColorStop(1, drink.labelDark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle horizontal metallic sheen bands
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(0, 0, width, 46);
  ctx.fillRect(0, height - 46, width, 46);

  // Decorative bold wave motif
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.11)';
  ctx.beginPath();
  ctx.moveTo(0, 355);
  for (let x = 0; x <= width; x += 24) {
    const y = 355 + Math.sin((x / width) * Math.PI * 4) * 24;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Concentric emblem behind title on front & back faces (away from seam at x=0/1024)
  [256, 768].forEach((cx) => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, 248, 146, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.24)';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255,255,255,0.68)';
    ctx.stroke();

    // Brand wordmark
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 24px "Space Grotesk", Arial, sans-serif';
    ctx.fillText('FIZZCRAFT', cx, 152, 220);

    // Thin divider
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillRect(cx - 52, 170, 104, 2);

    // Main flavor short title — cleanly wrapped inside the emblem
    ctx.font = '800 40px "Space Grotesk", Arial, sans-serif';
    drawWrappedText(ctx, drink.shortName, cx, 242, 215, 44, 2);

    // Small tag pill
    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    roundRect(ctx, cx - 84, 314, 168, 32, 16);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 14px Inter, Arial, sans-serif';
    ctx.fillText(drink.tag.toUpperCase(), cx, 331, 148);

    // Bottom specs
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = '600 15px Inter, Arial, sans-serif';
    ctx.fillText(`${drink.volume}  •  ${drink.calories}  •  BOTANICAL`, cx, 438, 340);
    ctx.restore();
  });

  // Side vertical barcode placed cleanly at center (x=512) away from edges
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  roundRect(ctx, 512 - 26, 152, 52, 192, 6);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  let by = 168;
  for (let i = 0; i < 24; i += 1) {
    const bh = (i * 7) % 3 === 0 ? 4 : 2;
    ctx.fillRect(512 - 18, by, 36, bh);
    by += bh + 4.1;
  }
  ctx.restore();

  // Crisp metallic accent stripes
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(0, 44, width, 4);
  ctx.fillRect(0, height - 48, width, 4);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = lowEnd ? 2 : 8;
  texture.wrapS = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function CondensationDroplets({ visible, lowEnd }) {
  const meshRef = useRef();
  const count = lowEnd ? 85 : 210;

  // Deterministic pseudo-random organic scatter across the can (no spiral/chain seam)
  const droplets = useMemo(() => {
    const rand = mulberry32(4219);
    const arr = [];
    for (let i = 0; i < count; i += 1) {
      const angle = rand() * Math.PI * 2;
      const y = (rand() - 0.5) * 1.98;
      // Keep droplets tucked slightly into the surface so they look beaded, not floating
      const r = 0.721;
      const isLarge = rand() > 0.84;
      const scale = isLarge ? 0.015 + rand() * 0.011 : 0.006 + rand() * 0.008;
      const stretchY = isLarge ? 1.35 + rand() * 0.35 : 0.95 + rand() * 0.25;
      arr.push({
        x: Math.cos(angle) * r,
        y,
        z: Math.sin(angle) * r,
        scale,
        stretchY,
        rotY: -angle,
      });
    }
    return arr;
  }, [count]);

  useEffect(() => {
    if (!meshRef.current) return;
    const dummy = new THREE.Object3D();
    droplets.forEach((d, i) => {
      dummy.position.set(d.x, d.y, d.z);
      dummy.rotation.set(0, d.rotY, 0);
      dummy.scale.set(d.scale * 0.55, d.scale * d.stretchY, d.scale * 0.85);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [droplets]);

  if (!visible) return null;

  return (
    <group>
      {/* Subtle misty frost sheen hugging the can */}
      <mesh>
        <cylinderGeometry args={[0.722, 0.722, 2.24, lowEnd ? 32 : 64, 1, true]} />
        <meshPhysicalMaterial
          color="#e0f2fe"
          transparent
          opacity={0.07}
          roughness={0.65}
          metalness={0.1}
          depthWrite={false}
        />
      </mesh>
      {/* Organic condensation droplets */}
      <instancedMesh ref={meshRef} args={[null, null, count]}>
        <sphereGeometry args={[1, lowEnd ? 6 : 8, lowEnd ? 6 : 8]} />
        {lowEnd ? (
          <meshStandardMaterial
            color="#f0f9ff"
            roughness={0.12}
            metalness={0.25}
            transparent
            opacity={0.65}
          />
        ) : (
          <meshPhysicalMaterial
            color="#f0f9ff"
            roughness={0.08}
            metalness={0.15}
            clearcoat={1}
            clearcoatRoughness={0.05}
            transparent
            opacity={0.62}
          />
        )}
      </instancedMesh>
    </group>
  );
}

function RisingBubbles({ color, lowEnd }) {
  const meshRef = useRef();
  const count = lowEnd ? 20 : 42;

  const data = useMemo(() => {
    const rand = mulberry32(9001);
    return Array.from({ length: count }, (_, i) => {
      const angle = rand() * Math.PI * 2;
      const radius = 1.15 + rand() * 1.1;
      return {
        x: Math.cos(angle) * radius,
        y: -2.2 + rand() * 4.4,
        z: Math.sin(angle) * radius * 0.75,
        speed: 0.35 + rand() * 0.65,
        scale: 0.026 + rand() * 0.046,
        phase: i * 0.9,
      };
    });
  }, [count]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    data.forEach((b, i) => {
      const y = -2.2 + ((((b.y + 2.2) + t * b.speed * 0.7) % 4.5) + 4.5) % 4.5;
      const wobble = Math.sin(t * 2 + b.phase) * 0.05;
      dummy.position.set(b.x + wobble, y, b.z);
      dummy.scale.setScalar(b.scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <sphereGeometry args={[1, lowEnd ? 8 : 12, lowEnd ? 8 : 12]} />
      {lowEnd ? (
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.45}
          roughness={0.1}
          transparent
          opacity={0.72}
        />
      ) : (
        <meshPhysicalMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.35}
          roughness={0.05}
          transmission={0.7}
          transparent
          opacity={0.78}
        />
      )}
    </instancedMesh>
  );
}

function SodaCan({ drink, autoSpin, showFrost, lowEnd }) {
  const canRef = useRef();
  const spinBoostRef = useRef(0);
  const lastIdRef = useRef(drink.id);

  useEffect(() => {
    if (lastIdRef.current !== drink.id) {
      spinBoostRef.current = 0.28;
      lastIdRef.current = drink.id;
    }
  }, [drink.id]);

  useFrame((state) => {
    if (!canRef.current) return;
    if (autoSpin) {
      canRef.current.rotation.y += 0.0055;
    }
    if (spinBoostRef.current > 0.001) {
      canRef.current.rotation.y += spinBoostRef.current;
      spinBoostRef.current *= 0.9;
    }
    canRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.45) * 0.06;
  });

  const labelTexture = useMemo(
    () => createCanLabelTexture(drink, lowEnd),
    [drink, lowEnd]
  );

  const radialSegs = lowEnd ? 32 : 64;
  const rimSegs = lowEnd ? 32 : 64;

  useEffect(() => {
    return () => {
      labelTexture.dispose();
    };
  }, [labelTexture]);

  const metalMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#e5e7eb',
        metalness: 0.96,
        roughness: 0.16,
      }),
    []
  );

  const darkRimMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#cbd5e1',
        metalness: 0.92,
        roughness: 0.24,
      }),
    []
  );

  return (
    <group ref={canRef} rotation={[0.08, Math.PI / 2, -0.05]}>
      {/* Main Can Body with Printed Canvas Texture */}
      <mesh castShadow={!lowEnd} receiveShadow={!lowEnd}>
        <cylinderGeometry args={[0.72, 0.72, 2.25, radialSegs, 1, true]} />
        <meshPhysicalMaterial
          map={labelTexture}
          metalness={0.38}
          roughness={0.22}
          clearcoat={lowEnd ? 0.5 : 0.95}
          clearcoatRoughness={0.1}
        />
      </mesh>

      {/* Organic frost mist & condensation droplets */}
      <CondensationDroplets visible={showFrost} lowEnd={lowEnd} />

      {/* Top Taper Shoulder */}
      <mesh position={[0, 1.24, 0]} material={metalMaterial} castShadow={!lowEnd}>
        <cylinderGeometry args={[0.56, 0.72, 0.24, radialSegs]} />
      </mesh>

      {/* Top Rolled Rim */}
      <mesh
        position={[0, 1.37, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        material={metalMaterial}
      >
        <torusGeometry args={[0.552, 0.036, lowEnd ? 12 : 18, rimSegs]} />
      </mesh>

      {/* Inner Lid */}
      <mesh position={[0, 1.355, 0]} material={darkRimMaterial}>
        <cylinderGeometry args={[0.54, 0.54, 0.02, lowEnd ? 28 : 48]} />
      </mesh>

      {/* Score Aperture */}
      <mesh position={[-0.14, 1.37, 0]} material={darkRimMaterial}>
        <cylinderGeometry args={[0.14, 0.14, 0.015, lowEnd ? 16 : 24]} />
      </mesh>

      {/* Pull Tab */}
      <mesh position={[0.11, 1.39, 0]} rotation={[0, 0.2, 0]} material={metalMaterial}>
        <boxGeometry args={[0.28, 0.022, 0.15]} />
      </mesh>

      {/* Tab Rivet */}
      <mesh position={[0.02, 1.395, 0]} material={metalMaterial}>
        <cylinderGeometry args={[0.035, 0.035, 0.03, 12]} />
      </mesh>

      {/* Bottom Taper */}
      <mesh position={[0, -1.22, 0]} material={metalMaterial} castShadow={!lowEnd}>
        <cylinderGeometry args={[0.72, 0.58, 0.2, radialSegs]} />
      </mesh>

      {/* Bottom Rim */}
      <mesh
        position={[0, -1.33, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        material={darkRimMaterial}
      >
        <torusGeometry args={[0.57, 0.03, lowEnd ? 10 : 16, lowEnd ? 28 : 48]} />
      </mesh>
    </group>
  );
}

function FloatingIce({ position, scale = 0.22, speed = 1, rotOffset = 0, lowEnd }) {
  const meshRef = useRef();

  useFrame((state) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.x += 0.004 * speed;
    meshRef.current.rotation.y += 0.006 * speed;
    meshRef.current.position.y =
      position[1] + Math.sin(state.clock.elapsedTime * speed + rotOffset) * 0.12;
  });

  return (
    <mesh ref={meshRef} position={position} scale={scale}>
      <icosahedronGeometry args={[0.72, lowEnd ? 0 : 1]} />
      {lowEnd ? (
        <meshStandardMaterial
          color="#d9f3ff"
          opacity={0.72}
          transparent
          roughness={0.14}
          metalness={0.18}
        />
      ) : (
        <meshPhysicalMaterial
          color="#e0f7ff"
          transmission={0.88}
          opacity={0.78}
          transparent
          roughness={0.07}
          ior={1.31}
          thickness={0.6}
        />
      )}
    </mesh>
  );
}

export default function DrinkScene3D({ drink }) {
  const { isLowEnd, prefersReducedMotion } = useDeviceProfile();
  const [autoSpin, setAutoSpin] = useState(!prefersReducedMotion);
  const [showFrost, setShowFrost] = useState(true);
  const [isInView, setIsInView] = useState(true);
  const containerRef = useRef(null);
  const controlsRef = useRef();

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleResetView = () => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  };

  return (
    <div
      ref={containerRef}
      className="w-full h-[300px] sm:h-[460px] lg:h-[560px] relative select-none"
    >
      {/* Studio Controls Overlay */}
      <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 sm:gap-1.5 p-1 sm:p-1.5 rounded-full bg-[#1a2232]/90 backdrop-blur-xl border border-white/10 shadow-2xl whitespace-nowrap">
        <button
          type="button"
          onClick={() => setAutoSpin((s) => !s)}
          aria-pressed={autoSpin}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
            autoSpin
              ? 'bg-white/15 text-white'
              : 'text-slate-400 hover:text-white'
          }`}
          title="Toggle Auto-Spin"
        >
          {autoSpin ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{autoSpin ? 'Spin' : 'Paused'}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowFrost((f) => !f)}
          aria-pressed={showFrost}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
            showFrost
              ? 'bg-[#e5bc7a]/15 text-[#f3c98b] border border-[#e5bc7a]/35'
              : 'text-slate-400 hover:text-white'
          }`}
          title="Toggle Ice-Cold Condensation"
        >
          <Droplets className="w-3.5 h-3.5" />
          <span>Frost</span>
        </button>

        <button
          type="button"
          onClick={handleResetView}
          aria-label="Reset Camera Angle"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
          title="Reset Camera Angle"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      <Canvas
        frameloop={isInView ? 'always' : 'never'}
        shadows={!isLowEnd}
        gl={{
          alpha: true,
          antialias: !isLowEnd,
          powerPreference: isLowEnd ? 'low-power' : 'default',
        }}
        style={{ width: '100%', height: '100%', display: 'block', background: 'transparent' }}
        camera={{ position: [0, 0.08, 6.2], fov: 35 }}
        dpr={isLowEnd ? [1, 1.25] : [1, 2]}
      >
        <ambientLight intensity={isLowEnd ? 0.65 : 0.45} />
        <directionalLight
          position={[5, 6, 5]}
          intensity={1.7}
          castShadow={!isLowEnd}
          shadow-mapSize={isLowEnd ? [512, 512] : [1024, 1024]}
        />
        <pointLight position={[-4.5, 2, -2]} intensity={1.6} color={drink.accentColor} />
        <pointLight position={[3.5, -1.5, 3]} intensity={1.1} color={drink.color} />

        {/* Local procedural studio softbox reflections */}
        <Environment resolution={isLowEnd ? 128 : 256} frames={1}>
          <Lightformer
            form="rect"
            intensity={2.4}
            position={[0, 5, 3]}
            rotation={[Math.PI / 3, 0, 0]}
            scale={[10, 4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.8}
            position={[-6, 1, 2]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[8, 6, 1]}
            color={drink.color}
          />
          <Lightformer
            form="rect"
            intensity={1.8}
            position={[6, 1, -1]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={[8, 6, 1]}
            color={drink.accentColor}
          />
          <Lightformer
            form="ring"
            intensity={1.4}
            position={[0, -4, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={10}
          />
        </Environment>

        <Float speed={1.7} rotationIntensity={0.2} floatIntensity={0.35}>
          <SodaCan drink={drink} autoSpin={autoSpin} showFrost={showFrost} lowEnd={isLowEnd} />
        </Float>

        {/* Sculpted Floating Ice Crystals */}
        <FloatingIce position={[-1.62, 0.92, -0.3]} scale={0.34} speed={1.1} rotOffset={0.4} lowEnd={isLowEnd} />
        <FloatingIce position={[1.68, -0.45, 0.35]} scale={0.29} speed={0.9} rotOffset={1.8} lowEnd={isLowEnd} />
        {!isLowEnd && (
          <FloatingIce position={[-1.25, -1.0, 0.55]} scale={0.24} speed={1.3} rotOffset={2.7} lowEnd={false} />
        )}

        {/* Rising Effervescent Bubbles */}
        <RisingBubbles color={drink.color} lowEnd={isLowEnd} />

        <ContactShadows
          position={[0, -1.9, 0]}
          opacity={0.48}
          scale={7.5}
          blur={2.4}
          far={4}
          frames={1}
          resolution={isLowEnd ? 256 : 512}
        />

        <OrbitControls
          ref={controlsRef}
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 3.2}
          maxPolarAngle={Math.PI / 1.65}
        />
      </Canvas>
    </div>
  );
}
