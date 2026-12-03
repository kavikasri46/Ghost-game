import { LEVEL_1 } from '../levels/Level1.js';
import { LEVEL_2 } from '../levels/Level2.js';
import { LEVEL_3 } from '../levels/Level3.js';
import { LEVEL_4 } from '../levels/Level4.js';
import { LEVEL_5 } from '../levels/Level5.js';

/**
 * Central registry and validator for all 5 levels and 10 phases.
 */
export class LevelManager {
  constructor() {
    this.levels = [LEVEL_1, LEVEL_2, LEVEL_3, LEVEL_4, LEVEL_5];
  }

  /**
   * Retrieve level definition (1..5).
   * @param {number} levelId
   * @returns {object|null}
   */
  getLevel(levelId) {
    return this.levels.find((l) => l.id === levelId) || null;
  }

  /**
   * Retrieve phase definition (1..10).
   * @param {number} phaseId
   * @returns {object|null}
   */
  getPhase(phaseId) {
    for (const lvl of this.levels) {
      const phase = lvl.phases.find((p) => p.phaseId === phaseId);
      if (phase) return phase;
    }
    return null;
  }

  /**
   * Return all 10 phase objects in order.
   * @returns {Array<object>}
   */
  getAllPhases() {
    return this.levels.flatMap((l) => l.phases);
  }

  /**
   * Structural & playability validation check (exposed in Debug mode & QA test suite).
   * @returns {{valid:boolean, errors:Array<string>, summary:object}}
   */
  validateLevels() {
    const errors = [];
    if (this.levels.length !== 5) {
      errors.push(`Expected 5 levels, found ${this.levels.length}`);
    }

    let phaseCount = 0;
    for (const lvl of this.levels) {
      if (!lvl.phases || lvl.phases.length !== 2) {
        errors.push(`Level ${lvl.id} must have exactly 2 phases`);
        continue;
      }
      for (const p of lvl.phases) {
        phaseCount += 1;
        if (!p.spawnPosition || typeof p.spawnPosition.x !== 'number' || typeof p.spawnPosition.y !== 'number') {
          errors.push(`Phase ${p.phaseId} missing valid spawnPosition`);
        }
        if (!p.exitPortal || typeof p.exitPortal.x !== 'number' || typeof p.exitPortal.y !== 'number') {
          errors.push(`Phase ${p.phaseId} missing valid exitPortal`);
        }
        if (!p.checkpoints || p.checkpoints.length < 1) {
          errors.push(`Phase ${p.phaseId} must have at least 1 checkpoint`);
        }
        if (p.phaseId > 1 && p.phaseId < 10 && p.checkpoints.length < 2) {
          errors.push(`Phase ${p.phaseId} should have at least 2 checkpoints`);
        }
        const actualCrystals = p.collectibles.filter((c) => c.kind === 'crystal').length;
        if (actualCrystals !== p.totalCrystals) {
          errors.push(`Phase ${p.phaseId}: totalCrystals=${p.totalCrystals} but found ${actualCrystals}`);
        }
        if (p.requiredCrystals > p.totalCrystals) {
          errors.push(`Phase ${p.phaseId}: requiredCrystals > totalCrystals`);
        }
        const actualFragments = p.collectibles.filter((c) => c.kind === 'fragment').length;
        if (actualFragments !== (p.requiredFragments || 0)) {
          errors.push(`Phase ${p.phaseId}: requiredFragments mismatch`);
        }

        // Verify switch targets exist
        const allIds = new Set([
          ...p.platforms.map((x) => x.id).filter(Boolean),
          ...p.barriers.map((x) => x.id).filter(Boolean),
          ...p.hazards.map((x) => x.id).filter(Boolean),
          'boss-core-beam'
        ]);
        for (const sw of p.switches) {
          for (const tgt of sw.targets || []) {
            if (!allIds.has(tgt)) {
              errors.push(`Phase ${p.phaseId}: switch ${sw.id} references unknown target ${tgt}`);
            }
          }
        }
      }
    }

    if (phaseCount !== 10) {
      errors.push(`Expected 10 phases total, found ${phaseCount}`);
    }

    return {
      valid: errors.length === 0,
      errors,
      summary: {
        levels: this.levels.length,
        phases: phaseCount
      }
    };
  }
}

