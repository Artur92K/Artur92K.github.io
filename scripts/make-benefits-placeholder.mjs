// Generates a flat placeholder cover (1024x572) for the "benefits" post.
// Usage: node scripts/make-benefits-placeholder.mjs
import sharp from 'sharp';

const W = 1024, H = 572;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="#0f1626"/>
<polygon points="0,572 0,430 260,572" fill="#16213a"/>
<polygon points="1024,0 1024,170 780,0" fill="#16213a"/>
<rect x="70" y="60" width="90" height="14" rx="3" fill="#1b2a4a"/>
<rect x="70" y="84" width="60" height="14" rx="3" fill="#1b2a4a"/>
<!-- stand -->
<polygon points="512,170 556,500 468,500" fill="#1e3a6e"/>
<rect x="400" y="500" width="224" height="22" rx="6" fill="#1b2a4a"/>
<!-- beam (tilted: benefits side lower) -->
<g transform="rotate(-6 512 170)">
  <rect x="172" y="162" width="680" height="16" rx="8" fill="#3b82f6"/>
  <line x1="200" y1="170" x2="150" y2="330" stroke="#2f5fb3" stroke-width="5"/>
  <line x1="200" y1="170" x2="250" y2="330" stroke="#2f5fb3" stroke-width="5"/>
  <line x1="824" y1="170" x2="774" y2="330" stroke="#2f5fb3" stroke-width="5"/>
  <line x1="824" y1="170" x2="874" y2="330" stroke="#2f5fb3" stroke-width="5"/>
</g>
<circle cx="512" cy="170" r="22" fill="#60a5fa"/>
<circle cx="512" cy="170" r="9" fill="#0f1626"/>
<!-- left pan: career (laptop + up arrow) -->
<g transform="translate(0,-71)">
  <path d="M130 399 H270 Q262 428 200 428 Q138 428 130 399Z" fill="#3b82f6"/>
  <rect x="158" y="330" width="84" height="54" rx="5" fill="#1e3a6e" stroke="#60a5fa" stroke-width="4"/>
  <rect x="146" y="384" width="108" height="9" rx="4" fill="#60a5fa"/>
  <polygon points="200,340 222,368 208,368 208,378 192,378 192,368 178,368" fill="#facc15"/>
</g>
<!-- right pan: benefits (gift box) -->
<g transform="translate(0,34)">
  <path d="M704 399 H844 Q836 428 774 428 Q712 428 704 399Z" fill="#3b82f6"/>
  <rect x="732" y="344" width="84" height="55" rx="4" fill="#1e3a6e" stroke="#60a5fa" stroke-width="4"/>
  <rect x="724" y="330" width="100" height="18" rx="4" fill="#2f5fb3"/>
  <rect x="767" y="330" width="14" height="69" fill="#facc15"/>
  <circle cx="760" cy="322" r="9" fill="none" stroke="#facc15" stroke-width="4"/>
  <circle cx="788" cy="322" r="9" fill="none" stroke="#facc15" stroke-width="4"/>
</g>
<circle cx="880" cy="450" r="7" fill="#ef4444"/><circle cx="140" cy="470" r="6" fill="#22c55e"/>
<text x="1008" y="556" font-family="Helvetica,Arial,sans-serif" font-size="13" fill="#3a4a6b" text-anchor="end">placeholder</text>
</svg>`;

await sharp(Buffer.from(svg)).png({ palette: true, compressionLevel: 9 })
  .toFile('public/assets/images/benefits-cover-placeholder.png');
console.log('ok');
