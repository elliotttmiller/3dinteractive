import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';

/** Procedural surface maps, so the build ships no third-party texture files. */
function random(seed: number) {
  let state = seed;
  return () => { state = (state * 16807) % 2147483647; return state / 2147483647; };
}

function canvasTexture(size: number, draw: (ctx: CanvasRenderingContext2D, r: () => number) => void, metres: number, color = true): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d')!, random(size + Math.round(metres * 977)));
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.setScalar(1 / metres);
  texture.anisotropy = 8;
  if (color) texture.colorSpace = SRGBColorSpace;
  return texture;
}

const speckle = (ctx: CanvasRenderingContext2D, r: () => number, count: number, alpha: number, size = 2) => {
  for (let i = 0; i < count; i += 1) {
    ctx.fillStyle = r() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
    ctx.fillRect(r() * ctx.canvas.width, r() * ctx.canvas.height, size, size);
  }
};

export const planks = (base: [number, number, number]) => canvasTexture(512, (ctx, r) => {
  const rows = 10;
  const h = 512 / rows;
  for (let row = 0; row < rows; row += 1) {
    let x = -r() * 300;
    while (x < 512) {
      const w = 180 + r() * 220;
      const shade = (r() - 0.5) * 26;
      ctx.fillStyle = `rgb(${base.map((c) => Math.round(c + shade)).join(',')})`;
      ctx.fillRect(x, row * h, w, h);
      for (let g = 0; g < 9; g += 1) {
        ctx.strokeStyle = `rgba(60,38,20,${0.05 + r() * 0.1})`;
        ctx.lineWidth = 0.6 + r();
        ctx.beginPath();
        const y = row * h + r() * h;
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(x + w * 0.3, y + (r() - 0.5) * 7, x + w * 0.7, y + (r() - 0.5) * 7, x + w, y);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(30,18,10,.35)';
      ctx.fillRect(x, row * h, 1.5, h);
      x += w;
    }
    ctx.fillStyle = 'rgba(30,18,10,.3)';
    ctx.fillRect(0, row * h, 512, 1.2);
  }
}, 2.4);

export const tiles = (base: string, joint: string, perSide: number, metres: number) => canvasTexture(512, (ctx, r) => {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  speckle(ctx, r, 5000, 0.05);
  for (let i = 0; i < 40; i += 1) {
    const x = r() * 512;
    const y = r() * 512;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 30 + r() * 80);
    g.addColorStop(0, `rgba(${r() > 0.5 ? '255,255,255' : '90,80,70'},.08)`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
  }
  ctx.strokeStyle = joint;
  ctx.lineWidth = 2;
  for (let i = 0; i <= perSide; i += 1) {
    const p = (i * 512) / perSide;
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 512); ctx.moveTo(0, p); ctx.lineTo(512, p); ctx.stroke();
  }
}, metres);

/** Woven bump for upholstery and rugs. */
export const weave = () => canvasTexture(256, (ctx, r) => {
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 4) {
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(i, 0, 2, 256);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, i, 256, 2);
  }
  speckle(ctx, r, 5000, 0.2);
}, 0.5, false);

export const grain = (metres: number) => canvasTexture(256, (ctx, r) => {
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  speckle(ctx, r, 9000, 0.18);
}, metres, false);
