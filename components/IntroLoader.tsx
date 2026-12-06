"use client";

import { useEffect, useState } from "react";

export default function IntroLoader() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;
    setVisible(true);
    const timeout = window.setTimeout(() => setVisible(false), 760);
    return () => window.clearTimeout(timeout);
  }, []);

  if (!visible) return null;

  return (
    <div className="veter-intro" role="status" aria-label="Loading VETER">
      <div className="veter-intro-scene" aria-hidden="true">
        <div className="veter-intro-ring veter-intro-ring-a" />
        <div className="veter-intro-ring veter-intro-ring-b" />
        <div className="veter-intro-cube">
          <span className="veter-cube-face veter-cube-front">V</span>
          <span className="veter-cube-face veter-cube-back">V</span>
          <span className="veter-cube-face veter-cube-right">.</span>
          <span className="veter-cube-face veter-cube-left">V</span>
          <span className="veter-cube-face veter-cube-top">+</span>
          <span className="veter-cube-face veter-cube-bottom">V</span>
        </div>
      </div>
      <p className="veter-intro-wordmark">VETER<span>.</span></p>
      <p className="veter-intro-caption">INDEPENDENT TECHNOLOGY ECOSYSTEM</p>
      <div className="veter-intro-progress"><span /></div>
    </div>
  );
}
