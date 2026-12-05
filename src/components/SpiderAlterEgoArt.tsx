import { useEffect, useRef } from 'react';

interface SpiderAlterEgoArtProps {
  glowX?: number;
  glowY?: number;
  active?: boolean;
}

interface BoltSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  alpha: number;
}

function generateBolt(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  displace: number,
  depth: number,
  out: BoltSegment[]
) {
  if (depth === 0) {
    out.push({ x1, y1, x2, y2, width: 1.5, alpha: 0.9 });
    return;
  }
  const midX = (x1 + x2) / 2 + (Math.random() - 0.5) * displace;
  const midY = (y1 + y2) / 2 + (Math.random() - 0.5) * displace;
  generateBolt(x1, y1, midX, midY, displace * 0.55, depth - 1, out);
  generateBolt(midX, midY, x2, y2, displace * 0.55, depth - 1, out);

  if (depth === 2 && Math.random() > 0.45) {
    const branchX = midX + (Math.random() - 0.5) * 48;
    const branchY = midY + (Math.random() - 0.35) * 48;
    out.push({
      x1: midX,
      y1: midY,
      x2: branchX,
      y2: branchY,
      width: 0.75,
      alpha: 0.55,
    });
  }
}

export function SpiderAlterEgoArt({
  glowX = 50,
  glowY = 42,
  active = true,
}: SpiderAlterEgoArtProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glowRef = useRef({ x: glowX, y: glowY, active });

  useEffect(() => {
    glowRef.current = { x: glowX, y: glowY, active };
  }, [glowX, glowY, active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 480;
    const H = 600;
    canvas.width = W;
    canvas.height = H;

    // Prebuild hexagonal carbon-weave fabric tile for realistic 3D suit micro-texture
    const tile = document.createElement('canvas');
    tile.width = 12;
    tile.height = 20;
    const tctx = tile.getContext('2d');
    if (tctx) {
      tctx.strokeStyle = 'rgba(0,0,0,0.38)';
      tctx.lineWidth = 1;
      tctx.beginPath();
      tctx.moveTo(6, 0);
      tctx.lineTo(12, 3.5);
      tctx.lineTo(12, 10.5);
      tctx.lineTo(6, 14);
      tctx.lineTo(0, 10.5);
      tctx.lineTo(0, 3.5);
      tctx.closePath();
      tctx.stroke();

      tctx.strokeStyle = 'rgba(255,255,255,0.06)';
      tctx.lineWidth = 0.6;
      tctx.beginPath();
      tctx.moveTo(6, 1.5);
      tctx.lineTo(10.5, 4.2);
      tctx.stroke();
    }
    const hexPattern = ctx.createPattern(tile, 'repeat');

    let animId = 0;
    let tick = 0;
    let bolts: BoltSegment[] = [];
    let nextBoltFrame = 0;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const drawBust = (lx: number, ly: number, t: number) => {
      ctx.clearRect(0, 0, W, H);

      // 1. Deep Obsidian Studio Backdrop
      const bgGrad = ctx.createRadialGradient(W * 0.5, H * 0.36, 20, W * 0.5, H * 0.44, W * 0.85);
      bgGrad.addColorStop(0, '#18223d');
      bgGrad.addColorStop(0.45, '#090d1a');
      bgGrad.addColorStop(1, '#040508');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Interactive 3D studio key-light halo behind head
      const lightX = (lx / 100) * W;
      const lightY = (ly / 100) * H;
      const halo = ctx.createRadialGradient(lightX, lightY, 12, lightX, lightY, 260);
      halo.addColorStop(0, 'rgba(59, 130, 246, 0.25)');
      halo.addColorStop(0.45, 'rgba(220, 38, 38, 0.14)');
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, W, H);

      // Normalized light direction offset for subtle 3D parallax
      const dx = (lx - 50) * 0.22;
      const dy = (ly - 45) * 0.16;

      // 2. 3D Sculpted Shoulders & Torso
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(46, H);
      ctx.bezierCurveTo(64, 430, 118, 368, 190, 344);
      ctx.lineTo(290, 344);
      ctx.bezierCurveTo(362, 368, 416, 430, 434, H);
      ctx.closePath();
      ctx.clip();

      // Matte Obsidian-Navy Tactical Armor Shoulders
      const torsoGrad = ctx.createLinearGradient(60 + dx, 340, 420, H);
      torsoGrad.addColorStop(0, '#1e293b');
      torsoGrad.addColorStop(0.5, '#0b1120');
      torsoGrad.addColorStop(1, '#03050a');
      ctx.fillStyle = torsoGrad;
      ctx.fillRect(40, 330, 400, 280);

      // Crimson Tactical Chest V-Panel with 3D Specular Shading
      ctx.beginPath();
      ctx.moveTo(168, 348);
      ctx.bezierCurveTo(186, 420, 198, 500, 200, H);
      ctx.lineTo(280, H);
      ctx.bezierCurveTo(282, 500, 294, 420, 312, 348);
      ctx.closePath();
      const chestGrad = ctx.createRadialGradient(
        220 + dx * 1.4,
        405 + dy,
        18,
        240,
        450,
        165
      );
      chestGrad.addColorStop(0, '#ef4444');
      chestGrad.addColorStop(0.45, '#991b1b');
      chestGrad.addColorStop(0.85, '#450a0a');
      chestGrad.addColorStop(1, '#1a0305');
      ctx.fillStyle = chestGrad;
      ctx.fill();

      // Pectoral & Collarbone 3D Sculpting Shadows
      ctx.strokeStyle = 'rgba(0,0,0,0.52)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(148, 404);
      ctx.quadraticCurveTo(198, 450, 240, 434);
      ctx.quadraticCurveTo(282, 450, 332, 404);
      ctx.stroke();

      // Apply 3D Honeycomb Micro-Texture
      if (hexPattern) {
        ctx.fillStyle = hexPattern;
        ctx.fillRect(40, 330, 400, 280);
      }

      // Chest Raised Metallic Webbing
      ctx.strokeStyle = 'rgba(10, 8, 12, 0.82)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(240, 346);
      ctx.lineTo(240, H);
      ctx.moveTo(210, 348);
      ctx.lineTo(204, H);
      ctx.moveTo(270, 348);
      ctx.lineTo(276, H);
      for (const yRing of [394, 440, 488, 538]) {
        ctx.moveTo(175, yRing);
        ctx.quadraticCurveTo(240, yRing + 24, 305, yRing);
      }
      ctx.stroke();

      // Tactical Seam Piping
      ctx.strokeStyle = '#07090f';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(168, 348);
      ctx.bezierCurveTo(186, 420, 198, 500, 200, H);
      ctx.moveTo(312, 348);
      ctx.bezierCurveTo(294, 420, 282, 500, 280, H);
      ctx.stroke();

      // Sculpted 3D Metallic Chest Emblem
      ctx.save();
      ctx.translate(240, 466);
      ctx.fillStyle = '#0a0b10';
      ctx.shadowColor = 'rgba(96, 165, 250, 0.35)';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.ellipse(0, 10, 10, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, -14, 6.5, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0a0b10';
      ctx.lineWidth = 3.8;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const legs: [number, number, number, number, number, number][] = [
        [-5, -12, -26, -40, -40, -22],
        [5, -12, 26, -40, 40, -22],
        [-7, -4, -36, -12, -48, 20],
        [7, -4, 36, -12, 48, 20],
        [-7, 6, -34, 28, -42, 62],
        [7, 6, 34, 28, 42, 62],
        [-5, 16, -20, 48, -18, 76],
        [5, 16, 20, 48, 18, 76],
      ];
      for (const [sx, sy, mx, my, ex, ey] of legs) {
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(mx, my);
        ctx.lineTo(ex, ey);
        ctx.stroke();
      }
      ctx.restore();
      ctx.restore();

      // 3. Neck with Anatomical Sternocleidomastoid Shading
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(198, 290);
      ctx.lineTo(188, 356);
      ctx.lineTo(292, 356);
      ctx.lineTo(282, 290);
      ctx.closePath();
      const neckGrad = ctx.createLinearGradient(190, 290, 290, 356);
      neckGrad.addColorStop(0, '#5a0e12');
      neckGrad.addColorStop(0.5, '#7f1d1d');
      neckGrad.addColorStop(1, '#2d0609');
      ctx.fillStyle = neckGrad;
      ctx.fill();
      if (hexPattern) {
        ctx.fillStyle = hexPattern;
        ctx.fill();
      }
      ctx.restore();

      // 4. 3D Sculpted Cranium / Mask
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(240, 88);
      ctx.bezierCurveTo(172, 88, 144, 138, 150, 208);
      ctx.bezierCurveTo(154, 258, 186, 314, 240, 334);
      ctx.bezierCurveTo(294, 314, 326, 258, 330, 208);
      ctx.bezierCurveTo(336, 138, 308, 88, 240, 88);
      ctx.closePath();
      ctx.clip();

      // 3D Volumetric Cranial Sphere Gradient tracking cursor key light
      const headGrad = ctx.createRadialGradient(
        214 + dx * 1.8,
        166 + dy * 1.8,
        14,
        240,
        212,
        152
      );
      headGrad.addColorStop(0, '#ef4444');
      headGrad.addColorStop(0.32, '#b91c1c');
      headGrad.addColorStop(0.68, '#690f13');
      headGrad.addColorStop(1, '#1d0306');
      ctx.fillStyle = headGrad;
      ctx.fillRect(130, 80, 220, 270);

      // Anatomical Brow, Cheekbone, Nose Ridge & Jawline Shadows
      const noseGrad = ctx.createRadialGradient(240 + dx * 0.6, 228, 3, 240, 232, 34);
      noseGrad.addColorStop(0, 'rgba(254, 202, 202, 0.34)');
      noseGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = noseGrad;
      ctx.fillRect(190, 190, 100, 85);

      const chinShadow = ctx.createLinearGradient(240, 260, 240, 338);
      chinShadow.addColorStop(0, 'rgba(0,0,0,0)');
      chinShadow.addColorStop(1, 'rgba(0,0,0,0.58)');
      ctx.fillStyle = chinShadow;
      ctx.fillRect(140, 255, 200, 90);

      // Honeycomb Micro-Texture on Mask
      if (hexPattern) {
        ctx.fillStyle = hexPattern;
        ctx.fillRect(130, 80, 220, 270);
      }

      // Raised 3D Black Titanium Webbing on Mask (with dual highlight + shadow depth)
      const drawMaskWebs = (strokeStyle: string, lineWidth: number, offsetY = 0) => {
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = lineWidth;
        ctx.beginPath();
        // Meridians
        ctx.moveTo(240, 214 + offsetY);
        ctx.lineTo(240, 86 + offsetY);
        ctx.moveTo(240, 214 + offsetY);
        ctx.lineTo(240, 336 + offsetY);

        const meridians: [number, number, number, number][] = [
          [214, 152, 186, 94],
          [266, 152, 294, 94],
          [190, 166, 148, 148],
          [290, 166, 332, 148],
          [190, 204, 146, 204],
          [290, 204, 334, 204],
          [194, 242, 156, 264],
          [286, 242, 324, 264],
          [212, 274, 190, 316],
          [268, 274, 290, 316],
        ];
        for (const [cx, cy, ex, ey] of meridians) {
          ctx.moveTo(240, 214 + offsetY);
          ctx.quadraticCurveTo(cx, cy + offsetY, ex, ey + offsetY);
        }

        // Contoured Cranial Web Rings
        const arcs: [number, number, number, number, number, number][] = [
          [208, 182, 240, 166, 272, 182],
          [184, 154, 240, 130, 296, 154],
          [164, 126, 240, 96, 316, 126],
          [202, 242, 240, 256, 278, 242],
          [178, 268, 240, 290, 302, 268],
          [166, 294, 240, 322, 314, 294],
        ];
        for (const [sx, sy, cx, cy, ex, ey] of arcs) {
          ctx.moveTo(sx, sy + offsetY);
          ctx.quadraticCurveTo(cx, cy + offsetY, ex, ey + offsetY);
        }
        ctx.stroke();
      };

      drawMaskWebs('rgba(255,255,255,0.12)', 2.4, -0.8);
      drawMaskWebs('rgba(10, 6, 9, 0.92)', 2.1, 0.6);
      ctx.restore();

      // 5. Fresnel Rim Light along Head & Shoulders (3D Silhouette Pop)
      ctx.save();
      const rimBlue = ctx.createLinearGradient(340, 95, 270, 360);
      rimBlue.addColorStop(0, 'rgba(147, 197, 253, 0.92)');
      rimBlue.addColorStop(0.55, 'rgba(59, 130, 246, 0.45)');
      rimBlue.addColorStop(1, 'rgba(59, 130, 246, 0)');
      ctx.strokeStyle = rimBlue;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(240, 88);
      ctx.bezierCurveTo(308, 88, 336, 138, 330, 208);
      ctx.bezierCurveTo(326, 258, 294, 314, 240, 334);
      ctx.stroke();

      const rimRed = ctx.createLinearGradient(140, 100, 195, 330);
      rimRed.addColorStop(0, 'rgba(248, 113, 113, 0.72)');
      rimRed.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.strokeStyle = rimRed;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(240, 88);
      ctx.bezierCurveTo(172, 88, 144, 138, 150, 208);
      ctx.bezierCurveTo(154, 258, 186, 314, 224, 330);
      ctx.stroke();
      ctx.restore();

      // 6. 3D Beveled Optical Spider-Man Eye Lenses
      const drawEye = (isRight: boolean) => {
        ctx.save();
        if (isRight) {
          ctx.translate(W, 0);
          ctx.scale(-1, 1);
        }
        // Outer titanium matte frame
        ctx.beginPath();
        ctx.moveTo(158, 180);
        ctx.bezierCurveTo(172, 166, 212, 180, 231, 210);
        ctx.bezierCurveTo(216, 228, 180, 230, 162, 209);
        ctx.bezierCurveTo(155, 200, 154, 186, 158, 180);
        ctx.closePath();
        ctx.fillStyle = '#07090f';
        ctx.fill();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Glowing White Optical Lens with 3D Iris Reflection
        const pulse = 0.88 + Math.sin(t * 0.04) * 0.12;
        ctx.shadowColor = `rgba(147, 197, 253, ${0.65 * pulse})`;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.moveTo(166, 185);
        ctx.bezierCurveTo(176, 177, 205, 188, 221, 209);
        ctx.bezierCurveTo(210, 220, 183, 221, 170, 205);
        ctx.bezierCurveTo(165, 199, 163, 190, 166, 185);
        ctx.closePath();
        const lensGrad = ctx.createRadialGradient(184, 196, 4, 192, 200, 36);
        lensGrad.addColorStop(0, '#ffffff');
        lensGrad.addColorStop(0.65, '#e2e8f0');
        lensGrad.addColorStop(1, '#94a3b8');
        ctx.fillStyle = lensGrad;
        ctx.fill();

        // Crisp optical specular highlight
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(255,255,255,0.95)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(172, 188);
        ctx.quadraticCurveTo(192, 186, 208, 198);
        ctx.stroke();

        ctx.restore();
      };
      drawEye(false);
      drawEye(true);

      // 7. Elegant Animated Electric Lightning Arcs (Active on Hover/Tap)
      if (glowRef.current.active && !reducedMotion) {
        if (t >= nextBoltFrame) {
          bolts = [];
          const anchors: [number, number, number, number][] = [
            [148, 210, 102, 315],
            [332, 210, 378, 315],
            [180, 118, 240, 74],
            [300, 118, 354, 168],
            [124, 372, 74, 460],
            [356, 372, 404, 460],
          ];
          const pickedCount = 2 + Math.floor(Math.random() * 2);
          for (let i = 0; i < pickedCount; i++) {
            const [ax1, ay1, ax2, ay2] = anchors[Math.floor(Math.random() * anchors.length)];
            generateBolt(ax1, ay1, ax2, ay2, 26, 3, bolts);
          }
          nextBoltFrame = t + 6 + Math.floor(Math.random() * 7);
        }

        ctx.save();
        ctx.lineCap = 'round';
        for (const seg of bolts) {
          // Outer electric cobalt aura
          ctx.strokeStyle = `rgba(59, 130, 246, ${seg.alpha * 0.65})`;
          ctx.shadowColor = 'rgba(96, 165, 250, 0.95)';
          ctx.shadowBlur = 14;
          ctx.lineWidth = seg.width * 2.4;
          ctx.beginPath();
          ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
          ctx.stroke();

          // Crisp bright white-blue plasma core
          ctx.strokeStyle = `rgba(239, 246, 255, ${seg.alpha})`;
          ctx.shadowBlur = 4;
          ctx.lineWidth = seg.width * 0.75;
          ctx.beginPath();
          ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
          ctx.stroke();
        }
        ctx.restore();
      }
    };

    const loop = () => {
      tick += 1;
      drawBust(glowRef.current.x, glowRef.current.y, tick);
      animId = requestAnimationFrame(loop);
    };

    if (reducedMotion) {
      drawBust(glowX, glowY, 0);
    } else {
      animId = requestAnimationFrame(loop);
    }

    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#040508]">
      <canvas
        ref={canvasRef}
        className="h-full w-full object-cover"
        aria-label="Potret 3D Realistis Spider-Man dengan Efek Petir"
      />
    </div>
  );
}
