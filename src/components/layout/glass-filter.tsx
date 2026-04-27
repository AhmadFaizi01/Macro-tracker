"use client";

import { useSettingsStore } from "@/store/settings";

export function GlassFilter() {
  const theme = useSettingsStore(s => s.theme);
  if (theme !== "glass") return null;
  return (
    <svg style={{ position:"fixed", width:0, height:0, overflow:"hidden" }} aria-hidden="true">
      <defs>
        <filter id="lg-turbulence" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.018 0.013" numOctaves="3" seed="4" result="noise">
            <animate attributeName="baseFrequency"
              values="0.018 0.013;0.024 0.017;0.019 0.014;0.018 0.013"
              dur="14s" repeatCount="indefinite"/>
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="10" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
      </defs>
    </svg>
  );
}
