import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { soundEngine } from '../utils/soundEngine';

export type MascotMood = 'idle' | 'listening' | 'thinking' | 'speaking' | 'happy';

interface Mascot3DProps {
  mood?: MascotMood;
  /** Real-time normalized voice amplitude (0..1) while speaking */
  speakingLevel?: number;
  size?: number;
  className?: string;
  onPoke?: () => void;
  /** Set false when rendered inside an outer button to avoid nested buttons */
  interactive?: boolean;
}

const isSoftwareWebGL = (() => {
  if (typeof document === 'undefined') return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
})();

function createRoundedTriangleShape(radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  // Smooth plump Brilliant-style triangular clover silhouette (3 softly rounded lobes)
  const pts: Array<[number, number]> = [
    [0, radius * 1.05],
    [radius * 0.96, -radius * 0.62],
    [-radius * 0.96, -radius * 0.62],
  ];
  const corner = 0.42;

  for (let i = 0; i < 3; i += 1) {
    const curr = pts[i];
    const next = pts[(i + 1) % 3];
    const prev = pts[(i + 2) % 3];

    const startX = curr[0] + (prev[0] - curr[0]) * corner;
    const startY = curr[1] + (prev[1] - curr[1]) * corner;
    const endX = curr[0] + (next[0] - curr[0]) * corner;
    const endY = curr[1] + (next[1] - curr[1]) * corner;

    if (i === 0) {
      shape.moveTo(startX, startY);
    } else {
      shape.lineTo(startX, startY);
    }
    shape.quadraticCurveTo(curr[0], curr[1], endX, endY);
  }
  shape.closePath();
  return shape;
}

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

/**
 * Interactive 3D Brilliant-style lime-green mascot.
 * Tracks cursor gaze, squishes & spins playfully on click, and animates
 * its visor, eye, body bounce, and expressive mouth in real time with TTS speech audio.
 */
export function Mascot3D({
  mood = 'idle',
  speakingLevel = 0,
  size = 64,
  className = '',
  onPoke,
  interactive = true,
}: Mascot3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    mood,
    speakingLevel,
    pointerX: 0,
    pointerY: 0,
    pokeBoost: 0,
    spinBoost: 0,
  });

  useEffect(() => {
    stateRef.current.mood = mood;
  }, [mood]);

  useEffect(() => {
    stateRef.current.speakingLevel = speakingLevel;
  }, [speakingLevel]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 20);
    camera.position.set(0, 0.08, 4.35);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareWebGL,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    renderer.setPixelRatio(
      isSoftwareWebGL ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(size, size);
    renderer.setClearColor(0x000000, 0);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Mandatory procedural studio environment map for glossy clearcoat reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.55;
    pmrem.dispose();

    // Warm/cool studio lighting rig tuned for rich vibrant lime saturation
    const hemi = new THREE.HemisphereLight(0xbef264, 0x052e16, 0.55);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.3);
    keyLight.position.set(2.4, 3.2, 4.0);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x4ade80, 0.75);
    rimLight.position.set(-2.8, 1.5, -2.0);
    scene.add(rimLight);

    // Composite 7-part 3D Mascot Group
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const disposables: Array<{ dispose: () => void }> = [];

    // 1. Primary Sculpted Lime-Green Beveled Jelly Body
    const bodyGeo = new THREE.ExtrudeGeometry(createRoundedTriangleShape(1.08), {
      depth: 0.42,
      bevelEnabled: true,
      bevelSegments: 8,
      steps: 1,
      bevelSize: 0.28,
      bevelThickness: 0.28,
      curveSegments: 24,
    });
    bodyGeo.center();
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: 0x22c543,
      roughness: 0.26,
      metalness: 0.02,
      clearcoat: 0.62,
      clearcoatRoughness: 0.18,
    });
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    rootGroup.add(bodyMesh);
    disposables.push(bodyGeo, bodyMat);

    // 2. Soft Warm-Lime Lower Glow Cushion Accent
    const bellyGeo = new THREE.SphereGeometry(0.62, 24, 18);
    const bellyMat = new THREE.MeshStandardMaterial({
      color: 0x84cc16,
      roughness: 0.44,
      metalness: 0.0,
    });
    const bellyMesh = new THREE.Mesh(bellyGeo, bellyMat);
    bellyMesh.scale.set(1.18, 0.52, 0.66);
    bellyMesh.position.set(0, -0.52, 0.15);
    rootGroup.add(bellyMesh);
    disposables.push(bellyGeo, bellyMat);

    // 3. Glossy Tilted White Visor Faceplate
    const faceGroup = new THREE.Group();
    faceGroup.position.set(0, 0.02, 0.46);
    faceGroup.rotation.z = -0.08;
    rootGroup.add(faceGroup);

    const visorGeo = new THREE.ExtrudeGeometry(
      createRoundedRectShape(0.86, 0.76, 0.18),
      {
        depth: 0.09,
        bevelEnabled: true,
        bevelSegments: 4,
        bevelSize: 0.04,
        bevelThickness: 0.04,
      }
    );
    visorGeo.center();
    const visorMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.12,
      metalness: 0.02,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
    });
    const visorMesh = new THREE.Mesh(visorGeo, visorMat);
    faceGroup.add(visorMesh);
    disposables.push(visorGeo, visorMat);

    // 4. Expressive Jet-Black Pupil / Eye Group (tracks pointer & blinks)
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(0, 0.04, 0.08);
    faceGroup.add(eyeGroup);

    const pupilGeo = new THREE.ExtrudeGeometry(
      createRoundedRectShape(0.38, 0.42, 0.11),
      {
        depth: 0.05,
        bevelEnabled: true,
        bevelSegments: 3,
        bevelSize: 0.02,
        bevelThickness: 0.02,
      }
    );
    pupilGeo.center();
    const pupilMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b0b0c,
      roughness: 0.08,
      metalness: 0.1,
      clearcoat: 1.0,
    });
    const pupilMesh = new THREE.Mesh(pupilGeo, pupilMat);
    eyeGroup.add(pupilMesh);
    disposables.push(pupilGeo, pupilMat);

    // 5. Crisp Specular Eye Catchlight Spark
    const glintGeo = new THREE.SphereGeometry(0.055, 12, 12);
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const glintMesh = new THREE.Mesh(glintGeo, glintMat);
    glintMesh.position.set(0.085, 0.1, 0.055);
    eyeGroup.add(glintMesh);
    disposables.push(glintGeo, glintMat);

    // 6. Articulated Speaking Mouth Capsule (expands/bounces in sync with TTS audio!)
    const mouthGeo = new THREE.CapsuleGeometry(0.045, 0.16, 6, 12);
    mouthGeo.rotateZ(Math.PI / 2);
    const mouthMat = new THREE.MeshStandardMaterial({
      color: 0x14532d,
      roughness: 0.35,
      metalness: 0.0,
    });
    const mouthMesh = new THREE.Mesh(mouthGeo, mouthMat);
    mouthMesh.position.set(0, -0.24, 0.085);
    mouthMesh.scale.set(0.55, 0.35, 1);
    faceGroup.add(mouthMesh);
    disposables.push(mouthGeo, mouthMat);

    // 7. Subtle Translucent Voice Energy Halo Ring (activates when speaking/thinking)
    const haloGeo = new THREE.TorusGeometry(1.22, 0.045, 12, 40);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x86efac,
      transparent: true,
      opacity: 0,
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    haloMesh.position.set(0, 0, -0.25);
    rootGroup.add(haloMesh);
    disposables.push(haloGeo, haloMat);

    if (!isSoftwareWebGL) {
      renderer.compile(scene, camera);
    }

    // Track global pointer subtly so the mascot gazes toward where the user works
    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      stateRef.current.pointerX = THREE.MathUtils.clamp((e.clientX - cx) / 280, -1, 1);
      stateRef.current.pointerY = THREE.MathUtils.clamp(-(e.clientY - cy) / 260, -1, 1);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let smoothLevel = 0;
    let blinkTimer = 2.8;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (st === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 90);
      }
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      const s = stateRef.current;
      const activeSpeaking = s.mood === 'speaking' || s.speakingLevel > 0.03;
      const targetLevel = activeSpeaking
        ? Math.max(s.speakingLevel, 0.25 + 0.35 * Math.abs(Math.sin(elapsed * 14)))
        : 0;
      smoothLevel = THREE.MathUtils.damp(smoothLevel, targetLevel, 16, dt);

      // Decay poke spring boost
      s.pokeBoost = THREE.MathUtils.damp(s.pokeBoost, 0, 7.5, dt);
      s.spinBoost = THREE.MathUtils.damp(s.spinBoost, 0, 5.5, dt);

      // Natural idle breathing + speaking bounce + thinking sway
      const bobY =
        Math.sin(elapsed * 2.5) * 0.07 +
        smoothLevel * 0.16 * Math.abs(Math.sin(elapsed * 11)) +
        s.pokeBoost * 0.28;
      rootGroup.position.y = bobY;

      // Expressive squash & stretch when talking or poked
      const stretchY =
        1 +
        smoothLevel * 0.15 * Math.sin(elapsed * 16) +
        s.pokeBoost * 0.22 -
        (s.mood === 'thinking' ? Math.sin(elapsed * 4) * 0.04 : 0);
      const squashX = 1 / Math.sqrt(Math.max(0.75, stretchY));
      rootGroup.scale.set(squashX, stretchY, squashX);

      // Cursor tracking + thinking tilt + speaking nod
      const targetRotY =
        s.pointerX * 0.42 +
        (s.mood === 'thinking' ? Math.sin(elapsed * 3.2) * 0.28 : 0) +
        s.spinBoost;
      const targetRotX =
        -s.pointerY * 0.26 +
        (activeSpeaking ? -0.06 + Math.sin(elapsed * 13) * 0.12 * smoothLevel : 0);
      const targetRotZ =
        (s.mood === 'thinking' ? 0.16 * Math.sin(elapsed * 2.5) : 0) +
        (activeSpeaking ? Math.sin(elapsed * 8) * 0.08 : 0);

      rootGroup.rotation.y = THREE.MathUtils.damp(rootGroup.rotation.y, targetRotY, 8, dt);
      rootGroup.rotation.x = THREE.MathUtils.damp(rootGroup.rotation.x, targetRotX, 8, dt);
      rootGroup.rotation.z = THREE.MathUtils.damp(rootGroup.rotation.z, targetRotZ, 8, dt);

      // Pupil gaze tracking + natural periodic blink
      eyeGroup.position.x = THREE.MathUtils.damp(eyeGroup.position.x, s.pointerX * 0.1, 10, dt);
      eyeGroup.position.y = THREE.MathUtils.damp(
        eyeGroup.position.y,
        0.04 + s.pointerY * 0.08 + smoothLevel * 0.04,
        10,
        dt
      );

      blinkTimer -= dt;
      let blinkScaleY = 1;
      if (blinkTimer <= 0) {
        if (blinkTimer > -0.13) {
          blinkScaleY = 0.12;
        } else {
          blinkTimer = 3.2 + Math.random() * 2.4;
        }
      }
      eyeGroup.scale.y = THREE.MathUtils.damp(eyeGroup.scale.y, blinkScaleY, 26, dt);

      // Articulated mouth opens dynamically with speaking audio level
      const mouthOpenY = activeSpeaking
        ? 0.45 + smoothLevel * 1.65
        : s.mood === 'happy' || s.pokeBoost > 0.15
          ? 0.95
          : 0.25;
      const mouthWideX = activeSpeaking ? 0.72 + smoothLevel * 0.55 : 0.55;
      mouthMesh.scale.y = THREE.MathUtils.damp(mouthMesh.scale.y, mouthOpenY, 22, dt);
      mouthMesh.scale.x = THREE.MathUtils.damp(mouthMesh.scale.x, mouthWideX, 18, dt);

      // Subtle translucent energy halo during speaking or thinking
      const targetHaloOpacity = activeSpeaking
        ? 0.22 + smoothLevel * 0.42
        : s.mood === 'thinking'
          ? 0.25
          : 0;
      haloMat.opacity = THREE.MathUtils.damp(haloMat.opacity, targetHaloOpacity, 10, dt);
      const haloScale = 1 + smoothLevel * 0.18 + (s.mood === 'thinking' ? Math.sin(elapsed * 5) * 0.05 : 0);
      haloMesh.scale.setScalar(haloScale);
      haloMesh.rotation.z += dt * (s.mood === 'thinking' ? 2.4 : 0.8);

      renderer.render(scene, camera);

      if (isSoftwareWebGL) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      window.removeEventListener('pointermove', handlePointerMove);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      disposables.forEach((d) => d.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [size]);

  const handleClick = () => {
    stateRef.current.pokeBoost = 1.0;
    stateRef.current.spinBoost += Math.PI * 2;
    soundEngine.playMascotChirp();
    onPoke?.();
  };

  if (!interactive) {
    return (
      <span
        aria-hidden="true"
        className={`relative shrink-0 inline-flex items-center justify-center rounded-full select-none ${className}`}
        style={{ width: size, height: size }}
      >
        <span
          ref={mountRef}
          className="w-full h-full pointer-events-none block"
          style={{ width: size, height: size }}
        />
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Interact with Koji 3D mascot"
      title="Tap Koji mascot"
      className={`relative shrink-0 inline-flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ADE80] cursor-pointer select-none ${className}`}
      style={{ width: size, height: size }}
    >
      <div
        ref={mountRef}
        className="w-full h-full pointer-events-none"
        style={{ width: size, height: size }}
      />
    </button>
  );
}
