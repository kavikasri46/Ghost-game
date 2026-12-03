/**
 * Level 1 – Awakening Forest (Phases 1 & 2)
 */
export const LEVEL_1 = {
  id: 1,
  name: 'Awakening Forest',
  phases: [
    {
      phaseId: 1,
      levelId: 1,
      name: 'Awakening',
      width: 4400,
      height: 540,
      parTime: 85,
      requiredCrystals: 10,
      totalCrystals: 15,
      requiredFragments: 0,
      grantsCore: false,
      spawnPosition: { x: 80, y: 400 },
      signs: [
        { x: 110, y: 405, text: 'SECTION 1: Move [A/D] & Jump [SPACE]' },
        { x: 780, y: 390, text: 'SECTION 2: Collect Energy Crystals!' },
        { x: 1460, y: 405, text: 'SECTION 3: Press [E] GHOST Mode to pass Barrier!' },
        { x: 2420, y: 390, text: 'SECTION 4: SOLID [F] Lever opens Gate · SHIFT to Dash!' },
        { x: 3560, y: 390, text: 'SECTION 5: Collect 10 Crystals to unlock Ancient Portal!' }
      ],
      platforms: [
        // Section 1: Awakening
        { kind: 'normal', x: 0, y: 460, width: 640, height: 80 },
        // Section 2: First Crystal
        { kind: 'normal', x: 720, y: 460, width: 460, height: 80 },
        { kind: 'normal', x: 880, y: 380, width: 150, height: 22 },
        // Section 3: The First Rift (Phase Barrier)
        { kind: 'normal', x: 1260, y: 460, width: 720, height: 80 },
        { kind: 'normal', x: 1540, y: 300, width: 120, height: 32 },
        // Section 4: Forest Challenge (Moving platform, Ghost platform, Switch + Gate, Crawler)
        { kind: 'moving', x: 2050, y: 415, endX: 2220, endY: 415, width: 120, height: 22, speed: 80 },
        { kind: 'normal', x: 2380, y: 460, width: 680, height: 80 },
        { kind: 'normal', x: 2740, y: 240, width: 40, height: 125 },
        { kind: 'ghost', x: 3140, y: 400, width: 140, height: 22 },
        // Section 5: Ancient Portal
        { kind: 'normal', x: 3360, y: 460, width: 1040, height: 80 },
        { kind: 'oneway', x: 3640, y: 365, width: 140, height: 14 },
        { kind: 'normal', x: 3920, y: 380, width: 140, height: 22 }
      ],
      barriers: [
        { id: 'b-1-1', kind: 'phase', x: 1580, y: 332, width: 24, height: 128, dashable: true },
        { id: 'gate-1-1', kind: 'door', x: 2748, y: 365, width: 24, height: 95, open: false }
      ],
      switches: [
        { id: 'sw-1-1', kind: 'lever', x: 2560, y: 432, targets: ['gate-1-1'] }
      ],
      hazards: [
        { kind: 'spikes', x: 1810, y: 442, width: 56, height: 18 },
        { kind: 'spikes', x: 3500, y: 442, width: 64, height: 18 },
        { kind: 'spikes', x: 4080, y: 442, width: 64, height: 18 }
      ],
      enemies: [
        { kind: 'crawler', x: 2880, y: 438, speed: 68 }
      ],
      collectibles: [
        { kind: 'crystal', x: 280, y: 420 },
        { kind: 'crystal', x: 420, y: 420 },
        { kind: 'crystal', x: 800, y: 420 },
        { kind: 'crystal', x: 920, y: 342 },
        { kind: 'crystal', x: 970, y: 342 },
        { kind: 'crystal', x: 1360, y: 420 },
        { kind: 'crystal', x: 1650, y: 420 },
        { kind: 'crystal', x: 2140, y: 365 },
        { kind: 'crystal', x: 2480, y: 420 },
        { kind: 'crystal', x: 2920, y: 420 },
        { kind: 'crystal', x: 3195, y: 360 },
        { kind: 'crystal', x: 3420, y: 420 },
        { kind: 'crystal', x: 3695, y: 325 },
        { kind: 'crystal', x: 3975, y: 342 },
        { kind: 'crystal', x: 4190, y: 420 }
      ],
      checkpoints: [
        { id: 'cp-1-1', x: 1310, y: 416 },
        { id: 'cp-1-2', x: 2410, y: 416 },
        { id: 'cp-1-3', x: 3390, y: 416 }
      ],
      exitPortal: { x: 4280, y: 404 }
    },
    {
      phaseId: 2,
      levelId: 1,
      name: 'The First Rift',
      width: 3800,
      height: 540,
      parTime: 85,
      requiredCrystals: 10,
      totalCrystals: 15,
      requiredFragments: 0,
      grantsCore: true,
      spawnPosition: { x: 70, y: 400 },
      signs: [
        { x: 110, y: 405, text: 'Press E to switch SOLID <-> GHOST' },
        { x: 620, y: 405, text: 'GHOST passes orange Phase Barriers' },
        { x: 1180, y: 390, text: 'GHOST stands on cyan Ghost Platforms' },
        { x: 1860, y: 405, text: 'Switch to SOLID + F to pull Levers!' },
        { x: 2550, y: 405, text: 'Press SHIFT for Phase Dash (Stomp Crawlers)' }
      ],
      platforms: [
        { kind: 'normal', x: 0, y: 460, width: 960, height: 80 },
        { kind: 'normal', x: 650, y: 300, width: 120, height: 32 },
        { kind: 'normal', x: 1060, y: 460, width: 320, height: 80 },
        { kind: 'ghost', x: 1440, y: 405, width: 130, height: 22 },
        { kind: 'ghost', x: 1640, y: 350, width: 130, height: 22 },
        { kind: 'normal', x: 1840, y: 460, width: 580, height: 80 },
        { kind: 'normal', x: 2050, y: 240, width: 40, height: 125 },
        { kind: 'normal', x: 2520, y: 460, width: 520, height: 80 },
        { kind: 'ghost', x: 3120, y: 410, width: 140, height: 22 },
        { kind: 'normal', x: 3340, y: 460, width: 460, height: 80 }
      ],
      barriers: [
        { id: 'b-2-1', kind: 'phase', x: 680, y: 332, width: 24, height: 128, dashable: true },
        { id: 'gate-2-1', kind: 'door', x: 2058, y: 365, width: 24, height: 95, open: false },
        { id: 'b-2-2', kind: 'phase', x: 2820, y: 330, width: 24, height: 130, dashable: true }
      ],
      switches: [
        { id: 'sw-2-1', kind: 'lever', x: 1940, y: 432, targets: ['gate-2-1'] }
      ],
      hazards: [
        { kind: 'spikes', x: 1260, y: 442, width: 56, height: 18 },
        { kind: 'spikes', x: 2940, y: 442, width: 64, height: 18 }
      ],
      enemies: [
        { kind: 'crawler', x: 2220, y: 438, speed: 68 },
        { kind: 'crawler', x: 2660, y: 438, speed: 74 },
        { kind: 'crawler', x: 3470, y: 438, speed: 78 }
      ],
      collectibles: [
        { kind: 'crystal', x: 350, y: 420 },
        { kind: 'crystal', x: 460, y: 420 },
        { kind: 'crystal', x: 750, y: 420 },
        { kind: 'crystal', x: 1150, y: 420 },
        { kind: 'crystal', x: 1495, y: 365 },
        { kind: 'crystal', x: 1695, y: 310 },
        { kind: 'crystal', x: 1990, y: 420 },
        { kind: 'crystal', x: 2180, y: 420 },
        { kind: 'crystal', x: 2300, y: 420 },
        { kind: 'crystal', x: 2620, y: 420 },
        { kind: 'crystal', x: 2740, y: 420 },
        { kind: 'crystal', x: 2890, y: 420 },
        { kind: 'crystal', x: 3180, y: 370 },
        { kind: 'crystal', x: 3420, y: 420 },
        { kind: 'crystal', x: 3550, y: 420 }
      ],
      checkpoints: [
        { id: 'cp-2-1', x: 1110, y: 416 },
        { id: 'cp-2-2', x: 2550, y: 416 }
      ],
      exitPortal: { x: 3680, y: 404 }
    }
  ]
};

