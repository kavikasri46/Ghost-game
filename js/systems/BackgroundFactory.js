import { LOGICAL_WIDTH, LOGICAL_HEIGHT, WORLDS } from '../config.js';

/**
 * Generates and caches richly illustrated 5-layer parallax backgrounds + world thumbnails
 * inspired by dark atmospheric 2D fantasy platformer environments (medieval timber houses,
 * moss-covered stone ruins, crystal caverns, and shadow castles).
 */
export class BackgroundFactory {
  constructor() {
    this.worldLayers = new Map();
    this.thumbnails = new Map();
    this.built = false;
  }

  /**
   * Build offscreen parallax layer canvases and thumbnails for all 5 worlds.
   */
  buildAll() {
    if (this.built || typeof document === 'undefined') return;
    for (const world of WORLDS) {
      this.worldLayers.set(world.id, this._createWorldLayers(world));
      this.thumbnails.set(world.id, this._createThumbnail(world));
    }
    this.built = true;
  }

  _makeLayerCanvas(w = LOGICAL_WIDTH, h = LOGICAL_HEIGHT) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    return { canvas: c, ctx };
  }

  _drawTimberHouse(ctx, x, groundY, w, h, mossColor, wallColor, glowColor) {
    ctx.fillStyle = '#242933';
    ctx.fillRect(x, groundY - Math.round(h * 0.35), w, Math.round(h * 0.35));
    ctx.fillStyle = wallColor;
    ctx.fillRect(x + 4, groundY - h, w - 8, Math.round(h * 0.65));
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    for (let px = x + 10; px < x + w - 6; px += 8) {
      ctx.fillRect(px, groundY - h, 2, Math.round(h * 0.65));
    }
    ctx.fillStyle = '#181c22';
    ctx.beginPath();
    ctx.moveTo(x - 6, groundY - h + 4);
    ctx.lineTo(x + w * 0.5, groundY - h - 26);
    ctx.lineTo(x + w + 6, groundY - h + 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = mossColor;
    ctx.fillRect(x - 2, groundY - h, w + 4, 4);
    ctx.fillStyle = glowColor;
    ctx.fillRect(x + Math.round(w * 0.5) - 6, groundY - Math.round(h * 0.72), 12, 12);
    ctx.fillStyle = 'rgba(255, 220, 140, 0.2)';
    ctx.beginPath();
    ctx.arc(x + w * 0.5, groundY - h * 0.65, 18, 0, Math.PI * 2);
    ctx.fill();
  }

  _createWorldLayers(world) {
    const pal = world.palette;
    const layers = [];

    // Layer 0: Atmospheric Sky + Mist
    const sky = this._makeLayerCanvas();
    const grad = sky.ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
    grad.addColorStop(0, pal.skyTop);
    grad.addColorStop(1, pal.skyBottom);
    sky.ctx.fillStyle = grad;
    sky.ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    for (let i = 0; i < 55; i++) {
      const sx = (i * 137 + world.id * 53) % LOGICAL_WIDTH;
      const sy = (i * 89 + world.id * 29) % (LOGICAL_HEIGHT * 0.62);
      sky.ctx.fillStyle = i % 6 === 0 ? pal.accent : 'rgba(255,255,255,0.35)';
      sky.ctx.fillRect(sx, sy, 2, 2);
    }

    sky.ctx.fillStyle = pal.accent;
    sky.ctx.globalAlpha = 0.14;
    sky.ctx.beginPath();
    sky.ctx.arc(760, 105, 62, 0, Math.PI * 2);
    sky.ctx.fill();
    sky.ctx.globalAlpha = 0.35;
    sky.ctx.beginPath();
    sky.ctx.arc(760, 105, 34, 0, Math.PI * 2);
    sky.ctx.fill();
    sky.ctx.globalAlpha = 1;
    layers.push({ canvas: sky.canvas, speed: 0 });

    // Layer 1: Distant Mountains (parallax 0.14)
    const far = this._makeLayerCanvas();
    far.ctx.fillStyle = pal.far;
    for (let x = -20; x < LOGICAL_WIDTH + 40; x += 120) {
      const mh = 150 + ((x * 17 + world.id * 31) % 110);
      far.ctx.beginPath();
      far.ctx.moveTo(x, LOGICAL_HEIGHT);
      far.ctx.lineTo(x + 65, LOGICAL_HEIGHT - mh);
      far.ctx.lineTo(x + 130, LOGICAL_HEIGHT);
      far.ctx.fill();
    }
    layers.push({ canvas: far.canvas, speed: 0.14 });

    // Layer 2: Middle-ground Medieval Houses, Crystal Spires, or Shadow Towers (parallax 0.32)
    const mid = this._makeLayerCanvas();
    for (let x = 30; x < LOGICAL_WIDTH; x += 220) {
      if (world.id === 1) {
        this._drawTimberHouse(mid.ctx, x, LOGICAL_HEIGHT - 30, 74, 78, '#3a7a42', '#3b2d23', '#ffae42');
        mid.ctx.fillStyle = '#14261f';
        mid.ctx.fillRect(x + 115, LOGICAL_HEIGHT - 210, 26, 210);
      } else if (world.id === 2) {
        mid.ctx.fillStyle = '#23173d';
        mid.ctx.fillRect(x, LOGICAL_HEIGHT - 130, 68, 130);
        mid.ctx.fillStyle = '#4de8ff';
        mid.ctx.globalAlpha = 0.65;
        mid.ctx.beginPath();
        mid.ctx.moveTo(x + 95, LOGICAL_HEIGHT - 20);
        mid.ctx.lineTo(x + 112, LOGICAL_HEIGHT - 95);
        mid.ctx.lineTo(x + 130, LOGICAL_HEIGHT - 20);
        mid.ctx.fill();
        mid.ctx.globalAlpha = 1;
      } else {
        mid.ctx.fillStyle = pal.mid;
        mid.ctx.fillRect(x + 10, LOGICAL_HEIGHT - 165, 58, 165);
        mid.ctx.fillRect(x + 6, LOGICAL_HEIGHT - 178, 16, 14);
        mid.ctx.fillRect(x + 32, LOGICAL_HEIGHT - 178, 16, 14);
        mid.ctx.fillRect(x + 56, LOGICAL_HEIGHT - 178, 16, 14);
        mid.ctx.fillStyle = world.id === 3 ? '#ff7b33' : '#b55cff';
        mid.ctx.fillRect(x + 34, LOGICAL_HEIGHT - 125, 10, 16);
      }
    }
    layers.push({ canvas: mid.canvas, speed: 0.32 });

    // Layer 3: Near-ground Stone Ruins & Hanging Vines (parallax 0.55)
    const near = this._makeLayerCanvas();
    near.ctx.fillStyle = pal.near;
    for (let x = 40; x < LOGICAL_WIDTH; x += 260) {
      near.ctx.fillRect(x, LOGICAL_HEIGHT - 70, 96, 70);
      near.ctx.fillStyle = pal.groundTop;
      near.ctx.fillRect(x, LOGICAL_HEIGHT - 70, 96, 4);
      near.ctx.fillStyle = world.id === 1 ? '#3b7d43' : pal.accent;
      near.ctx.globalAlpha = 0.45;
      near.ctx.fillRect(x + 14, 0, 3, 46);
      near.ctx.fillRect(x + 62, 0, 2, 64);
      near.ctx.globalAlpha = 1;
      near.ctx.fillStyle = pal.near;
    }
    layers.push({ canvas: near.canvas, speed: 0.55 });

    return layers;
  }

  _createThumbnail(world) {
    const { canvas, ctx } = this._makeLayerCanvas(160, 90);
    const layers = this.worldLayers.get(world.id);
    for (const layer of layers) {
      ctx.drawImage(layer.canvas, 0, 0, 160, 90);
    }
    ctx.fillStyle = world.palette.groundBody;
    ctx.fillRect(0, 70, 160, 20);
    ctx.fillStyle = world.palette.groundTop;
    ctx.fillRect(0, 70, 160, 4);
    ctx.fillStyle = world.coreColor;
    ctx.beginPath();
    ctx.arc(132, 28, 9, 0, Math.PI * 2);
    ctx.fill();
    return canvas;
  }

  /**
   * Render parallax background + animated environmental effects (leaves, cave mist, embers, shadow dust).
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} worldId
   * @param {number} cameraX
   * @param {number} time
   */
  render(ctx, worldId, cameraX, time) {
    const layers = this.worldLayers.get(worldId) || this.worldLayers.get(1);
    const world = WORLDS.find((w) => w.id === worldId) || WORLDS[0];
    if (!layers) return;

    for (const layer of layers) {
      if (layer.speed === 0) {
        ctx.drawImage(layer.canvas, 0, 0);
      } else {
        const offset = Math.floor((cameraX * layer.speed) % LOGICAL_WIDTH);
        ctx.drawImage(layer.canvas, -offset, 0);
        ctx.drawImage(layer.canvas, LOGICAL_WIDTH - offset, 0);
      }
    }

    ctx.fillStyle = world.id === 1 ? '#79c96b' : world.palette.accent;
    for (let i = 0; i < 22; i++) {
      const baseX = (i * 97 + worldId * 31) % LOGICAL_WIDTH;
      const baseY = (i * 61 + worldId * 19) % LOGICAL_HEIGHT;
      const driftX = Math.sin(time * 1.1 + i) * 20;
      const driftY = worldId === 3
        ? -((time * 42 + i * 25) % LOGICAL_HEIGHT)
        : (time * 18 + i * 22) % LOGICAL_HEIGHT;
      const px = ((baseX + driftX - cameraX * 0.7) % LOGICAL_WIDTH + LOGICAL_WIDTH) % LOGICAL_WIDTH;
      const py = ((baseY + driftY) % LOGICAL_HEIGHT + LOGICAL_HEIGHT) % LOGICAL_HEIGHT;
      ctx.globalAlpha = 0.28 + 0.35 * Math.abs(Math.sin(time * 2 + i));
      ctx.fillRect(Math.round(px), Math.round(py), i % 3 === 0 ? 3 : 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  /**
   * Return data URL for a world's procedural thumbnail.
   * @param {number} worldId
   * @returns {string}
   */
  getThumbnailDataUrl(worldId) {
    const thumb = this.thumbnails.get(worldId);
    return thumb ? thumb.toDataURL() : '';
  }
}
