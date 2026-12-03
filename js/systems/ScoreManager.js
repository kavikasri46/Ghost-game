import { SCORE_VALUES } from '../config.js';

/**
 * Tracks phase score, crystal counts, combo streak notifications, and 1-3 star rating calculations.
 */
export class ScoreManager {
  constructor() {
    this.resetPhase();
  }

  resetPhase() {
    this.score = 0;
    this.crystals = 0;
    this.fragments = 0;
    this.enemiesDefeated = 0;
    this.bossHits = 0;
    this.comboCount = 0;
    this.comboTimer = 0;
    this.comboBanner = '';
    this.comboBannerTimer = 0;
  }

  /**
   * @param {number} dt
   */
  update(dt) {
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.comboCount = 0;
      }
    }
    if (this.comboBannerTimer > 0) {
      this.comboBannerTimer = Math.max(0, this.comboBannerTimer - dt);
    }
  }

  _bumpCombo(basePoints, label) {
    this.comboCount += 1;
    this.comboTimer = 2.4;
    const bonus = this.comboCount > 1 ? Math.min(4, this.comboCount - 1) * 25 : 0;
    const earned = basePoints + bonus;
    this.score += earned;
    if (this.comboCount >= 2) {
      this.comboBanner = `${label} COMBO x${this.comboCount}! (+${earned})`;
      this.comboBannerTimer = 1.4;
    }
    return earned;
  }

  addCrystal() {
    this.crystals += 1;
    return this._bumpCombo(SCORE_VALUES.CRYSTAL, 'CRYSTAL');
  }

  addFragment() {
    this.fragments += 1;
    return this._bumpCombo(SCORE_VALUES.CRYSTAL * 2, 'FRAGMENT');
  }

  addEnemyDefeat() {
    this.enemiesDefeated += 1;
    return this._bumpCombo(SCORE_VALUES.ENEMY, 'DEFEAT');
  }

  addBossHit(segment = 1) {
    this.bossHits += 1;
    const pts = SCORE_VALUES.BOSS_HIT + (segment - 1) * 100;
    this.score += pts;
    this.comboBanner = `CORE STRIKE! +${pts}`;
    this.comboBannerTimer = 1.6;
    return pts;
  }

  addDimensionCore() {
    this.score += SCORE_VALUES.DIMENSION_CORE;
    this.comboBanner = `DIMENSION CORE! +${SCORE_VALUES.DIMENSION_CORE}`;
    this.comboBannerTimer = 2.0;
    return SCORE_VALUES.DIMENSION_CORE;
  }

  /**
   * Compute final phase bonuses and 1-3 star rating.
   * @param {object} params
   * @param {number} params.elapsedTime
   * @param {number} params.parTime
   * @param {number} params.totalCrystals
   * @param {number} params.damageTaken
   * @returns {{stars:number, timeBonus:number, noDamageBonus:number, finalScore:number}}
   */
  finalizePhase({ elapsedTime, parTime, totalCrystals, damageTaken }) {
    const timeSaved = Math.max(0, Math.floor(parTime - elapsedTime));
    const timeBonus = timeSaved * SCORE_VALUES.TIME_BONUS_PER_SEC;
    const noDamageBonus = damageTaken === 0 ? SCORE_VALUES.NO_DAMAGE_BONUS : 0;
    const finalScore = this.score + timeBonus + noDamageBonus;

    let stars = 1;
    const crystalRatio = totalCrystals > 0 ? this.crystals / totalCrystals : 1;
    if (crystalRatio >= 0.75 || elapsedTime <= parTime) {
      stars = 2;
    }
    if ((this.crystals >= totalCrystals && damageTaken <= 1) || elapsedTime <= parTime * 0.75) {
      stars = 3;
    }

    return { stars, timeBonus, noDamageBonus, finalScore };
  }
}

