import React from "react";
import { PALETTE, alpha } from "../theme";

/** Silhueta vetorial do observador (busto azul-petróleo com contorno dourado e halo opcional). */
export const Observer: React.FC<{ size?: number; glow?: number; opacity?: number }> = ({ size = 170, glow = 0, opacity = 1 }) => (
  <div style={{ position: "relative", width: size, height: size, opacity }}>
    {glow > 0 ? (
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "22%",
          width: size * 0.95,
          height: size * 0.95,
          transform: "translate(-50%, -30%)",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${alpha(PALETTE.gold, 0.55 * glow)}, transparent 68%)`,
        }}
      />
    ) : null}
    <svg viewBox="0 0 100 100" width={size} height={size} style={{ position: "absolute", inset: 0 }}>
      <circle cx="50" cy="30" r="17" fill={PALETTE.teal} stroke={alpha(PALETTE.gold, 0.85)} strokeWidth="1.4" />
      <path d="M14 100 C14 70 30 56 50 56 C70 56 86 70 86 100 Z" fill={PALETTE.teal} stroke={alpha(PALETTE.gold, 0.85)} strokeWidth="1.4" />
    </svg>
  </div>
);
