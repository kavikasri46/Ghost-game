/**
 * Level 5 – The Final Dimension (Phases 9 & 10)
 */
export const LEVEL_5 = {
  id: 5,
  name: 'Final Dimension',
  phases: [
    {
      phaseId: 9,
      levelId: 5,
      name: 'Core of Chaos',
      width: 5400,
      height: 540,
      parTime: 140,
      requiredCrystals: 10,
      totalCrystals: 16,
      requiredFragments: 5,
      grantsCore: false,
      spawnPosition: { x: 70, y: 400 },
      signs: [
        { x: 100, y: 405, text: 'Collect all 5 Gold Energy Fragments & 10 Crystals to enter Boss Trial!' }
      ],
      platforms: [
        { kind: 'normal', x: 0, y: 460, width: 620, height: 80 },
        { kind: 'ghost', x: 700, y: 400, width: 120, height: 22 },
        { kind: 'disappearing', x: 900, y: 360, width: 115, height: 22 },
        { kind: 'normal', x: 1100, y: 460, width: 660, height: 80 },
        { kind: 'normal', x: 1320, y: 340, width: 150, height: 22 },
        { kind: 'moving', x: 1840, y: 410, endX: 2060, endY: 360, width: 120, height: 22, speed: 105 },
        { kind: 'normal', x: 2260, y: 460, width: 700, height: 80 },
        { kind: 'hidden', x: 2560, y: 350, width: 140, height: 22 },
        { kind: 'ghost', x: 2770, y: 300, width: 140, height: 22 },
        { kind: 'normal', x: 3040, y: 460, width: 680, height: 80 },
        { kind: 'normal', x: 3480, y: 240, width: 40, height: 125 },
        { kind: 'crumbling', x: 3800, y: 410, width: 110, height: 22 },
        { kind: 'ghost', x: 3990, y: 365, width: 120, height: 22 },
        { kind: 'moving', x: 4190, y: 380, endX: 4380, endY: 380, width: 120, height: 22, speed: 105 },
        { kind: 'normal', x: 4560, y: 460, width: 840, height: 80 }
      ],
      barriers: [
        { id: 'b-9-1', kind: 'phase', x: 430, y: 330, width: 24, height: 130, dashable: true },
        { id: 'b-9-2', kind: 'phase', x: 2440, y: 330, width: 24, height: 130, dashable: false },
        { id: 'gate-9-1', kind: 'door', x: 3488, y: 365, width: 24, height: 95, open: false },
        { id: 'b-9-3', kind: 'phase', x: 4920, y: 330, width: 24, height: 130, dashable: true }
      ],
      switches: [
        { id: 'sw-9-1', kind: 'lever', x: 3330, y: 432, targets: ['gate-9-1'] }
      ],
      hazards: [
        { kind: 'lava', x: 620, y: 504, width: 480, height: 36 },
        { kind: 'firejet', x: 1560, y: 350, width: 28, height: 110, phaseOffset: 0.2 },
        { kind: 'lava', x: 1760, y: 504, width: 500, height: 36 },
        { kind: 'laser', x: 2680, y: 310, width: 12, height: 150, phaseOffset: 0.4 },
        { kind: 'spikes', x: 3180, y: 442, width: 72, height: 18 },
        { kind: 'lava', x: 3720, y: 504, width: 840, height: 36 },
        { kind: 'laser', x: 4780, y: 310, width: 12, height: 150, phaseOffset: 0.8 }
      ],
      enemies: [
        { kind: 'crawler', x: 1220, y: 438, speed: 88 },
        { kind: 'wraith', x: 2360, y: 360, speed: 86, patrolRange: 100 },
        { kind: 'sentinel', x: 3600, y: 430 },
        { kind: 'wraith', x: 4680, y: 350, speed: 90, patrolRange: 110 },
        { kind: 'floater', x: 5060, y: 300, speed: 74, patrolRange: 90 }
      ],
      collectibles: [
        // 5 Mandatory Energy Fragments
        { kind: 'fragment', x: 520, y: 410 },
        { kind: 'fragment', x: 1385, y: 298 },
        { kind: 'fragment', x: 2830, y: 258 },
        { kind: 'fragment', x: 3580, y: 415 },
        { kind: 'fragment', x: 5020, y: 415 },
        // 16 Crystals
        { kind: 'crystal', x: 240, y: 420 },
        { kind: 'crystal', x: 750, y: 360 },
        { kind: 'crystal', x: 950, y: 320 },
        { kind: 'crystal', x: 1190, y: 420 },
        { kind: 'crystal', x: 1640, y: 420 },
        { kind: 'crystal', x: 1940, y: 345 },
        { kind: 'crystal', x: 2350, y: 420 },
        { kind: 'crystal', x: 2620, y: 310 },
        { kind: 'crystal', x: 2890, y: 420 },
        { kind: 'crystal', x: 3130, y: 420 },
        { kind: 'crystal', x: 3420, y: 420 },
        { kind: 'crystal', x: 3845, y: 370 },
        { kind: 'crystal', x: 4040, y: 325 },
        { kind: 'crystal', x: 4280, y: 340 },
        { kind: 'crystal', x: 4640, y: 420 },
        { kind: 'crystal', x: 5140, y: 420 }
      ],
      checkpoints: [
        { id: 'cp-9-1', x: 1140, y: 416 },
        { id: 'cp-9-2', x: 2300, y: 416 },
        { id: 'cp-9-3', x: 3080, y: 416 }
      ],
      exitPortal: { x: 5280, y: 404 }
    },
    {
      phaseId: 10,
      levelId: 5,
      name: "The Null King's Trial",
      width: 1120,
      height: 540,
      parTime: 180,
      requiredCrystals: 0,
      totalCrystals: 8,
      requiredFragments: 0,
      bossRequired: true,
      grantsCore: true,
      spawnPosition: { x: 90, y: 400 },
      signs: [
        { x: 130, y: 405, text: 'When Boss is STUNNED: Hit Switch [F] in SOLID, then PHASE DASH Core!' }
      ],
      platforms: [
        { kind: 'normal', x: 0, y: 460, width: 1120, height: 80 },
        // Elevated arena platforms (mix of normal, ghost, and distortion-flipped)
        { kind: 'normal', x: 120, y: 350, width: 150, height: 22 },
        { kind: 'normal', x: 850, y: 350, width: 150, height: 22 },
        { id: 'boss-distort-plat-1', kind: 'ghost', x: 310, y: 280, width: 130, height: 20 },
        { id: 'boss-distort-plat-2-solid', kind: 'normal', x: 680, y: 280, width: 130, height: 20 }
      ],
      barriers: [
        // Flanking dashable barriers around center core zone
        { id: 'boss-shield-left', kind: 'phase', x: 390, y: 340, width: 22, height: 120, dashable: true },
        { id: 'boss-shield-right', kind: 'phase', x: 708, y: 340, width: 22, height: 120, dashable: true },
        // Distortion-only barriers
        { id: 'boss-distort-barrier-1', kind: 'phase', x: 250, y: 340, width: 20, height: 120, dashable: true, enabled: false },
        { id: 'boss-distort-barrier-2', kind: 'phase', x: 850, y: 340, width: 20, height: 120, dashable: true, enabled: false }
      ],
      switches: [
        { id: 'boss-charge-switch-l', kind: 'lever', x: 175, y: 432, targets: ['boss-core-beam'] },
        { id: 'boss-charge-switch-r', kind: 'lever', x: 920, y: 432, targets: ['boss-core-beam'] }
      ],
      hazards: [],
      enemies: [],
      collectibles: [
        { kind: 'crystal', x: 165, y: 312 },
        { kind: 'crystal', x: 215, y: 312 },
        { kind: 'crystal', x: 365, y: 242 },
        { kind: 'crystal', x: 735, y: 242 },
        { kind: 'crystal', x: 895, y: 312 },
        { kind: 'crystal', x: 945, y: 312 },
        { kind: 'crystal', x: 310, y: 420 },
        { kind: 'crystal', x: 790, y: 420 }
      ],
      checkpoints: [
        { id: 'cp-10-1', x: 70, y: 416 }
      ],
      bossConfig: {
        x: 518,
        y: 120,
        arenaLeft: 80,
        arenaRight: 1040,
        floorY: 460
      },
      exitPortal: { x: 540, y: 404 }
    }
  ]
};

