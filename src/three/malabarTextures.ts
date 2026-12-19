import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface MalabarTextureSet {
  asphalt: THREE.CanvasTexture;
  promenadeTile: THREE.CanvasTexture;
  sand: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
  terracottaRoof: THREE.CanvasTexture;
  lighthouseStripe: THREE.CanvasTexture;
  water: THREE.CanvasTexture;
  facadeWarm: THREE.CanvasTexture;
  facadeTeal: THREE.CanvasTexture;
  facadeTerracotta: THREE.CanvasTexture;
  sandBump: THREE.CanvasTexture;
  waterBump: THREE.CanvasTexture;
  warehouseMetal: THREE.CanvasTexture;
  crossroadAsphalt: THREE.CanvasTexture;
  sidewalkConcrete: THREE.CanvasTexture;
  signWelcome: THREE.CanvasTexture;
  signTea: THREE.CanvasTexture;
  signGarage: THREE.CanvasTexture;
  signBillboard: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  facadeBump: THREE.CanvasTexture;
  roofBump: THREE.CanvasTexture;
  runwayAsphalt: THREE.CanvasTexture;
  glassTowerFacade: THREE.CanvasTexture;
  signAirport: THREE.CanvasTexture;
  signShop: THREE.CanvasTexture;
  signHarbor: THREE.CanvasTexture;
  signRange: THREE.CanvasTexture;
  dispose: () => void;
}

export function createMalabarTextures(maxAnisotropy: number): MalabarTextureSet {
  // Asphalt road with richer aggregate, wet sheen variation & crisp dashed center line
  const [asphC, asphCtx] = makeCanvas(512, 512);
  asphCtx.fillStyle = '#2d2b2a';
  asphCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8500; i++) {
    const shade = 34 + Math.floor(Math.random() * 34);
    asphCtx.fillStyle = `rgb(${shade},${shade - 1},${shade - 2})`;
    asphCtx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  // Tire track wear bands
  asphCtx.fillStyle = 'rgba(18,17,16,0.28)';
  asphCtx.fillRect(92, 0, 74, 512);
  asphCtx.fillRect(346, 0, 74, 512);
  // Edge lines
  asphCtx.fillStyle = 'rgba(235,222,202,0.34)';
  asphCtx.fillRect(10, 0, 8, 512);
  asphCtx.fillRect(494, 0, 8, 512);
  // Dashed center line
  asphCtx.fillStyle = '#f0c766';
  for (let y = 16; y < 512; y += 96) {
    asphCtx.fillRect(250, y, 12, 54);
  }
  const asphalt = finalizeTexture(asphC, maxAnisotropy, 1, 16);

  // Promenade cobblestone
  const [tileC, tileCtx] = makeCanvas(256, 256);
  tileCtx.fillStyle = '#867666';
  tileCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) {
    const offset = row % 2 === 0 ? 0 : 16;
    for (let col = -1; col < 9; col++) {
      const tone = 168 + ((row * 17 + col * 31) % 24) - 12;
      tileCtx.fillStyle = `rgb(${tone}, ${tone - 16}, ${tone - 32})`;
      tileCtx.fillRect(col * 32 + offset + 2, row * 32 + 2, 28, 28);
    }
  }
  const promenadeTile = finalizeTexture(tileC, maxAnisotropy, 4, 24);

  // Sandy beach (warm golden-cream Malabar sand)
  const [sandC, sandCtx] = makeCanvas(256, 256);
  sandCtx.fillStyle = '#e5c994';
  sandCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 8) {
    sandCtx.fillStyle = y % 16 === 0 ? 'rgba(255,246,220,0.28)' : 'rgba(179,140,86,0.22)';
    sandCtx.fillRect(0, y, 256, 3);
  }
  for (let i = 0; i < 4200; i++) {
    const v = 190 + Math.floor(Math.random() * 55);
    sandCtx.fillStyle = `rgba(${v},${v - 22},${v - 58},0.42)`;
    sandCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const sand = finalizeTexture(sandC, maxAnisotropy, 10, 14);

  // Sand wind-ripple bump map
  const [sbC, sbCtx] = makeCanvas(256, 256);
  sbCtx.fillStyle = '#808080';
  sbCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 10) {
    const g = sbCtx.createLinearGradient(0, y, 0, y + 10);
    g.addColorStop(0, '#5a5a5a');
    g.addColorStop(0.5, '#b8b8b8');
    g.addColorStop(1, '#5a5a5a');
    sbCtx.fillStyle = g;
    sbCtx.fillRect(0, y, 256, 10);
  }
  const sandBump = finalizeTexture(sbC, maxAnisotropy, 8, 12, false);

  // Tropical grass
  const [grassC, grassCtx] = makeCanvas(256, 256);
  grassCtx.fillStyle = '#476f38';
  grassCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3000; i++) {
    const g = 96 + Math.floor(Math.random() * 56);
    grassCtx.fillStyle = `rgba(${Math.floor(g * 0.62)}, ${g}, ${Math.floor(g * 0.42)}, 0.48)`;
    grassCtx.fillRect(Math.random() * 256, Math.random() * 256, 3, 4);
  }
  const grass = finalizeTexture(grassC, maxAnisotropy, 14, 14);

  // Terracotta Mangalore roof tiles
  const [roofC, roofCtx] = makeCanvas(256, 256);
  roofCtx.fillStyle = '#8b3e26';
  roofCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 10; col++) {
      const x = col * 26 + (row % 2 ? 13 : 0);
      const y = row * 22;
      const r = 165 + ((row * 13 + col * 7) % 35) - 18;
      roofCtx.fillStyle = `rgb(${r}, ${Math.floor(r * 0.43)}, ${Math.floor(r * 0.25)})`;
      roofCtx.fillRect(x, y, 22, 18);
      roofCtx.fillStyle = 'rgba(40,14,8,0.35)';
      roofCtx.fillRect(x, y + 16, 22, 3);
    }
  }
  const terracottaRoof = finalizeTexture(roofC, maxAnisotropy, 2, 2);

  // Red & white lighthouse stripe
  const [lhC, lhCtx] = makeCanvas(256, 512);
  const bands = 6;
  const bh = 512 / bands;
  for (let i = 0; i < bands; i++) {
    lhCtx.fillStyle = i % 2 === 0 ? '#c83a2d' : '#f2e8da';
    lhCtx.fillRect(0, i * bh, 256, bh);
  }
  const lighthouseStripe = finalizeTexture(lhC, maxAnisotropy, 1, 1);

  // Arabian Sea water surface ripples (rich turquoise gradient + sunlight glints)
  const [watC, watCtx] = makeCanvas(256, 256);
  const wGrad = watCtx.createLinearGradient(0, 0, 256, 256);
  wGrad.addColorStop(0, '#0a7180');
  wGrad.addColorStop(0.5, '#199da8');
  wGrad.addColorStop(1, '#085566');
  watCtx.fillStyle = wGrad;
  watCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 65; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const w = 16 + Math.random() * 52;
    watCtx.fillStyle = i % 3 === 0 ? 'rgba(225, 252, 255, 0.34)' : 'rgba(130, 228, 236, 0.2)';
    watCtx.fillRect(x, y, w, 2.5);
  }
  const water = finalizeTexture(watC, maxAnisotropy, 12, 16);

  // Water wave bump map
  const [wbC, wbCtx] = makeCanvas(256, 256);
  wbCtx.fillStyle = '#808080';
  wbCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) {
    for (let x = 0; x < 256; x += 48) {
      const wg = wbCtx.createRadialGradient(x + 24, y + 8, 2, x + 24, y + 8, 24);
      wg.addColorStop(0, '#cfcfcf');
      wg.addColorStop(1, '#6a6a6a');
      wbCtx.fillStyle = wg;
      wbCtx.fillRect(x, y, 48, 16);
    }
  }
  const waterBump = finalizeTexture(wbC, maxAnisotropy, 12, 16, false);

  // Corrugated steel industrial warehouse siding
  const [whC, whCtx] = makeCanvas(256, 256);
  whCtx.fillStyle = '#5c6670';
  whCtx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 12) {
    whCtx.fillStyle = 'rgba(255,255,255,0.12)';
    whCtx.fillRect(x, 0, 4, 256);
    whCtx.fillStyle = 'rgba(18,22,26,0.22)';
    whCtx.fillRect(x + 6, 0, 4, 256);
  }
  whCtx.fillStyle = '#ffb020';
  whCtx.fillRect(0, 210, 256, 18);
  const warehouseMetal = finalizeTexture(whC, maxAnisotropy, 2, 1);

  // Colonial facade generator
  function makeFacade(base: string, trim: string, shutter: string): THREE.CanvasTexture {
    const [c, ctx] = makeCanvas(256, 256);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = trim;
    ctx.fillRect(0, 118, 256, 12);
    ctx.fillRect(0, 242, 256, 14);
    ctx.fillRect(0, 0, 256, 10);
    const winXs = [36, 108, 180];
    winXs.forEach((wx) => {
      ctx.fillStyle = trim;
      ctx.fillRect(wx - 4, 34, 48, 66);
      ctx.fillStyle = '#2d3b43';
      ctx.fillRect(wx + 2, 40, 36, 54);
      ctx.fillStyle = 'rgba(255, 198, 112, 0.34)';
      ctx.fillRect(wx + 4, 42, 16, 50);
      ctx.fillStyle = shutter;
      ctx.fillRect(wx - 10, 40, 10, 54);
      ctx.fillRect(wx + 40, 40, 10, 54);
    });
    ctx.fillStyle = trim;
    ctx.fillRect(28, 148, 66, 94);
    ctx.fillStyle = '#4c2c1b';
    ctx.fillRect(34, 154, 54, 88);
    ctx.fillStyle = '#ffd59b';
    ctx.globalAlpha = 0.28;
    ctx.fillRect(38, 158, 20, 42);
    ctx.globalAlpha = 1;
    ctx.fillStyle = trim;
    ctx.fillRect(132, 156, 92, 62);
    ctx.fillStyle = '#29353c';
    ctx.fillRect(138, 162, 80, 50);
    ctx.fillStyle = 'rgba(255, 188, 92, 0.38)';
    ctx.fillRect(142, 166, 72, 22);
    return finalizeTexture(c, maxAnisotropy, 1, 1);
  }

  const facadeWarm = makeFacade('#eed8b5', '#fff2dd', '#2e7d6c');
  const facadeTeal = makeFacade('#c2ddd6', '#f2ece1', '#9c452d');
  const facadeTerracotta = makeFacade('#e5b092', '#f7e7d3', '#235a58');

  // Crossroad asphalt (aggregate wear + subtle edge lines, no sideways center stripe)
  const [crC, crCtx] = makeCanvas(512, 256);
  crCtx.fillStyle = '#2c2a29';
  crCtx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 6500; i++) {
    const shade = 34 + Math.floor(Math.random() * 30);
    crCtx.fillStyle = `rgb(${shade},${shade - 1},${shade - 2})`;
    crCtx.fillRect(Math.random() * 512, Math.random() * 256, 2, 2);
  }
  crCtx.fillStyle = 'rgba(20,19,18,0.28)';
  crCtx.fillRect(0, 44, 512, 46);
  crCtx.fillRect(0, 166, 512, 46);
  crCtx.fillStyle = 'rgba(240,199,102,0.52)';
  for (let x = 18; x < 512; x += 84) {
    crCtx.fillRect(x, 124, 48, 8);
  }
  crCtx.fillStyle = 'rgba(235,222,202,0.34)';
  crCtx.fillRect(0, 8, 512, 6);
  crCtx.fillRect(0, 242, 512, 6);
  const crossroadAsphalt = finalizeTexture(crC, maxAnisotropy, 3, 1);

  // Raised concrete sidewalk slabs
  const [swC, swCtx] = makeCanvas(256, 256);
  swCtx.fillStyle = '#a89f93';
  swCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const tone = 152 + ((row * 19 + col * 11) % 24) - 10;
      swCtx.fillStyle = `rgb(${tone},${tone - 5},${tone - 12})`;
      swCtx.fillRect(col * 64 + 3, row * 64 + 3, 58, 58);
    }
  }
  const sidewalkConcrete = finalizeTexture(swC, maxAnisotropy, 2, 28);

  // Crisp Indian shop / landmark signboard canvas generator
  function makeSign(
    title: string,
    subtitle: string,
    bg: string,
    border: string,
    fg: string,
    subFg: string
  ): THREE.CanvasTexture {
    const [c, ctx] = makeCanvas(512, 160);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = border;
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 496, 144);
    ctx.fillStyle = fg;
    ctx.font = 'bold 54px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 256, 66);
    ctx.fillStyle = subFg;
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText(subtitle, 256, 118);
    return finalizeTexture(c, maxAnisotropy, 1, 1);
  }

  const signWelcome = makeSign('VETRI NAGAR', 'COASTAL DISTRICT · OLD TOWN', '#14232e', '#f5b041', '#fff3cf', '#5eead4');
  const signTea = makeSign('MALABAR TEA', 'FILTER COFFEE · 24 HRS', '#4a1d14', '#f5b041', '#ffe4b5', '#fcd34d');
  const signGarage = makeSign('MANI GARAGE', 'REPAIR · NITRO · RESPRAY', '#0b2f35', '#2dd4bf', '#ecfeff', '#fbbf24');
  const signBillboard = makeSign('THE VEILED SKY', 'RISE OF THE STAR KING · [TAB]', '#0e1624', '#f5b041', '#ffffff', '#5eead4');
  const signAirport = makeSign('VETRI AIRPORT', 'TERMINAL 01 · COASTAL AIR', '#0d2238', '#38bdf8', '#f0f9ff', '#fbbf24');
  const signShop = makeSign('STAR ARMORY', 'MEDKIT · AMMO · GEAR · [B]', '#2e1612', '#f59e0b', '#fef3c7', '#fb7185');
  const signHarbor = makeSign('HARBOR DOCK', 'DRIVABLE SHIP · SWIM ZONE', '#092c34', '#2dd4bf', '#ecfeff', '#fde047');
  const signRange = makeSign('SHOOTING RANGE', 'HIT 8 TARGETS · WIN ₹2,500', '#2b1b0a', '#fb923c', '#ffedd5', '#facc15');

  // Asphalt micro-aggregate bump map (linear space)
  const [abC, abCtx] = makeCanvas(256, 256);
  abCtx.fillStyle = '#7e7e7e';
  abCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 6000; i++) {
    const v = 90 + Math.floor(Math.random() * 80);
    abCtx.fillStyle = `rgb(${v},${v},${v})`;
    abCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const asphaltBump = finalizeTexture(abC, maxAnisotropy, 1, 16, false);

  // Stucco plaster + recessed window bump map
  const [fbC, fbCtx] = makeCanvas(256, 256);
  fbCtx.fillStyle = '#999999';
  fbCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    const v = 135 + Math.floor(Math.random() * 45);
    fbCtx.fillStyle = `rgb(${v},${v},${v})`;
    fbCtx.fillRect(Math.random() * 256, Math.random() * 256, 3, 2);
  }
  [36, 108, 180].forEach((wx) => {
    fbCtx.fillStyle = '#383838';
    fbCtx.fillRect(wx + 2, 40, 36, 54);
  });
  fbCtx.fillStyle = '#323232';
  fbCtx.fillRect(34, 154, 54, 88);
  fbCtx.fillRect(138, 162, 80, 50);
  const facadeBump = finalizeTexture(fbC, maxAnisotropy, 1, 1, false);

  // Terracotta tile ridge bump map
  const [rbC, rbCtx] = makeCanvas(256, 256);
  rbCtx.fillStyle = '#606060';
  rbCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 10; col++) {
      const x = col * 26 + (row % 2 ? 13 : 0);
      const y = row * 22;
      rbCtx.fillStyle = '#cfcfcf';
      rbCtx.fillRect(x, y, 21, 15);
    }
  }
  const roofBump = finalizeTexture(rbC, maxAnisotropy, 2, 2, false);

  // Airport runway concrete/asphalt with bold painted centerline & threshold bars
  const [rwC, rwCtx] = makeCanvas(512, 1024);
  rwCtx.fillStyle = '#26292e';
  rwCtx.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 9000; i++) {
    const shade = 30 + Math.floor(Math.random() * 34);
    rwCtx.fillStyle = `rgb(${shade},${shade},${shade + 2})`;
    rwCtx.fillRect(Math.random() * 512, Math.random() * 1024, 2, 2);
  }
  rwCtx.fillStyle = '#f8fafc';
  rwCtx.fillRect(18, 0, 14, 1024);
  rwCtx.fillRect(480, 0, 14, 1024);
  for (let y = 36; y < 988; y += 110) {
    rwCtx.fillRect(248, y, 16, 62);
  }
  // Piano-key threshold markings at both ends
  for (let k = 0; k < 6; k++) {
    const x = 68 + k * 64;
    rwCtx.fillRect(x, 22, 34, 86);
    rwCtx.fillRect(x, 916, 34, 86);
  }
  const runwayAsphalt = finalizeTexture(rwC, maxAnisotropy, 1, 1);

  // Central City glass curtain wall facade (warm lit offices + dark reflective panes)
  const [gtC, gtCtx] = makeCanvas(256, 512);
  gtCtx.fillStyle = '#1e3242';
  gtCtx.fillRect(0, 0, 256, 512);
  for (let row = 0; row < 16; row++) {
    for (let col = 0; col < 8; col++) {
      const lit = (row * 7 + col * 13) % 5 === 0 || (row * 3 + col * 11) % 7 === 0;
      gtCtx.fillStyle = lit ? '#f8d28d' : (row + col) % 2 === 0 ? '#2b4d66' : '#213c52';
      gtCtx.fillRect(col * 32 + 3, row * 32 + 4, 26, 22);
      if (!lit) {
        gtCtx.fillStyle = 'rgba(148,210,235,0.22)';
        gtCtx.fillRect(col * 32 + 4, row * 32 + 5, 11, 20);
      }
    }
    gtCtx.fillStyle = '#111b24';
    gtCtx.fillRect(0, row * 32 + 28, 256, 4);
  }
  const glassTowerFacade = finalizeTexture(gtC, maxAnisotropy, 2, 2);

  const all = [
    asphalt,
    promenadeTile,
    sand,
    sandBump,
    grass,
    terracottaRoof,
    lighthouseStripe,
    water,
    waterBump,
    warehouseMetal,
    crossroadAsphalt,
    sidewalkConcrete,
    signWelcome,
    signTea,
    signGarage,
    signBillboard,
    asphaltBump,
    facadeBump,
    roofBump,
    runwayAsphalt,
    glassTowerFacade,
    signAirport,
    signShop,
    signHarbor,
    signRange,
    facadeWarm,
    facadeTeal,
    facadeTerracotta,
  ];

  return {
    asphalt,
    promenadeTile,
    sand,
    sandBump,
    grass,
    terracottaRoof,
    lighthouseStripe,
    water,
    waterBump,
    warehouseMetal,
    crossroadAsphalt,
    sidewalkConcrete,
    signWelcome,
    signTea,
    signGarage,
    signBillboard,
    asphaltBump,
    facadeBump,
    roofBump,
    runwayAsphalt,
    glassTowerFacade,
    signAirport,
    signShop,
    signHarbor,
    signRange,
    facadeWarm,
    facadeTeal,
    facadeTerracotta,
    dispose: () => {
      all.forEach((t) => t.dispose());
    },
  };
}
