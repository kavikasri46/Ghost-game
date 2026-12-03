/**
 * Level 3 – Inferno Realm (Phases 5 & 6)
 */
export const LEVEL_3 = {
  id: 3,
  name: 'Inferno Realm',
  phases: [
    {
      phaseId: 5,
      levelId: 3,
      name: 'Burning Path',
      width: 4600,
      height: 540,
      parTime: 105,
      requiredCrystals: 12,
      totalCrystals: 18,
      requiredFragments: 0,
      grantsCore: false,
      spawnPosition: { x: 70, y: 400 },
      signs: [
        { x: 110, y: 405, text: 'Lava & Fire Jets burn in BOTH dimensions!' }
      ],
      platforms: [
        { kind: 'normal', x: 0, y: 460, width: 460, height: 80 },
        { kind: 'normal', x: 540, y: 400, width: 130, height: 26 },
        { kind: 'moving', x: 750, y: 380, endX: 950, endY: 340, width: 120, height: 22, speed: 90 },
        { kind: 'normal', x: 1140, y: 460, width: 520, height: 80 },
        { kind: 'normal', x: 1750, y: 390, width: 150, height: 24 },
        { kind: 'ghost', x: 1990, y: 340, width: 130, height: 22 },
        { kind: 'normal', x: 2210, y: 460, width: 560, height: 80 },
        { kind: 'moving', x: 2850, y: 410, endX: 3060, endY: 410, width: 130, height: 22, speed: 100 },
        { kind: 'normal', x: 3270, y: 460, width: 520, height: 80 },
        { kind: 'normal', x: 3880, y: 395, width: 140, height: 24 },
        { kind: 'normal', x: 4100, y: 460, width: 500, height: 80 }
      ],
      barriers: [
        { id: 'b-5-1', kind: 'phase', x: 2520, y: 330, width: 24, height: 130, dashable: true }
      ],
      switches: [],
      hazards: [
        { kind: 'lava', x: 460, y: 504, width: 680, height: 36 },
        { kind: 'firejet', x: 1320, y: 350, width: 28, height: 110, phaseOffset: 0 },
        { kind: 'fallingRock', x: 1500, y: 70, width: 30, height: 34, groundY: 460 },
        { kind: 'lava', x: 1660, y: 504, width: 550, height: 36 },
        { kind: 'firejet', x: 2400, y: 350, width: 28, height: 110, phaseOffset: 1.0 },
        { kind: 'lava', x: 2770, y: 504, width: 500, height: 36 },
        { kind: 'firejet', x: 3460, y: 350, width: 28, height: 110, phaseOffset: 0.4 },
        { kind: 'fallingRock', x: 3640, y: 70, width: 30, height: 34, groundY: 460 },
        { kind: 'lava', x: 3790, y: 504, width: 310, height: 36 }
      ],
      enemies: [
        { kind: 'floater', x: 1020, y: 270, speed: 65, patrolRange: 90 },
        { kind: 'crawler', x: 2290, y: 438, speed: 82 },
        { kind: 'sentinel', x: 3710, y: 430 },
        { kind: 'floater', x: 4220, y: 310, speed: 68, patrolRange: 90 }
      ],
      collectibles: [
        { kind: 'crystal', x: 260, y: 420 },
        { kind: 'crystal', x: 595, y: 360 },
        { kind: 'crystal', x: 840, y: 310 },
        { kind: 'crystal', x: 1220, y: 420 },
        { kind: 'crystal', x: 1410, y: 420 },
        { kind: 'crystal', x: 1815, y: 350 },
        { kind: 'crystal', x: 2045, y: 300 },
        { kind: 'crystal', x: 2270, y: 420 },
        { kind: 'crystal', x: 2460, y: 420 },
        { kind: 'crystal', x: 2620, y: 420 },
        { kind: 'crystal', x: 2950, y: 365 },
        { kind: 'crystal', x: 3340, y: 420 },
        { kind: 'crystal', x: 3540, y: 420 },
        { kind: 'crystal', x: 3680, y: 420 },
        { kind: 'crystal', x: 3940, y: 355 },
        { kind: 'crystal', x: 4180, y: 420 },
        { kind: 'crystal', x: 4280, y: 420 },
        { kind: 'crystal', x: 4380, y: 420 }
      ],
      checkpoints: [
        { id: 'cp-5-1', x: 1180, y: 416 },
        { id: 'cp-5-2', x: 2240, y: 416 },
        { id: 'cp-5-3', x: 3310, y: 416 }
      ],
      exitPortal: { x: 4490, y: 404 }
    },
    {
      phaseId: 6,
      levelId: 3,
      name: 'The Melting Bridge',
      width: 4800,
      height: 540,
      parTime: 115,
      requiredCrystals: 12,
      totalCrystals: 18,
      requiredFragments: 0,
      grantsCore: true,
      spawnPosition: { x: 70, y: 400 },
      signs: [
        { x: 100, y: 405, text: 'Cracked bridges melt after 0.5s!' },
        { x: 1620, y: 405, text: 'Use GHOST route above lava, then SOLID Lever for Bridge!' }
      ],
      platforms: [
        { kind: 'normal', x: 0, y: 460, width: 460, height: 80 },
        { kind: 'disappearing', x: 540, y: 430, width: 110, height: 22 },
        { kind: 'disappearing', x: 730, y: 400, width: 110, height: 22 },
        { kind: 'disappearing', x: 920, y: 430, width: 110, height: 22 },
        { kind: 'normal', x: 1110, y: 460, width: 580, height: 80 },
        // Ghost-only route over lava leading to Solid lever platform
        { kind: 'ghost', x: 1770, y: 390, width: 120, height: 22 },
        { kind: 'ghost', x: 1970, y: 340, width: 120, height: 22 },
        { kind: 'normal', x: 2170, y: 320, width: 150, height: 26 },
        // Extendable melting bridge across lava
        { id: 'bridge-6-1', kind: 'bridge', x: 1750, y: 460, width: 560, height: 24, open: false },
        { kind: 'normal', x: 2380, y: 460, width: 540, height: 80 },
        { kind: 'crumbling', x: 3000, y: 420, width: 115, height: 22 },
        { kind: 'ghost', x: 3190, y: 380, width: 120, height: 22 },
        { kind: 'crumbling', x: 3390, y: 420, width: 115, height: 22 },
        { kind: 'normal', x: 3590, y: 460, width: 500, height: 80 },
        { kind: 'moving', x: 4160, y: 420, endX: 4320, endY: 420, width: 110, height: 22, speed: 95 },
        { kind: 'normal', x: 4420, y: 460, width: 380, height: 80 }
      ],
      barriers: [
        { id: 'b-6-1', kind: 'phase', x: 1460, y: 330, width: 24, height: 130, dashable: true },
        { id: 'b-6-2', kind: 'phase', x: 3840, y: 330, width: 24, height: 130, dashable: true }
      ],
      switches: [
        { id: 'sw-6-1', kind: 'lever', x: 2230, y: 292, targets: ['bridge-6-1'] }
      ],
      hazards: [
        { kind: 'lava', x: 460, y: 504, width: 650, height: 36 },
        { kind: 'lava', x: 1690, y: 504, width: 690, height: 36 },
        { kind: 'firejet', x: 2660, y: 350, width: 28, height: 110, phaseOffset: 0.2 },
        { kind: 'lava', x: 2920, y: 504, width: 670, height: 36 },
        { kind: 'firejet', x: 3720, y: 350, width: 28, height: 110, phaseOffset: 0.8 },
        { kind: 'lava', x: 4090, y: 504, width: 330, height: 36 }
      ],
      enemies: [
        { kind: 'crawler', x: 1260, y: 438, speed: 82 },
        { kind: 'floater', x: 2540, y: 290, speed: 68, patrolRange: 100 },
        { kind: 'sentinel', x: 3970, y: 430 },
        { kind: 'floater', x: 4520, y: 310, speed: 70, patrolRange: 80 }
      ],
      collectibles: [
        { kind: 'crystal', x: 260, y: 420 },
        { kind: 'crystal', x: 585, y: 390 },
        { kind: 'crystal', x: 775, y: 360 },
        { kind: 'crystal', x: 965, y: 390 },
        { kind: 'crystal', x: 1310, y: 420 },
        { kind: 'crystal', x: 1550, y: 420 },
        { kind: 'crystal', x: 1820, y: 350 },
        { kind: 'crystal', x: 2020, y: 300 },
        { kind: 'crystal', x: 2100, y: 420 },
        { kind: 'crystal', x: 2480, y: 420 },
        { kind: 'crystal', x: 2740, y: 420 },
        { kind: 'crystal', x: 3050, y: 380 },
        { kind: 'crystal', x: 3240, y: 340 },
        { kind: 'crystal', x: 3440, y: 380 },
        { kind: 'crystal', x: 3680, y: 420 },
        { kind: 'crystal', x: 3920, y: 420 },
        { kind: 'crystal', x: 4240, y: 375 },
        { kind: 'crystal', x: 4540, y: 420 }
      ],
      checkpoints: [
        { id: 'cp-6-1', x: 1160, y: 416 },
        { id: 'cp-6-2', x: 2420, y: 416 },
        { id: 'cp-6-3', x: 3630, y: 416 }
      ],
      exitPortal: { x: 4680, y: 404 }
    }
  ]
};

