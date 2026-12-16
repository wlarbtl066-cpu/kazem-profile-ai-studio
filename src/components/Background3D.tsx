import { useEffect, useRef } from 'react';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface ProjectedPoint {
  x: number;
  y: number;
  z: number;
  scale: number;
}

interface PolyhedronShape {
  cx: number;
  cy: number;
  cz: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  vrx: number;
  vry: number;
  vrz: number;
  size: number;
  vertices: Vec3[];
  edges: [number, number][];
  faces: number[][];
  opacity: number;
  tint: 'sapphire' | 'platinum';
}

interface FloatingParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  radius: number;
  alpha: number;
  phase: number;
}

function createOctahedron(): {
  vertices: Vec3[];
  edges: [number, number][];
  faces: number[][];
} {
  const vertices: Vec3[] = [
    { x: 0, y: 1, z: 0 },
    { x: 1, y: 0, z: 0 },
    { x: 0, y: 0, z: 1 },
    { x: -1, y: 0, z: 0 },
    { x: 0, y: 0, z: -1 },
    { x: 0, y: -1, z: 0 },
  ];
  const edges: [number, number][] = [
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [5, 1],
    [5, 2],
    [5, 3],
    [5, 4],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 1],
  ];
  const faces: number[][] = [
    [0, 1, 2],
    [0, 2, 3],
    [0, 3, 4],
    [0, 4, 1],
    [5, 2, 1],
    [5, 3, 2],
    [5, 4, 3],
    [5, 1, 4],
  ];
  return { vertices, edges, faces };
}

function createIcosahedron(): {
  vertices: Vec3[];
  edges: [number, number][];
  faces: number[][];
} {
  const t = (1 + Math.sqrt(5)) / 2;
  const raw: [number, number, number][] = [
    [-1, t, 0],
    [1, t, 0],
    [-1, -t, 0],
    [1, -t, 0],
    [0, -1, t],
    [0, 1, t],
    [0, -1, -t],
    [0, 1, -t],
    [t, 0, -1],
    [t, 0, 1],
    [-t, 0, -1],
    [-t, 0, 1],
  ];
  const vertices = raw.map(([x, y, z]) => {
    const len = Math.hypot(x, y, z);
    return { x: x / len, y: y / len, z: z / len };
  });
  const faces: number[][] = [
    [0, 11, 5],
    [0, 5, 1],
    [0, 1, 7],
    [0, 7, 10],
    [0, 10, 11],
    [1, 5, 9],
    [5, 11, 4],
    [11, 10, 2],
    [10, 7, 6],
    [7, 1, 8],
    [3, 9, 4],
    [3, 4, 2],
    [3, 2, 6],
    [3, 6, 8],
    [3, 8, 9],
    [4, 9, 5],
    [2, 4, 11],
    [6, 2, 10],
    [8, 6, 7],
    [9, 8, 1],
  ];

  const edgeSet = new Set<string>();
  const edges: [number, number][] = [];
  for (const [a, b, c] of faces) {
    const pairs: [number, number][] = [
      [a, b],
      [b, c],
      [c, a],
    ];
    for (const [u, v] of pairs) {
      const key = u < v ? `${u}-${v}` : `${v}-${u}`;
      if (!edgeSet.has(key)) {
        edgeSet.add(key);
        edges.push([u, v]);
      }
    }
  }

  return { vertices, edges, faces };
}

function createCubeFrame(): {
  vertices: Vec3[];
  edges: [number, number][];
  faces: number[][];
} {
  const s = 0.65;
  const vertices: Vec3[] = [
    { x: -s, y: -s, z: -s },
    { x: s, y: -s, z: -s },
    { x: s, y: s, z: -s },
    { x: -s, y: s, z: -s },
    { x: -s, y: -s, z: s },
    { x: s, y: -s, z: s },
    { x: s, y: s, z: s },
    { x: -s, y: s, z: s },
  ];
  const edges: [number, number][] = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
    [4, 5],
    [5, 6],
    [6, 7],
    [7, 4],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
  ];
  const faces: number[][] = [
    [0, 1, 2, 3],
    [4, 5, 6, 7],
    [0, 1, 5, 4],
    [2, 3, 7, 6],
    [0, 3, 7, 4],
    [1, 2, 6, 5],
  ];
  return { vertices, edges, faces };
}

function rotatePoint(p: Vec3, rx: number, ry: number, rz: number): Vec3 {
  // Rotate X
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y1 = p.y * cosX - p.z * sinX;
  const z1 = p.y * sinX + p.z * cosX;

  // Rotate Y
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x2 = p.x * cosY + z1 * sinY;
  const z2 = -p.x * sinY + z1 * cosY;

  // Rotate Z
  const cosZ = Math.cos(rz);
  const sinZ = Math.sin(rz);
  const x3 = x2 * cosZ - y1 * sinZ;
  const y3 = x2 * sinZ + y1 * cosZ;

  return { x: x3, y: y3, z: z2 };
}

export function Background3D() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const octa = createOctahedron();
    const icosa = createIcosahedron();
    const cube = createCubeFrame();

    const shapes: PolyhedronShape[] = [
      {
        cx: -0.34,
        cy: -0.24,
        cz: 260,
        vx: 0.00008,
        vy: 0.00005,
        vz: 0.00004,
        rx: 0.4,
        ry: 0.7,
        rz: 0.2,
        vrx: 0.0014,
        vry: 0.0021,
        vrz: 0.0008,
        size: 108,
        ...icosa,
        opacity: 0.34,
        tint: 'sapphire',
      },
      {
        cx: 0.36,
        cy: 0.22,
        cz: 200,
        vx: -0.00007,
        vy: -0.00006,
        vz: 0.00003,
        rx: 1.1,
        ry: 0.3,
        rz: 0.8,
        vrx: -0.0018,
        vry: 0.0015,
        vrz: 0.0011,
        size: 92,
        ...octa,
        opacity: 0.3,
        tint: 'platinum',
      },
      {
        cx: 0.3,
        cy: -0.32,
        cz: 420,
        vx: -0.00004,
        vy: 0.00006,
        vz: -0.00003,
        rx: 0.6,
        ry: 1.3,
        rz: 0.4,
        vrx: 0.0011,
        vry: -0.0016,
        vrz: 0.0009,
        size: 74,
        ...cube,
        opacity: 0.22,
        tint: 'sapphire',
      },
      {
        cx: -0.32,
        cy: 0.3,
        cz: 380,
        vx: 0.00005,
        vy: -0.00005,
        vz: 0.00002,
        rx: 2.0,
        ry: 0.4,
        rz: 1.2,
        vrx: -0.0012,
        vry: -0.0017,
        vrz: 0.0007,
        size: 68,
        ...icosa,
        opacity: 0.22,
        tint: 'platinum',
      },
      {
        cx: 0.02,
        cy: -0.38,
        cz: 520,
        vx: 0.00003,
        vy: 0.00004,
        vz: -0.00002,
        rx: 0.2,
        ry: 0.9,
        rz: 0.5,
        vrx: 0.0009,
        vry: 0.0013,
        vrz: -0.0006,
        size: 56,
        ...octa,
        opacity: 0.18,
        tint: 'sapphire',
      },
    ];

    const particleCount = width < 640 ? 52 : 88;
    const particles: FloatingParticle[] = Array.from(
      { length: particleCount },
      (_, i) => ({
        x: (Math.random() - 0.5) * 1800,
        y: (Math.random() - 0.5) * 1200,
        z: Math.random() * 900 + 60,
        vx: (Math.random() - 0.5) * 0.14,
        vy: (Math.random() - 0.5) * 0.12 - 0.04,
        vz: (Math.random() - 0.5) * 0.18,
        radius: 0.9 + (i % 4) * 0.45,
        alpha: 0.2 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
      }),
    );

    let pointerTargetX = 0;
    let pointerTargetY = 0;
    let pointerX = 0;
    let pointerY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (width === 0 || height === 0) return;
      pointerTargetX = (e.clientX / width - 0.5) * 2;
      pointerTargetY = (e.clientY / height - 0.5) * 2;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('resize', resize);

    let rafId = 0;
    let lastTime = performance.now();

    const drawScene = (now: number) => {
      const rawDt = now - lastTime;
      lastTime = now;
      const dt = Math.min(rawDt, 48) / 16.6667;

      // Smooth damped pointer parallax
      const lerp = 1 - Math.exp(-0.045 * dt);
      pointerX += (pointerTargetX - pointerX) * lerp;
      pointerY += (pointerTargetY - pointerY) * lerp;

      // 1. Deep nocturnal obsidian gradient backdrop
      const bgGrad = ctx.createRadialGradient(
        width * (0.5 + pointerX * 0.04),
        height * (0.38 + pointerY * 0.04),
        20,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.85,
      );
      bgGrad.addColorStop(0, '#0D1426');
      bgGrad.addColorStop(0.5, '#080C16');
      bgGrad.addColorStop(1, '#05070C');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle atmospheric aurora glows (restrained, calm sapphire & slate)
      const glow1 = ctx.createRadialGradient(
        width * (0.28 - pointerX * 0.03),
        height * (0.28 - pointerY * 0.03),
        0,
        width * 0.28,
        height * 0.28,
        Math.max(width, height) * 0.45,
      );
      glow1.addColorStop(0, 'rgba(56, 132, 232, 0.09)');
      glow1.addColorStop(1, 'rgba(56, 132, 232, 0)');
      ctx.fillStyle = glow1;
      ctx.fillRect(0, 0, width, height);

      const glow2 = ctx.createRadialGradient(
        width * (0.76 + pointerX * 0.03),
        height * (0.74 + pointerY * 0.03),
        0,
        width * 0.76,
        height * 0.74,
        Math.max(width, height) * 0.42,
      );
      glow2.addColorStop(0, 'rgba(100, 145, 210, 0.07)');
      glow2.addColorStop(1, 'rgba(100, 145, 210, 0)');
      ctx.fillStyle = glow2;
      ctx.fillRect(0, 0, width, height);

      const fov = 620;
      const halfW = width * 0.5;
      const halfH = height * 0.5;
      const camOffsetX = pointerX * 42;
      const camOffsetY = pointerY * 32;

      // 2. Floating 3D particles
      const timeSec = now * 0.001;
      const projectedParticles: { x: number; y: number; z: number; alpha: number; r: number }[] = [];

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!prefersReducedMotion) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.z += p.vz * dt;

          if (p.x > 950) p.x = -950;
          if (p.x < -950) p.x = 950;
          if (p.y > 650) p.y = -650;
          if (p.y < -650) p.y = 650;
          if (p.z > 960) p.z = 60;
          if (p.z < 60) p.z = 960;
        }

        const pz = p.z;
        const scale = fov / (fov + pz);
        const sx = halfW + (p.x - camOffsetX * (1 - pz / 1100)) * scale;
        const sy = halfH + (p.y - camOffsetY * (1 - pz / 1100)) * scale;

        if (sx < -40 || sx > width + 40 || sy < -40 || sy > height + 40) {
          continue;
        }

        const depthFade = Math.max(0.08, Math.min(1, 1 - pz / 1000));
        const pulse = prefersReducedMotion
          ? 1
          : 0.78 + 0.22 * Math.sin(timeSec * 0.9 + p.phase);
        const alpha = p.alpha * depthFade * pulse;
        const r = Math.max(0.5, p.radius * scale * 1.4);

        projectedParticles.push({ x: sx, y: sy, z: pz, alpha, r });

        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(198, 220, 255, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      // Subtle proximity filaments between calm foreground particles
      ctx.lineWidth = 0.6;
      for (let i = 0; i < projectedParticles.length; i++) {
        const a = projectedParticles[i];
        if (a.z > 550) continue;
        for (let j = i + 1; j < projectedParticles.length; j++) {
          const b = projectedParticles[j];
          if (b.z > 550) continue;
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 120 * 120) {
            const dist = Math.sqrt(distSq);
            const lineAlpha = (1 - dist / 120) * 0.085;
            ctx.strokeStyle = `rgba(148, 188, 245, ${lineAlpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // 3. Depth-sorted 3D geometric polyhedra
      const responsiveScale = Math.max(0.58, Math.min(1.1, Math.min(width, height) / 860));

      const sortedShapes = [...shapes].sort((a, b) => b.cz - a.cz);

      for (const shape of sortedShapes) {
        if (!prefersReducedMotion) {
          shape.rx += shape.vrx * dt;
          shape.ry += shape.vry * dt;
          shape.rz += shape.vrz * dt;
        }

        const driftX = prefersReducedMotion
          ? 0
          : Math.sin(timeSec * 0.28 + shape.cx * 5) * 14;
        const driftY = prefersReducedMotion
          ? 0
          : Math.cos(timeSec * 0.24 + shape.cy * 5) * 12;

        const worldX = shape.cx * Math.min(width, 1320) + driftX - camOffsetX * (620 / (620 + shape.cz));
        const worldY = shape.cy * Math.min(height, 880) + driftY - camOffsetY * (620 / (620 + shape.cz));
        const worldZ = shape.cz;
        const s = shape.size * responsiveScale;

        const transformed: ProjectedPoint[] = shape.vertices.map((v) => {
          const r = rotatePoint(v, shape.rx, shape.ry, shape.rz);
          const vx = worldX + r.x * s;
          const vy = worldY + r.y * s;
          const vz = worldZ + r.z * s;
          const scale = fov / (fov + vz);
          return {
            x: halfW + vx * scale,
            y: halfH + vy * scale,
            z: vz,
            scale,
          };
        });

        const baseRgb =
          shape.tint === 'sapphire' ? '91, 156, 246' : '186, 206, 232';

        // Translucent 3D faces sorted back-to-front
        const sortedFaces = shape.faces
          .map((face) => {
            const avgZ =
              face.reduce((acc, idx) => acc + transformed[idx].z, 0) /
              face.length;
            return { face, avgZ };
          })
          .sort((a, b) => b.avgZ - a.avgZ);

        for (const { face, avgZ } of sortedFaces) {
          const depthFactor = Math.max(0.2, Math.min(1, 1 - (avgZ - 120) / 550));
          const faceAlpha = shape.opacity * 0.14 * depthFactor;
          ctx.beginPath();
          ctx.moveTo(transformed[face[0]].x, transformed[face[0]].y);
          for (let k = 1; k < face.length; k++) {
            ctx.lineTo(transformed[face[k]].x, transformed[face[k]].y);
          }
          ctx.closePath();
          ctx.fillStyle = `rgba(${baseRgb}, ${faceAlpha.toFixed(3)})`;
          ctx.fill();
        }

        // Crisp 3D wireframe edges
        ctx.lineWidth = 0.9;
        for (const [u, v] of shape.edges) {
          const p1 = transformed[u];
          const p2 = transformed[v];
          const avgZ = (p1.z + p2.z) * 0.5;
          const depthFactor = Math.max(0.25, Math.min(1, 1 - (avgZ - 100) / 560));
          const edgeAlpha = shape.opacity * 0.85 * depthFactor;
          ctx.strokeStyle = `rgba(${baseRgb}, ${edgeAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }

        // Subtle luminous vertices
        for (const pt of transformed) {
          const depthFactor = Math.max(0.25, Math.min(1, 1 - (pt.z - 100) / 560));
          const vertAlpha = shape.opacity * 1.15 * depthFactor;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 1.4 * pt.scale + 0.4, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(226, 236, 250, ${Math.min(0.6, vertAlpha).toFixed(3)})`;
          ctx.fill();
        }
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(drawScene);
      }
    };

    rafId = requestAnimationFrame(drawScene);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full"
    />
  );
}
