import type { Ending } from '../game/endings';
import type { GameState, HistoryEntry, L, Resource } from '../game/types';
import { RESOURCE_LABEL } from '../i18n';
import type { Lang } from '../i18n';

const RES_COLOR: Record<Resource, string> = {
  energy: '#d9a441',
  materials: '#c9a86a',
  knowledge: '#5fb36a',
  trust: '#4f8fd6',
  ecology: '#5f9a58',
  wellbeing: '#e06a4a',
};

export interface ArchiveOptions {
  svg: SVGSVGElement;
  state: GameState;
  ending: Ending;
  name: string;
  lang: Lang;
  decisions: HistoryEntry[];
  traits: L[];
  unsolved: L;
  reflections: { id: string; text: L }[];
}

const W = 1200;

export async function renderArchive(o: ArchiveOptions): Promise<void> {
  const sceneImg = await svgToImage(o.svg);
  const H = 900 + 1500;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // background
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#14110c');
  bg.addColorStop(1, '#1a1510');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // scene
  ctx.drawImage(sceneImg, 0, 0, W, 900);

  let y = 940;

  // header
  ctx.textAlign = 'left';
  ctx.fillStyle = '#c9b28a';
  ctx.font = '500 22px "Space Grotesk", sans-serif';
  ctx.fillText('Psyverse Genesis · 创世实验室', 60, y);
  y += 40;
  ctx.fillStyle = '#f3e3c0';
  ctx.font = '700 58px "Fraunces", serif';
  ctx.fillText(o.name, 60, y);
  y += 76;

  // metrics
  const resources: Resource[] = ['energy', 'materials', 'knowledge', 'trust', 'ecology', 'wellbeing'];
  resources.forEach((r) => {
    drawBar(ctx, r, o.state[r], o.lang, 60, y, W - 120);
    y += 46;
  });
  y += 30;

  // ending
  ctx.fillStyle = '#e06a4a';
  ctx.font = '600 30px "Space Grotesk", sans-serif';
  ctx.fillText('— ' + o.ending.title[o.lang] + ' —', 60, y);
  y += 50;
  ctx.fillStyle = '#d8cdb2';
  ctx.font = '400 26px "Fraunces", serif';
  y = drawWrapped(ctx, o.ending.blurb[o.lang], 60, y, W - 120, 38);
  y += 20;

  // key decisions
  ctx.fillStyle = '#c9b28a';
  ctx.font = '600 26px "Space Grotesk", sans-serif';
  ctx.fillText(o.lang === 'zh' ? '三个最关键的决定' : 'Three pivotal decisions', 60, y);
  y += 44;
  o.decisions.forEach((d, i) => {
    ctx.fillStyle = '#f3e3c0';
    ctx.font = '600 26px "Space Grotesk", sans-serif';
    ctx.fillText(`${i + 1}.  ${d.label[o.lang]}  ·  T${d.turn}`, 60, y);
    y += 38;
    ctx.fillStyle = '#b6a98d';
    ctx.font = '400 23px "Fraunces", serif';
    y = drawWrapped(ctx, d.note[o.lang], 60, y, W - 120, 34);
    y += 22;
  });
  y += 14;

  // traits + unsolved
  ctx.fillStyle = '#c9b28a';
  ctx.font = '600 26px "Space Grotesk", sans-serif';
  ctx.fillText(o.lang === 'zh' ? '本局形成的特点' : 'What this world became', 60, y);
  y += 44;
  ctx.fillStyle = '#f3e3c0';
  ctx.font = '400 26px "Space Grotesk", sans-serif';
  const traitText = o.traits.map((t) => t[o.lang]).join(' · ') || '—';
  y = drawWrapped(ctx, traitText, 60, y, W - 120, 36);
  y += 30;

  ctx.fillStyle = '#e0a34a';
  ctx.font = '600 26px "Space Grotesk", sans-serif';
  ctx.fillText(o.lang === 'zh' ? '一个尚未解决的问题' : 'One question left open', 60, y);
  y += 44;
  ctx.fillStyle = '#d8cdb2';
  ctx.font = '400 26px "Fraunces", serif';
  y = drawWrapped(ctx, o.unsolved[o.lang], 60, y, W - 120, 38);
  y += 30;

  // reflections
  ctx.fillStyle = '#c9b28a';
  ctx.font = '600 26px "Space Grotesk", sans-serif';
  ctx.fillText(o.lang === 'zh' ? '顾问们的回顾' : 'The advisors reflect', 60, y);
  y += 46;
  o.reflections.forEach((r) => {
    ctx.fillStyle = '#f3e3c0';
    ctx.font = '400 24px "Fraunces", serif';
    y = drawWrapped(ctx, r.text[o.lang], 60, y, W - 120, 34);
    y += 12;
  });
  y += 30;

  // watermark
  ctx.fillStyle = '#8a7f68';
  ctx.font = '500 20px "Space Grotesk", sans-serif';
  ctx.fillText(
    o.lang === 'zh' ? '—— 创意模拟 · Creative Simulation ——' : '—— Creative Simulation · 创意模拟 ——',
    60,
    y
  );

  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${sanitize(o.name)}-psyverse-genesis.png`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

async function svgToImage(svg: SVGSVGElement): Promise<HTMLImageElement> {
  const xml = new XMLSerializer().serializeToString(svg);
  const svg64 = btoa(unescape(encodeURIComponent(xml)));
  const img = new Image();
  img.src = 'data:image/svg+xml;base64,' + svg64;
  await img.decode();
  return img;
}

function drawBar(
  ctx: CanvasRenderingContext2D,
  r: Resource,
  value: number,
  lang: Lang,
  x: number,
  y: number,
  width: number
): void {
  ctx.fillStyle = '#d8cdb2';
  ctx.font = '500 24px "Space Grotesk", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(RESOURCE_LABEL[r][lang], x, y);
  const v = Math.round(value);
  ctx.textAlign = 'right';
  ctx.fillStyle = RES_COLOR[r];
  ctx.fillText(String(v), x + width, y);
  ctx.textAlign = 'left';
  // track
  ctx.fillStyle = '#2a251d';
  ctx.fillRect(x + 170, y - 14, width - 240, 18);
  // fill
  ctx.fillStyle = RES_COLOR[r];
  ctx.fillRect(x + 170, y - 14, (width - 240) * Math.min(1, value / 100), 18);
}

function drawWrapped(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split('');
  let line = '';
  let curY = y;
  for (const ch of words) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      line = ch;
      curY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, curY);
  return curY + lineHeight;
}

function sanitize(s: string): string {
  return s.replace(/[^\w一-鿿-]+/g, '-').replace(/^-+|-+$/g, '') || 'world';
}
