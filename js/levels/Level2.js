/**
 * Level 2 – Crystal Caverns (Phases 3 & 4)
 */
export const LEVEL_2 = {
  id: 2,
  name: 'Crystal Caverns',
  phases: [
    {
      phaseId: 3,
      levelId: 2,
      name: 'Crystal Hunt',
      width: 4200,
      height: 540,
      parTime: 95,
      requiredCrystals: 13,
      totalCrystals: 18,
      requiredFragments: 0,
      grantsCore: false,
      spawnPosition: { x: 70, y: 400 },
      signs: [
        { x: 120, y: 405, text: 'Watch for falling Stalactites & Floaters!' }
      ],
      platforms: [
        { kind: 'normal', x: 0, y: 460, width: 520, height: 80 },
        { kind: 'moving', x: 580, y: 420, endX: 760, endY: 420, width: 120, height: 22, speed: 85 },
        { kind: 'normal', x: 930, y: 460, width: 520, height: 80 },
        { kind: 'normal', x: 1120, y: 360, width: 130, height: 22 },
        { kind: 'normal', x: 1550, y: 400, width: 160, height: 24 },
        { kind: 'moving', x: 1790, y: 380, endX: 1790, endY: 270, width: 120, height: 22, speed: 75 },
        { kind: 'normal', x: 1990, y: 460, width: 560, height: 80 },
        { kind: 'ghost', x: 2630, y: 395, width: 130, height: 22 },
        { kind: 'normal', x: 2850, y: 460, width: 480, height: 80 },
        { kind: 'moving', x: 3400, y: 420, endX: 3580, endY: 360, width: 120, height: 22, speed: 95 },
        { kind: 'normal', x: 3740, y: 460, width: 460, height: 80 }
      ],
      barriers: [
        { id: 'b-3-1', kind: 'phase', x: 2350, y: 330, width: 24, height: 130, dashable: true }
      ],
      switches: [],
      hazards: [
        { kind: 'spikes', x: 350, y: 442, width: 64, height: 18 },
        { kind: 'fallingRock', x: 1060, y: 90, width: 28, height: 34, groundY: 460 },
        { kind: 'spikes', x: 1300, y: 442, width: 72, height: 18 },
        { kind: 'fallingRock', x: 2180, y: 90, width: 28, height: 34, groundY: 460 },
        { kind: 'spikes', x: 3060, y: 442, width: 84, height: 18 },
        { kind: 'fallingRock', x: 3200, y: 90, width: 28, height: 34, groundY: 460 }
      ],
      enemies: [
        { kind: 'crawler', x: 1020, y: 438, speed: 76 },
        { kind: 'floater', x: 1620, y: 290, speed: 58, patrolRange: 90 },
        { kind: 'floater', x: 2450, y: 310, speed: 62, patrolRange: 100 },
        { kind: 'crawler', x: 2920, y: 438, speed: 80 },
        { kind: 'floater', x: 3880, y: 310, speed: 65, patrolRange: 80 }
      ],
      collectibles: [
        { kind: 'crystal', x: 240, y: 420 },
        { kind: 'crystal', x: 450, y: 420 },
        { kind: 'crystal', x: 660, y: 370 },
        { kind: 'crystal', x: 990, y: 420 },
        { kind: 'crystal', x: 1170, y: 320 },
        { kind: 'crystal', x: 1210, y: 320 },
        { kind: 'crystal', x: 1615, y: 360 },
        { kind: 'crystal', x: 1840, y: 230 },
        { kind: 'crystal', x: 2080, y: 420 },
        { kind: 'crystal', x: 2240, y: 420 },
        { kind: 'crystal', x: 2430, y: 420 },
        { kind: 'crystal', x: 2685, y: 355 },
        { kind: 'crystal', x: 2960, y: 420 },
        { kind: 'crystal', x: 3250, y: 420 },
        { kind: 'crystal', x: 3500, y: 330 },
        { kind: 'crystal', x: 3820, y: 420 },
        { kind: 'crystal', x: 3920, y: 420 },
        { kind: 'crystal', x: 4000, y: 420 }
      ],
      checkpoints: [
        { id: 'cp-3-1', x: 960, y: 416 },
        { id: 'cp-3-2', x: 2030, y: 416 },
        { id: 'cp-3-3', x: 2880, y: 416 }
      ],
      exitPortal: { x: 4090, y: 404 }
    },
    {
      phaseId: 4,
      levelId: 2,
      name: 'The Hidden Passage',
      width: 4500,
      height: 540,
      parTime: 115,
      requiredCrystals: 12,
      totalCrystals: 18,
      requiredFragments: 0,
      grantsCore: true,
      spawnPosition: { x: 70, y: 400 },
      signs: [
        { x: 110, y: 405, text: 'Activate all 3 Switches to unlock the Timed Exit Gate!' },
        { x: 3260, y: 405, text: 'Timed Door ahead! Pull Switch [F] and sprint!' }
      ],
      platforms: [
        { kind: 'normal', x: 0, y: 460, width: 680, height: 80 },
        { kind: 'ghost', x: 740, y: 395, width: 130, height: 22 },
        { kind: 'normal', x: 950, y: 460, width: 620, height: 80 },
        { kind: 'normal', x: 1120, y: 340, width: 140, height: 22 },
        { kind: 'normal', x: 1360, y: 240, width: 40, height: 125 },
        { kind: 'moving', x: 1640, y: 410, endX: 1840, endY: 410, width: 130, height: 22, speed: 90 },
        { kind: 'normal', x: 2040, y: 460, width: 700, height: 80 },
        { kind: 'ghost', x: 2260, y: 350, width: 120, height: 22 },
        { kind: 'normal', x: 2450, y: 285, width: 160, height: 22 },
        { kind: 'normal', x: 2830, y: 460, width: 680, height: 80 },
        { kind: 'ghost', x: 3580, y: 410, width: 130, height: 22 },
        { kind: 'normal', x: 3790, y: 460, width: 710, height: 80 },
        { kind: 'normal', x: 4080, y: 240, width: 40, height: 125 }
      ],
      barriers: [
        { id: 'b-4-1', kind: 'phase', x: 500, y: 330, width: 24, height: 130, dashable: true },
        { id: 'gate-4-1', kind: 'door', x: 1368, y: 365, width: 24, height: 95, open: false },
        { id: 'b-4-2', kind: 'phase', x: 2150, y: 330, width: 24, height: 130, dashable: true },
        { id: 'b-4-3', kind: 'phase', x: 3000, y: 330, width: 24, height: 130, dashable: false },
        { id: 'gate-4-timed', kind: 'door', x: 4088, y: 365, width: 24, height: 95, open: false, timedDuration: 12 }
      ],
      switches: [
        { id: 'sw-4-1', kind: 'lever', x: 1175, y: 312, group: 'vault-3', targets: ['gate-4-1'] },
        { id: 'sw-4-2', kind: 'plate', x: 2510, y: 275, group: 'vault-3', targets: [] },
        { id: 'sw-4-3', kind: 'timed', x: 3860, y: 432, group: 'vault-3', duration: 12, targets: ['gate-4-timed'] }
      ],
      hazards: [
        { kind: 'spikes', x: 1030, y: 442, width: 56, height: 18 },
        { kind: 'fallingRock', x: 2350, y: 80, width: 28, height: 34, groundY: 460 },
        { kind: 'spikes', x: 3120, y: 442, width: 72, height: 18 }
      ],
      enemies: [
        { kind: 'crawler', x: 1440, y: 438, speed: 80 },
        { kind: 'floater', x: 2640, y: 310, speed: 62, patrolRange: 90 },
        { kind: 'sentinel', x: 3380, y: 430 },
        { kind: 'crawler', x: 3940, y: 438, speed: 84 }
      ],
      collectibles: [
        { kind: 'crystal', x: 320, y: 420 },
        { kind: 'crystal', x: 580, y: 420 },
        { kind: 'crystal', x: 795, y: 355 },
        { kind: 'crystal', x: 1185, y: 275 },
        { kind: 'crystal', x: 1480, y: 420 },
        { kind: 'crystal', x: 1730, y: 365 },
        { kind: 'crystal', x: 2210, y: 420 },
        { kind: 'crystal', x: 2310, y: 310 },
        { kind: 'crystal', x: 2520, y: 245 },
        { kind: 'crystal', x: 2660, y: 420 },
        { kind: 'crystal', x: 2920, y: 420 },
        { kind: 'crystal', x: 3060, y: 420 },
        { kind: 'crystal', x: 3300, y: 420 },
        { kind: 'crystal', x: 3635, y: 370 },
        { kind: 'crystal', x: 3920, y: 420 },
        { kind: 'crystal', x: 4000, y: 420 },
        { kind: 'crystal', x: 4210, y: 420 },
        { kind: 'crystal', x: 4290, y: 420 }
      ],
      checkpoints: [
        { id: 'cp-4-1', x: 1000, y: 416 },
        { id: 'cp-4-2', x: 2080, y: 416 },
        { id: 'cp-4-3', x: 2870, y: 416 }
      ],
      exitPortal: { x: 4380, y: 404 }
    }
  ]
};

