// Fixed full-screen background of scattered Expo purple marker images
// Server component — no JS needed

const MARKERS = [
  // Row 1
  { x: 40,   y: 80,   r: -18, s: 1.0  },
  { x: 310,  y: 30,   r: 12,  s: 0.88 },
  { x: 590,  y: 105,  r: -5,  s: 1.05 },
  { x: 870,  y: 48,   r: 22,  s: 0.85 },
  { x: 1110, y: 88,   r: -14, s: 0.95 },
  { x: 1360, y: 38,   r: 8,   s: 1.0  },
  // Row 2
  { x: 160,  y: 320,  r: 20,  s: 0.9  },
  { x: 450,  y: 270,  r: -25, s: 1.05 },
  { x: 710,  y: 355,  r: 15,  s: 0.85 },
  { x: 990,  y: 290,  r: -8,  s: 1.0  },
  { x: 1230, y: 340,  r: 18,  s: 0.9  },
  // Row 3
  { x: 55,   y: 550,  r: -10, s: 1.0  },
  { x: 340,  y: 510,  r: 28,  s: 0.9  },
  { x: 610,  y: 590,  r: -20, s: 1.05 },
  { x: 860,  y: 530,  r: 10,  s: 0.85 },
  { x: 1140, y: 570,  r: -22, s: 1.0  },
  { x: 1385, y: 518,  r: 16,  s: 0.9  },
  // Row 4
  { x: 195,  y: 790,  r: 15,  s: 0.95 },
  { x: 475,  y: 750,  r: -18, s: 1.0  },
  { x: 735,  y: 815,  r: 8,   s: 0.9  },
  { x: 1005, y: 760,  r: -12, s: 1.05 },
  { x: 1265, y: 800,  r: 25,  s: 0.85 },
  // Row 5
  { x: 75,   y: 1020, r: -22, s: 1.0  },
  { x: 365,  y: 980,  r: 18,  s: 0.9  },
  { x: 645,  y: 1050, r: -8,  s: 1.0  },
  { x: 905,  y: 1000, r: 22,  s: 0.95 },
  { x: 1165, y: 1042, r: -15, s: 1.05 },
  { x: 1400, y: 992,  r: 10,  s: 0.85 },
  // Row 6
  { x: 155,  y: 1250, r: 20,  s: 0.9  },
  { x: 425,  y: 1198, r: -12, s: 1.0  },
  { x: 685,  y: 1282, r: 15,  s: 0.95 },
  { x: 945,  y: 1232, r: -25, s: 1.0  },
  { x: 1205, y: 1270, r: 8,   s: 0.9  },
  // Row 7
  { x: 48,   y: 1480, r: -16, s: 1.0  },
  { x: 315,  y: 1440, r: 22,  s: 0.95 },
  { x: 575,  y: 1512, r: -10, s: 1.0  },
  { x: 835,  y: 1460, r: 18,  s: 0.9  },
  { x: 1095, y: 1502, r: -20, s: 1.05 },
  { x: 1355, y: 1448, r: 12,  s: 0.85 },
  // Row 8
  { x: 188,  y: 1722, r: 25,  s: 0.9  },
  { x: 458,  y: 1680, r: -15, s: 1.0  },
  { x: 718,  y: 1752, r: 8,   s: 0.95 },
  { x: 988,  y: 1702, r: -22, s: 1.0  },
  { x: 1248, y: 1742, r: 18,  s: 0.9  },
  // Row 9
  { x: 68,   y: 1952, r: -8,  s: 1.0  },
  { x: 338,  y: 1910, r: 20,  s: 0.95 },
  { x: 598,  y: 1982, r: -18, s: 1.0  },
  { x: 868,  y: 1930, r: 12,  s: 0.9  },
  { x: 1128, y: 1972, r: -25, s: 1.0  },
  { x: 1388, y: 1920, r: 15,  s: 0.85 },
];

export function MarkerBackground() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 0,
      }}
    >
      {MARKERS.map((m, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: m.x,
            top: m.y,
            transform: `rotate(${m.r}deg)`,
            opacity: 0.10,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/marker.png"
            alt=""
            width={Math.round(220 * m.s)}
            height={Math.round(68 * m.s)}
            style={{ display: "block" }}
          />
        </div>
      ))}
    </div>
  );
}
