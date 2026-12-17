import { useEffect, useRef } from 'react';
import type { FC } from 'react';
import { MicOff } from 'lucide-react';

/** The four call states from the design, plus the brief connecting phase */
export type CallVisualState = 'connecting' | 'listening' | 'thinking' | 'speaking' | 'error';

interface VoiceOrbProps {
    state: CallVisualState;
    muted: boolean;
    /** Live loudness 0..1 (mic while listening, playback while speaking); polled every frame */
    getLevel: () => number;
    /** Diameter in px of the orb core */
    size: number;
}

type RGB = [number, number, number];

interface OrbPalette {
    bgTop: RGB;
    bgMid: RGB;
    bgDeep: RGB;
    lobeA: RGB;
    lobeB: RGB;
    lobeC: RGB;
    ribbonA: RGB;
    ribbonB: RGB;
    halo: RGB;
    speed: number;
    waveAmp: number;
}

const PALETTES: Record<CallVisualState | 'muted', OrbPalette> = {
    connecting: {
        bgTop: [248, 250, 255],
        bgMid: [214, 226, 248],
        bgDeep: [148, 168, 208],
        lobeA: [147, 197, 253],
        lobeB: [199, 210, 254],
        lobeC: [226, 232, 240],
        ribbonA: [255, 255, 255],
        ribbonB: [147, 197, 253],
        halo: [148, 163, 184],
        speed: 0.7,
        waveAmp: 0.05,
    },
    muted: {
        bgTop: [248, 250, 252],
        bgMid: [220, 226, 236],
        bgDeep: [148, 160, 178],
        lobeA: [203, 213, 225],
        lobeB: [186, 200, 220],
        lobeC: [226, 232, 240],
        ribbonA: [255, 255, 255],
        ribbonB: [203, 213, 225],
        halo: [148, 163, 184],
        speed: 0.25,
        waveAmp: 0.02,
    },
    // iOS 18 Siri / Apple Health living aurora: Periwinkle-Sapphire + Sky Cyan + Warm Coral-Rose
    listening: {
        bgTop: [242, 247, 255],
        bgMid: [168, 196, 255],
        bgDeep: [67, 56, 202],
        lobeA: [79, 70, 229],    // Royal Indigo
        lobeB: [14, 165, 233],   // Radiant Sky Cyan
        lobeC: [251, 113, 133],  // Warm Rose-Coral vitality spark
        ribbonA: [255, 255, 255],
        ribbonB: [125, 211, 252],
        halo: [99, 102, 241],
        speed: 1.15,
        waveAmp: 0.18,
    },
    // Neural Amethyst & Starlight Iris orbital plasma
    thinking: {
        bgTop: [248, 242, 255],
        bgMid: [196, 170, 255],
        bgDeep: [91, 33, 182],
        lobeA: [124, 58, 237],   // Amethyst Violet
        lobeB: [79, 70, 229],    // Deep Indigo
        lobeC: [232, 121, 249],  // Orchid Glow
        ribbonA: [255, 255, 255],
        ribbonB: [216, 180, 254],
        halo: [147, 51, 234],
        speed: 1.75,
        waveAmp: 0.15,
    },
    // Radiant Ocean Azure & Aquamarine liquid soundwaves
    speaking: {
        bgTop: [240, 251, 255],
        bgMid: [135, 212, 255],
        bgDeep: [29, 78, 216],
        lobeA: [37, 99, 235],    // Sapphire Blue
        lobeB: [6, 182, 212],    // Aquamarine Cyan
        lobeC: [129, 140, 248],  // Periwinkle Silk
        ribbonA: [255, 255, 255],
        ribbonB: [186, 230, 253],
        halo: [14, 165, 233],
        speed: 1.45,
        waveAmp: 0.22,
    },
    error: {
        bgTop: [255, 244, 245],
        bgMid: [253, 164, 175],
        bgDeep: [190, 18, 60],
        lobeA: [244, 63, 94],
        lobeB: [251, 146, 60],
        lobeC: [253, 164, 175],
        ribbonA: [255, 255, 255],
        ribbonB: [254, 205, 211],
        halo: [244, 63, 94],
        speed: 0.9,
        waveAmp: 0.07,
    },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpRgb = (a: RGB, b: RGB, t: number): RGB => [
    lerp(a[0], b[0], t),
    lerp(a[1], b[1], t),
    lerp(a[2], b[2], t),
];
const rgba = (c: RGB, a: number) =>
    `rgba(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])}, ${a})`;

const clonePalette = (p: OrbPalette): OrbPalette => ({
    bgTop: [...p.bgTop] as RGB,
    bgMid: [...p.bgMid] as RGB,
    bgDeep: [...p.bgDeep] as RGB,
    lobeA: [...p.lobeA] as RGB,
    lobeB: [...p.lobeB] as RGB,
    lobeC: [...p.lobeC] as RGB,
    ribbonA: [...p.ribbonA] as RGB,
    ribbonB: [...p.ribbonB] as RGB,
    halo: [...p.halo] as RGB,
    speed: p.speed,
    waveAmp: p.waveAmp,
});

const prefersReducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Multi-layered Liquid Aurora Crystal Sphere (iOS 18 Siri / VisionOS inspired).
 * Rendered on a supersampled 2x canvas with zero CSS keyframe dependencies so
 * reduced-motion users get a tranquil static crystal pearl with 0 running animations.
 */
const VoiceOrb: FC<VoiceOrbProps> = ({ state, muted, getLevel, size }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const targetKey = state === 'listening' && muted ? 'muted' : state;
    const paletteRef = useRef<OrbPalette>(clonePalette(PALETTES[targetKey]));
    const phaseRef = useRef(1.15);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let raf = 0;
        let smoothLevel = 0;
        let lastTime = performance.now();
        const reduced = prefersReducedMotion();

        const drawFrame = (now: number) => {
            const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
            lastTime = now;

            const curSize = size;
            const tKey = targetKey;
            const target = PALETTES[tKey];
            const cur = paletteRef.current;

            // Smooth palette interpolation between states
            const blend = reduced ? 1 : Math.min(1, dt * 5.5);
            cur.bgTop = lerpRgb(cur.bgTop, target.bgTop, blend);
            cur.bgMid = lerpRgb(cur.bgMid, target.bgMid, blend);
            cur.bgDeep = lerpRgb(cur.bgDeep, target.bgDeep, blend);
            cur.lobeA = lerpRgb(cur.lobeA, target.lobeA, blend);
            cur.lobeB = lerpRgb(cur.lobeB, target.lobeB, blend);
            cur.lobeC = lerpRgb(cur.lobeC, target.lobeC, blend);
            cur.ribbonA = lerpRgb(cur.ribbonA, target.ribbonA, blend);
            cur.ribbonB = lerpRgb(cur.ribbonB, target.ribbonB, blend);
            cur.halo = lerpRgb(cur.halo, target.halo, blend);
            cur.speed = lerp(cur.speed, target.speed, blend);
            cur.waveAmp = lerp(cur.waveAmp, target.waveAmp, blend);

            const reactive = tKey === 'listening' || tKey === 'speaking';
            const rawLevel = !reduced && reactive ? Math.max(0, Math.min(1, getLevel())) : 0;
            smoothLevel = rawLevel > smoothLevel
                ? smoothLevel + (rawLevel - smoothLevel) * 0.45
                : smoothLevel * 0.9;

            if (!reduced) {
                phaseRef.current += dt * cur.speed * (1 + smoothLevel * 0.85);
            }
            const phase = phaseRef.current;

            const box = Math.round(curSize * 1.3);
            const dpr = Math.min(3, (window.devicePixelRatio || 1) * 1.5);
            const pxBox = Math.round(box * dpr);
            if (canvas.width !== pxBox || canvas.height !== pxBox) {
                canvas.width = pxBox;
                canvas.height = pxBox;
            }

            ctx.save();
            ctx.scale(dpr, dpr);
            ctx.clearRect(0, 0, box, box);

            const cx = box / 2;
            const cy = box / 2;
            const breathe = reduced ? 0 : Math.sin(phase * 1.2) * 0.018;
            const R = (curSize * 0.48) * (1 + breathe + smoothLevel * 0.055);

            // 1. Soft atmospheric outer aura bloom (stays safely inside box)
            const outerR = Math.min(box * 0.495, R * (1.28 + smoothLevel * 0.1));
            const auraGrad = ctx.createRadialGradient(cx, cy + R * 0.05, R * 0.55, cx, cy, outerR);
            auraGrad.addColorStop(0, rgba(cur.halo, 0.34 + smoothLevel * 0.18));
            auraGrad.addColorStop(0.55, rgba(cur.halo, 0.13 + smoothLevel * 0.08));
            auraGrad.addColorStop(1, rgba(cur.halo, 0));
            ctx.fillStyle = auraGrad;
            ctx.beginPath();
            ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
            ctx.fill();

            // Delicate concentric acoustic halo ring for active listening / speaking
            if (tKey === 'listening' || tKey === 'speaking' || tKey === 'thinking') {
                const pulseFrac = reduced ? 0.45 : (phase * 0.38) % 1;
                const ringR = R * (1.04 + pulseFrac * 0.2);
                if (ringR < box * 0.49) {
                    ctx.strokeStyle = rgba(cur.halo, (1 - pulseFrac) * (0.28 + smoothLevel * 0.2));
                    ctx.lineWidth = 1.15;
                    ctx.beginPath();
                    ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
                    ctx.stroke();
                }
            }

            // 2. Clip inside the crystal pearl sphere
            ctx.save();
            ctx.beginPath();
            ctx.arc(cx, cy, R, 0, Math.PI * 2);
            ctx.clip();

            // Base optical pearl-crystal volume gradient
            const baseGrad = ctx.createRadialGradient(
                cx - R * 0.32,
                cy - R * 0.34,
                R * 0.06,
                cx + R * 0.1,
                cy + R * 0.18,
                R * 1.22,
            );
            baseGrad.addColorStop(0, rgba(cur.bgTop, 1));
            baseGrad.addColorStop(0.46, rgba(cur.bgMid, 1));
            baseGrad.addColorStop(1, rgba(cur.bgDeep, 1));
            ctx.fillStyle = baseGrad;
            ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

            // 3. Orbiting multi-lobe internal aurora clouds
            const lobes: { color: RGB; angle: number; dist: number; rad: number; alpha: number }[] = [
                { color: cur.lobeA, angle: phase * 0.9, dist: 0.38, rad: 0.88, alpha: 0.78 },
                { color: cur.lobeB, angle: -phase * 0.75 + 2.1, dist: 0.42, rad: 0.82, alpha: 0.72 },
                { color: cur.lobeC, angle: phase * 1.15 + 4.1, dist: 0.34, rad: 0.74, alpha: 0.68 },
            ];
            for (const lobe of lobes) {
                const lx = cx + Math.cos(lobe.angle) * R * lobe.dist;
                const ly = cy + Math.sin(lobe.angle * 1.15) * R * lobe.dist;
                const lr = R * lobe.rad * (1 + smoothLevel * 0.14);
                const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, lr);
                g.addColorStop(0, rgba(lobe.color, lobe.alpha));
                g.addColorStop(0.55, rgba(lobe.color, lobe.alpha * 0.38));
                g.addColorStop(1, rgba(lobe.color, 0));
                ctx.fillStyle = g;
                ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
            }

            // 4. Three interwoven Siri-style harmonic aurora silk ribbons across the crystal equator
            const amp = R * (cur.waveAmp + smoothLevel * 0.18);
            const ribbons = [
                { freq: 2.1, speedMul: 1.25, offset: 0.4, yShift: -R * 0.02, fillAlpha: 0.24, strokeAlpha: 0.55, color: cur.lobeC },
                { freq: 2.5, speedMul: -1.35, offset: 2.2, yShift: R * 0.05, fillAlpha: 0.26, strokeAlpha: 0.68, color: cur.ribbonB },
                { freq: 1.75, speedMul: 1.05, offset: 4.0, yShift: R * 0.10, fillAlpha: 0.30, strokeAlpha: 0.90, color: cur.ribbonA },
            ];

            for (const rb of ribbons) {
                ctx.beginPath();
                const steps = 36;
                for (let i = 0; i <= steps; i++) {
                    const u = i / steps; // 0..1 across diameter
                    const x = cx - R + u * R * 2;
                    // Taper wave amplitude smoothly near edges of the sphere
                    const envelope = Math.sin(u * Math.PI);
                    const y = cy + rb.yShift
                        + Math.sin(u * Math.PI * rb.freq + phase * rb.speedMul + rb.offset) * amp * envelope
                        + Math.cos(u * Math.PI * (rb.freq * 1.6) - phase * 0.8) * (amp * 0.35) * envelope;
                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                // Crest highlight stroke
                ctx.strokeStyle = rgba(rb.color, rb.strokeAlpha);
                ctx.lineWidth = 1.5;
                ctx.stroke();

                // Soft translucent curtain fill below the ribbon
                ctx.lineTo(cx + R, cy + R);
                ctx.lineTo(cx - R, cy + R);
                ctx.closePath();
                const ribGrad = ctx.createLinearGradient(cx, cy - amp, cx, cy + R);
                ribGrad.addColorStop(0, rgba(rb.color, rb.fillAlpha));
                ribGrad.addColorStop(1, rgba(rb.color, 0.02));
                ctx.fillStyle = ribGrad;
                ctx.fill();
            }

            // Inner starlight core bloom
            const coreX = cx - R * 0.1 + Math.cos(phase * 0.6) * R * 0.08;
            const coreY = cy - R * 0.1 + Math.sin(phase * 0.6) * R * 0.08;
            const coreGrad = ctx.createRadialGradient(coreX, coreY, 0, coreX, coreY, R * 0.52);
            coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0.68)');
            coreGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.16)');
            coreGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = coreGrad;
            ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

            // 5. Optical crystal top-left specular crescent reflection
            ctx.save();
            ctx.translate(cx - R * 0.28, cy - R * 0.34);
            ctx.rotate(-0.52);
            ctx.scale(1, 0.56);
            const specGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.54);
            specGrad.addColorStop(0, 'rgba(255, 255, 255, 0.78)');
            specGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.22)');
            specGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = specGrad;
            ctx.beginPath();
            ctx.arc(0, 0, R * 0.54, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            // Bottom inner caustic glass rim bounce
            const causticGrad = ctx.createRadialGradient(cx, cy + R * 0.86, R * 0.05, cx, cy + R * 0.75, R * 0.72);
            causticGrad.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
            causticGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = causticGrad;
            ctx.fillRect(cx - R, cy, R * 2, R);

            ctx.restore(); // end sphere clip

            // Crisp Fresnel specular outer glass rim
            const rimGrad = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
            rimGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
            rimGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0.32)');
            rimGrad.addColorStop(1, 'rgba(255, 255, 255, 0.62)');
            ctx.strokeStyle = rimGrad;
            ctx.lineWidth = 1.35;
            ctx.beginPath();
            ctx.arc(cx, cy, R - 0.6, 0, Math.PI * 2);
            ctx.stroke();

            ctx.restore();

            if (!reduced) {
                raf = requestAnimationFrame(drawFrame);
            }
        };

        raf = requestAnimationFrame(drawFrame);
        return () => cancelAnimationFrame(raf);
    }, [targetKey, getLevel, size]);

    const quiet = state === 'listening' && muted;
    const boxSize = Math.round(size * 1.3);

    return (
        <div
            className="relative flex items-center justify-center shrink-0 select-none"
            style={{ width: boxSize, height: boxSize }}
            aria-hidden="true"
        >
            <canvas
                ref={canvasRef}
                style={{ width: boxSize, height: boxSize }}
                className="block"
            />
            {quiet && (
                <span className="pointer-events-none absolute rounded-full bg-white/85 p-2 text-ink-600 shadow-raised ring-1 ring-inset ring-ink-200/80 backdrop-blur-sm">
                    <MicOff size={Math.max(16, Math.round(size * 0.2))} strokeWidth={2.1} />
                </span>
            )}
        </div>
    );
};

export default VoiceOrb;
