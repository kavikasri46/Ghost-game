/**
 * Level 4 – Shadow Dimension (Phases 7 & 8)
 */
export const LEVEL_4 = {
  id: 4,
  name: 'Shadow Dimension',
  phases: [
    {
      phaseId: 7,
      levelId: 4,
      name: 'Invisible Reality',
      width: 4800,
      height: 540,
      parTime: 115,
      requiredCrystals: 12,
      totalCrystals: 18,
      requiredFragments: 0,
      grantsCore: false,
      spawnPosition: { x: 70, y: 400 },
      signs: [
        { x: 100, y: 405, text: 'Hidden Platforms appear in GHOST mode or proximity!' },
        { x: 1450, y: 405, text: 'Phase Wraiths: Defeat with PHASE DASH [SHIFT]!' }
      ],
      platforms: [
        { kind: 'normal', x: 0, y: 460, width: 520, height: 80 },
        { kind: 'hidden', x: 600, y: 410, width: 130, height: 22 },
        { kind: 'hidden', x: 810, y: 360, width: 130, height: 22 },
        { kind: 'normal', x: 1020, y: 460, width: 580, height: 80 },
        { kind: 'ghost', x: 1680, y: 395, width: 130, height: 22 },
        { kind: 'hidden', x: 1890, y: 350, width: 130, height: 22 },
        { kind: 'ghost', x: 2100, y: 395, width: 130, height: 22 },
        { kind: 'normal', x: 2310, y: 460, width: 640, height: 80 },
        { kind: 'moving', x: 3030, y: 410, endX: 3220, endY: 360, width: 120, height: 22, speed: 95 },
        { kind: 'hidden', x: 3420, y: 380, width: 140, height: 22 },
        { kind: 'normal', x: 3640, y: 460, width: 560, height: 80 },
        { kind: 'ghost', x: 4260, y: 405, width: 120, height: 22 },
        { kind: 'normal', x: 4440, y: 460, width: 360, height: 80 }
      ],
      barriers: [
        { id: 'b-7-1', kind: 'phase', x: 1300, y: 330, width: 24, height: 130, dashable: true },
        { id: 'b-7-2', kind: 'phase', x: 2640, y: 330, width: 24, height: 130, dashable: false },
        { id: 'b-7-3', kind: 'phase', x: 3940, y: 330, width: 24, height: 130, dashable: true }
      ],
      switches: [],
      hazards: [
        { kind: 'spikes', x: 1120, y: 442, width: 56, height: 18 },
        { kind: 'laser', x: 2490, y: 310, width: 12, height: 150, phaseOffset: 0 },
        { kind: 'spikes', x: 3740, y: 442, width: 64, height: 18 },
        { kind: 'laser', x: 4080, y: 310, width: 12, height: 150, phaseOffset: 0.7 }
      ],
      enemies: [
        { kind: 'wraith', x: 1500, y: 360, speed: 78, patrolRange: 120 },
        { kind: 'sentinel', x: 2820, y: 430 },
        { kind: 'wraith', x: 3840, y: 350, speed: 84, patrolRange: 130 },
        { kind: 'floater', x: 4520, y: 310, speed: 72, patrolRange: 80 }
      ],
      collectibles: [
        { kind: 'crystal', x: 260, y: 420 },
        { kind: 'crystal', x: 655, y: 370 },
        { kind: 'crystal', x: 865, y: 320 },
        { kind: 'crystal', x: 1220, y: 420 },
        { kind: 'crystal', x: 1410, y: 420 },
        { kind: 'crystal', x: 1735, y: 355 },
        { kind: 'crystal', x: 1945, y: 310 },
        { kind: 'crystal', x: 2155, y: 355 },
        { kind: 'crystal', x: 2400, y: 420 },
        { kind: 'crystal', x: 2560, y: 420 },
        { kind: 'crystal', x: 2740, y: 420 },
        { kind: 'crystal', x: 3120, y: 335 },
        { kind: 'crystal', x: 3480, y: 340 },
        { kind: 'crystal', x: 3840, y: 420 },
        { kind: 'crystal', x: 4020, y: 420 },
        { kind: 'crystal', x: 4310, y: 365 },
        { kind: 'crystal', x: 4520, y: 420 },
        { kind: 'crystal', x: 4600, y: 420 }
      ],
      checkpoints: [
        { id: 'cp-7-1', x: 1060, y: 416 },
        { id: 'cp-7-2', x: 2350, y: 416 },
        { id: 'cp-7-3', x: 3680, y: 416 }
      ],
      exitPortal: { x: 4690, y: 404 }
    },
    {
      phaseId: 8,
      levelId: 4,
      name: 'Energy Labyrinth',
      width: 5200,
      height: 540,
      parTime: 130,
      requiredCrystals: 14,
      totalCrystals: 20,
      requiredFragments: 0,
      grantsCore: true,
      spawnPosition: { x: 70, y: 400 },
      signs: [
        { x: 100, y: 405, text: 'Disable Lasers with Switches & Dash across Barriers!' }
      ],
      platforms: [
        { kind: 'normal', x: 0, y: 460, width: 760, height: 80 },
        { kind: 'normal', x: 580, y: 240, width: 40, height: 125 },
        { kind: 'ghost', x: 840, y: 400, width: 130, height: 22 },
        { kind: 'normal', x: 1060, y: 460, width: 760, height: 80 },
        { kind: 'normal', x: 1250, y: 345, width: 150, height: 22 },
        { kind: 'normal', x: 1620, y: 240, width: 40, height: 125 },
        { kind: 'moving', x: 1900, y: 410, endX: 2120, endY: 410, width: 120, height: 22, speed: 105 },
        { kind: 'normal', x: 2320, y: 460, width: 760, height: 80 },
        { kind: 'ghost', x: 2560, y: 350, width: 140, height: 22 },
        { kind: 'normal', x: 2770, y: 290, width: 150, height: 22 },
        { kind: 'normal', x: 3170, y: 460, width: 780, height: 80 },
        { kind: 'normal', x: 3740, y: 240, width: 40, height: 125 },
        { kind: 'disappearing', x: 4030, y: 410, width: 115, height: 22 },
        { kind: 'ghost', x: 4230, y: 370, width: 120, height: 22 },
        { kind: 'normal', x: 4430, y: 460, width: 770, height: 80 }
      ],
      barriers: [
        { id: 'b-8-1', kind: 'phase', x: 380, y: 330, width: 24, height: 130, dashable: true },
        { id: 'gate-8-1', kind: 'door', x: 588, y: 365, width: 24, height: 95, open: false },
        { id: 'b-8-2', kind: 'phase', x: 1480, y: 330, width: 24, height: 130, dashable: false },
        { id: 'gate-8-2', kind: 'door', x: 1628, y: 365, width: 24, height: 95, open: false, timedDuration: 11 },
        { id: 'b-8-3', kind: 'phase', x: 3440, y: 330, width: 24, height: 130, dashable: true },
        { id: 'gate-8-3', kind: 'door', x: 3748, y: 365, width: 24, height: 95, open: false, timedDuration: 10 },
        { id: 'b-8-4', kind: 'phase', x: 4720, y: 330, width: 24, height: 130, dashable: true }
      ],
      switches: [
        { id: 'sw-8-1', kind: 'lever', x: 460, y: 432, targets: ['gate-8-1'] },
        { id: 'sw-8-2', kind: 'timed', x: 1310, y: 317, duration: 11, targets: ['gate-8-2', 'laser-8-1'] },
        { id: 'sw-8-3', kind: 'plate', x: 2825, y: 280, targets: ['laser-8-2'] },
        { id: 'sw-8-4', kind: 'timed', x: 3560, y: 432, duration: 10, targets: ['gate-8-3'] }
      ],
      hazards: [
        { id: 'laser-8-1', kind: 'laser', x: 1550, y: 310, width: 12, height: 150, alwaysOn: true },
        { kind: 'laser', x: 2460, y: 310, width: 12, height: 150, phaseOffset: 0.3 },
        { id: 'laser-8-2', kind: 'laser', x: 2980, y: 310, width: 12, height: 150, alwaysOn: true },
        { kind: 'spikes', x: 3300, y: 442, width: 72, height: 18 },
        { kind: 'laser', x: 4600, y: 310, width: 12, height: 150, phaseOffset: 0.6 }
      ],
      enemies: [
        { kind: 'wraith', x: 1180, y: 360, speed: 82, patrolRange: 100 },
        { kind: 'sentinel', x: 2700, y: 430 },
        { kind: 'wraith', x: 3380, y: 350, speed: 86, patrolRange: 110 },
        { kind: 'crawler', x: 4540, y: 438, speed: 86 },
        { kind: 'sentinel', x: 4860, y: 430 }
      ],
      collectibles: [
        { kind: 'crystal', x: 250, y: 420 },
        { kind: 'crystal', x: 520, y: 420 },
        { kind: 'crystal', x: 690, y: 420 },
        { kind: 'crystal', x: 895, y: 360 },
        { kind: 'crystal', x: 1180, y: 420 },
        { kind: 'crystal', x: 1325, y: 280 },
        { kind: 'crystal', x: 1720, y: 420 },
        { kind: 'crystal', x: 2000, y: 365 },
        { kind: 'crystal', x: 2400, y: 420 },
        { kind: 'crystal', x: 2620, y: 310 },
        { kind: 'crystal', x: 2840, y: 245 },
        { kind: 'crystal', x: 2940, y: 420 },
        { kind: 'crystal', x: 3250, y: 420 },
        { kind: 'crystal', x: 3500, y: 420 },
        { kind: 'crystal', x: 3840, y: 420 },
        { kind: 'crystal', x: 4080, y: 370 },
        { kind: 'crystal', x: 4280, y: 330 },
        { kind: 'crystal', x: 4520, y: 420 },
        { kind: 'crystal', x: 4790, y: 420 },
        { kind: 'crystal', x: 4950, y: 420 }
      ],
      checkpoints: [
        { id: 'cp-8-1', x: 1100, y: 416 },
        { id: 'cp-8-2', x: 2360, y: 416 },
        { id: 'cp-8-3', x: 3210, y: 416 }
      ],
      exitPortal: { x: 5080, y: 404 }
    }
  ]
};

