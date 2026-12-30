"use client";

import { useEffect, useState } from "react";

export function festiveYear(date: Date) {
  const month = date.getMonth();
  if (month === 11 && date.getDate() >= 20) return date.getFullYear() + 1;
  if (month === 0 && date.getDate() <= 7) return date.getFullYear();
  return 0;
}

export function FestiveLogo({ size = 40, festive = false }) {
  const [showHat, setShowHat] = useState(festive);
  useEffect(() => { setShowHat(Boolean(festiveYear(new Date()))); }, []);
  return (
    <span style={{ display: "inline-block", position: "relative", width: size, height: size, flexShrink: 0, verticalAlign: "middle" }}>
      <img src="/logo.png" alt="LVN Crest" width={size} height={size} className="object-contain rounded-lg" style={{width:"100%", height:"100%"}} />
      {showHat && (
        <svg aria-hidden="true" viewBox="0 0 76 56" style={{position:"absolute", width:"86%", top:"-42%", left:"-19%", transform:"rotate(-14deg)", filter:"drop-shadow(0 2px 2px #0005)", pointerEvents:"none"}}>
          <path fill="#ae1028" d="M16 40Q30 -10 57 8Q68 15 68 30L60 30L52 21L61 43Z"/>
          <path fill="#ed233a" d="M17 38Q32 -8 57 8Q45 5 45 18L55 38Z"/>
          <path fill="#ff6871" d="M23 31Q32 10 42 10Q33 15 29 29Z"/>
          <path fill="#dde4ee" d="M12 38Q14 33 21 34Q39 29 60 35Q69 36 65 49Q63 54 57 52Q37 48 18 53Q8 54 12 38Z"/>
          <path fill="#fffdf5" d="M12 39Q14 30 22 33Q28 28 35 31Q43 28 49 31Q55 29 60 34Q68 33 65 45Q38 39 12 47Z"/>
          <circle cx="66" cy="30" r="9" fill="#e2e8f0"/><circle cx="65" cy="28" r="7.5" fill="#fffdf5"/>
        </svg>
      )}
    </span>
  );
}
