import fs from 'node:fs';
import { Resvg } from '@resvg/resvg-js';

const S = 1024;
const bg = `
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#070b26"/>
      <stop offset="0.45" stop-color="#172466"/>
      <stop offset="0.72" stop-color="#5a3f86"/>
      <stop offset="0.86" stop-color="#e58a5c"/>
      <stop offset="1" stop-color="#ffc37a"/>
    </linearGradient>
    <radialGradient id="dawn" cx="0.5" cy="0.8" r="0.55">
      <stop offset="0" stop-color="#ffd79a" stop-opacity="0.75"/>
      <stop offset="1" stop-color="#ffd79a" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${S}" height="${S}" fill="url(#sky)"/>
  <rect width="${S}" height="${S}" fill="url(#dawn)"/>
  ${[[150,170,3],[260,110,2.2],[880,300,2.6],[120,380,2],[330,250,1.6],[770,120,1.8],[930,470,1.6],[60,250,1.4],[460,90,1.6]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r*2}" fill="#fff6e0" opacity="0.85"/>`).join('')}
`;

// everything in front, drawn in a 1024 frame; `mono` draws it as one flat colour
const fg = (mono) => {
  const gold = mono ? '#fff' : 'url(#gold)';
  const dark = mono ? '#fff' : '#0b1030';
  return `
  <defs>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff3c8"/>
      <stop offset="0.5" stop-color="#f6cf78"/>
      <stop offset="1" stop-color="#d9993e"/>
    </linearGradient>
    <filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="28"/></filter>
    <radialGradient id="halo" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0.35" stop-color="#ffe3a0" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#ffe3a0" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="stone" cx="0.5" cy="0.35" r="0.7">
      <stop offset="0" stop-color="#fff1c4"/>
      <stop offset="1" stop-color="#f0b459"/>
    </radialGradient>
    <radialGradient id="door" cx="0.5" cy="0.6" r="0.6">
      <stop offset="0" stop-color="#fff4c8"/>
      <stop offset="1" stop-color="#f3b45a"/>
    </radialGradient>
  </defs>
  ${mono ? '' : `<g filter="url(#blur)" opacity="0.9"><path d="M640 150 A200 200 0 1 0 640 510 A160 160 0 1 1 640 150 Z" fill="#ffd77f"/><path d="M700 250 L714 300 L764 314 L714 328 L700 378 L686 328 L636 314 L686 300 Z" fill="#ffd77f"/></g>`}
  <!-- crescent -->
  <path d="M640 150 A200 200 0 1 0 640 510 A160 160 0 1 1 640 150 Z" fill="${gold}"/>
  <!-- star -->
  <path d="M700 250 L714 300 L764 314 L714 328 L700 378 L686 328 L636 314 L686 300 Z" fill="${gold}"/>
  <!-- masjid on the horizon -->
  <g fill="${dark}">
    <path d="M362 700 V612 Q362 540 512 500 Q662 540 662 612 V700 Z"/>
    <path d="M505 500 L512 468 L519 500 Z"/>
    <rect x="300" y="520" width="34" height="180"/>
    <path d="M296 522 h42 l-21 -48 z"/>
    <rect x="690" y="520" width="34" height="180"/>
    <path d="M686 522 h42 l-21 -48 z"/>
    <rect x="270" y="690" width="484" height="22" rx="6"/>
  </g>
  ${mono ? '' : '<path d="M488 700 V646 Q512 614 536 646 V700 Z" fill="url(#door)"/>'}
  <!-- the dhikr path: stepping stones rising to the door -->
  ${[[512,930,150,38],[470,840,118,30],[528,770,88,23],[500,722,58,15]].map(([x,y,rx,ry],k)=>`
    ${mono ? '' : `<ellipse cx="${x}" cy="${y+10}" rx="${rx}" ry="${ry}" fill="#5a2f2a" opacity="0.6"/>`}
    <ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${mono ? '#fff' : 'url(#stone)'}"/>`).join('')}
`;
};

const svg = (inner, transparent = false) => `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">${transparent ? '' : ''}${inner}</svg>`;
const scaled = (inner, k) => `<g transform="translate(${(S - S * k) / 2} ${(S - S * k) / 2}) scale(${k})">${inner}</g>`;
const render = (s, out, w = S) => fs.writeFileSync(out, new Resvg(s, { fitTo: { mode: 'width', value: w }, background: 'rgba(0,0,0,0)' }).render().asPng());

const out = process.argv[2];
render(svg(bg + fg(false)), `${out}/icon.png`);
render(svg(bg), `${out}/android-icon-background.png`);
render(svg(scaled(fg(false), 0.72)), `${out}/android-icon-foreground.png`);
render(svg(scaled(fg(true), 0.72)), `${out}/android-icon-monochrome.png`);
render(svg(scaled(fg(false), 0.9)), `${out}/splash-icon.png`);
render(svg(bg + fg(false)), `${out}/favicon.png`, 48);
// preview: the full icon, and the adaptive one inside a circle mask, at phone sizes
const prev = `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="520" viewBox="0 0 1400 520"><rect width="1400" height="520" fill="#2b2b2b"/>
 <g transform="translate(20 20) scale(0.47)"><rect width="1024" height="1024" rx="220" fill="#000"/><clipPath id="r"><rect width="1024" height="1024" rx="220"/></clipPath><g clip-path="url(#r)">${bg + fg(false)}</g></g>
 <g transform="translate(520 20) scale(0.47)"><clipPath id="c"><circle cx="512" cy="512" r="512"/></clipPath><g clip-path="url(#c)">${bg}${scaled(fg(false), 0.72)}</g></g>
 <g transform="translate(1020 40) scale(0.18)"><clipPath id="c2"><circle cx="512" cy="512" r="512"/></clipPath><g clip-path="url(#c2)">${bg}${scaled(fg(false), 0.72)}</g></g>
 <g transform="translate(1250 40) scale(0.09)"><clipPath id="c3"><circle cx="512" cy="512" r="512"/></clipPath><g clip-path="url(#c3)">${bg}${scaled(fg(false), 0.72)}</g></g>
 <g transform="translate(1020 280) scale(0.2)"><rect width="1024" height="1024" fill="#333"/>${scaled(fg(true), 0.72)}</g>
</svg>`;
render(prev, `${out}/preview.png`, 1400);
