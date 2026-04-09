import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Sequence,
  Easing,
} from "remotion";

// ─── Helpers ────────────────────────────────────────────────────────────────

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function useSpring(frame: number, fps: number, delay = 0, stiffness = 120) {
  return spring({ frame: frame - delay, fps, config: { stiffness, damping: 14, mass: 1 } });
}

// ─── Colour palette ─────────────────────────────────────────────────────────

const BG_DARK = "#0d0d1a";
const ACCENT = "#7c5cfc";
const ACCENT2 = "#c084fc";
const WHITE = "#ffffff";
const GREY = "#9ca3af";

// ─── Animated gradient blob ─────────────────────────────────────────────────

const Blob: React.FC<{ cx: number; cy: number; r: number; color: string; phase: number }> = ({
  cx,
  cy,
  r,
  color,
  phase,
}) => {
  const frame = useCurrentFrame();
  const x = cx + Math.sin((frame + phase) / 60) * 40;
  const y = cy + Math.cos((frame + phase) / 80) * 30;
  return (
    <circle
      cx={x}
      cy={y}
      r={r}
      fill={color}
      opacity={0.35}
      style={{ filter: "blur(60px)" }}
    />
  );
};

// ─── Scene 1 – Hero title (0–90 frames) ─────────────────────────────────────

const HeroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleScale = useSpring(frame, fps, 5, 150);
  const titleOpacity = interpolate(frame, [5, 25], [0, 1], { extrapolateRight: "clamp" });

  const subtitleY = interpolate(frame, [20, 50], [30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const subtitleOpacity = interpolate(frame, [20, 50], [0, 1], { extrapolateRight: "clamp" });

  const badgeOpacity = interpolate(frame, [40, 65], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, justifyContent: "center", alignItems: "center" }}>
      {/* Background blobs */}
      <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <Blob cx={200} cy={200} r={280} color={ACCENT} phase={0} />
        <Blob cx={1080} cy={520} r={260} color={ACCENT2} phase={120} />
      </svg>

      {/* Subtle grid */}
      <svg
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.04 }}
      >
        {Array.from({ length: 20 }, (_, i) => (
          <line
            key={`h${i}`}
            x1={0}
            y1={(720 / 20) * i}
            x2={1280}
            y2={(720 / 20) * i}
            stroke={WHITE}
            strokeWidth={1}
          />
        ))}
        {Array.from({ length: 28 }, (_, i) => (
          <line
            key={`v${i}`}
            x1={(1280 / 28) * i}
            y1={0}
            x2={(1280 / 28) * i}
            y2={720}
            stroke={WHITE}
            strokeWidth={1}
          />
        ))}
      </svg>

      {/* Badge */}
      <div
        style={{
          opacity: badgeOpacity,
          background: "rgba(124,92,252,0.2)",
          border: "1px solid rgba(124,92,252,0.5)",
          borderRadius: 20,
          padding: "6px 18px",
          marginBottom: 24,
          fontFamily: "sans-serif",
          fontSize: 14,
          color: ACCENT2,
          letterSpacing: 2,
          textTransform: "uppercase",
        }}
      >
        ✦ AI-Powered
      </div>

      {/* Title */}
      <div
        style={{
          fontFamily: "sans-serif",
          fontWeight: 900,
          fontSize: 80,
          color: WHITE,
          lineHeight: 1.1,
          textAlign: "center",
          transform: `scale(${lerp(0.8, 1, titleScale)})`,
          opacity: titleOpacity,
          letterSpacing: -2,
          textShadow: "0 0 80px rgba(124,92,252,0.6)",
        }}
      >
        AI Video
        <br />
        <span
          style={{
            background: `linear-gradient(90deg, ${ACCENT}, ${ACCENT2})`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Generator
        </span>
      </div>

      {/* Subtitle */}
      <div
        style={{
          fontFamily: "sans-serif",
          fontSize: 22,
          color: GREY,
          marginTop: 20,
          textAlign: "center",
          transform: `translateY(${subtitleY}px)`,
          opacity: subtitleOpacity,
        }}
      >
        Create stunning videos from text — powered by RunwayML & Stability AI
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 2 – Feature cards (90–210 frames) ────────────────────────────────

const features = [
  { icon: "✍️", title: "Text to Video", desc: "Describe your vision, let AI bring it to life" },
  { icon: "⚡", title: "Multiple Providers", desc: "RunwayML Gen-3 · Stability AI · Pika" },
  { icon: "🎬", title: "HD Quality", desc: "16:9, 9:16, or 1:1 — up to 10 seconds" },
];

const FeatureCard: React.FC<{ icon: string; title: string; desc: string; delay: number }> = ({
  icon,
  title,
  desc,
  delay,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const s = useSpring(frame, fps, delay, 100);
  const opacity = interpolate(frame, [delay, delay + 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 20,
        padding: "32px 28px",
        width: 280,
        transform: `translateY(${lerp(40, 0, s)}px)`,
        opacity,
        backdropFilter: "blur(10px)",
      }}
    >
      <div style={{ fontSize: 40, marginBottom: 14 }}>{icon}</div>
      <div
        style={{ fontFamily: "sans-serif", fontWeight: 700, fontSize: 20, color: WHITE, marginBottom: 8 }}
      >
        {title}
      </div>
      <div style={{ fontFamily: "sans-serif", fontSize: 15, color: GREY, lineHeight: 1.5 }}>
        {desc}
      </div>
    </div>
  );
};

const FeaturesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const headingOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });
  const headingY = interpolate(frame, [0, 20], [20, 0], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: BG_DARK, justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
      <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <Blob cx={640} cy={100} r={300} color={ACCENT} phase={60} />
        <Blob cx={900} cy={600} r={200} color={ACCENT2} phase={200} />
      </svg>

      <div
        style={{
          fontFamily: "sans-serif",
          fontWeight: 800,
          fontSize: 44,
          color: WHITE,
          marginBottom: 48,
          opacity: headingOpacity,
          transform: `translateY(${headingY}px)`,
          textAlign: "center",
        }}
      >
        Everything you need to
        <span style={{ color: ACCENT2 }}> create</span>
      </div>

      <div style={{ display: "flex", gap: 28 }}>
        {features.map((f, i) => (
          <FeatureCard key={f.title} {...f} delay={i * 15} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 3 – Closing CTA (210–300 frames) ─────────────────────────────────

const CTAScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const s = useSpring(frame, fps, 5, 120);
  const opacityIn = interpolate(frame, [5, 30], [0, 1], { extrapolateRight: "clamp" });

  // pulsing glow
  const glowOpacity = 0.5 + 0.5 * Math.sin(frame / 15);

  const tagOpacity = interpolate(frame, [30, 50], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at center, #1a0e3a 0%, ${BG_DARK} 70%)`,
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
      }}
    >
      {/* Rings */}
      {[320, 240, 160].map((r, i) => (
        <div
          key={r}
          style={{
            position: "absolute",
            width: r * 2,
            height: r * 2,
            borderRadius: "50%",
            border: `1px solid rgba(124,92,252,${0.08 + i * 0.06})`,
          }}
        />
      ))}

      {/* Icon circle */}
      <div
        style={{
          width: 100,
          height: 100,
          borderRadius: "50%",
          background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT2})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 44,
          marginBottom: 32,
          boxShadow: `0 0 ${60 * glowOpacity}px rgba(124,92,252,${glowOpacity * 0.8})`,
          transform: `scale(${lerp(0.6, 1, s)})`,
          opacity: opacityIn,
        }}
      >
        🎬
      </div>

      <div
        style={{
          fontFamily: "sans-serif",
          fontWeight: 900,
          fontSize: 60,
          color: WHITE,
          textAlign: "center",
          transform: `scale(${lerp(0.85, 1, s)})`,
          opacity: opacityIn,
          letterSpacing: -1,
        }}
      >
        Start Creating
        <br />
        <span
          style={{
            background: `linear-gradient(90deg, ${ACCENT}, ${ACCENT2})`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Today
        </span>
      </div>

      <div
        style={{
          fontFamily: "sans-serif",
          fontSize: 18,
          color: GREY,
          marginTop: 20,
          opacity: tagOpacity,
        }}
      >
        Available on iOS · AIVideoGenerator
      </div>
    </AbsoluteFill>
  );
};

// ─── Root composition ────────────────────────────────────────────────────────

export const AIVideoPromo: React.FC = () => {
  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={90}>
        <HeroScene />
      </Sequence>
      <Sequence from={90} durationInFrames={120}>
        <FeaturesScene />
      </Sequence>
      <Sequence from={210} durationInFrames={90}>
        <CTAScene />
      </Sequence>
    </AbsoluteFill>
  );
};
