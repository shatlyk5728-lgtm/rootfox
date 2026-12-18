const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");
const pngToIco = require("png-to-ico");
(async () => {
  const svg = fs.readFileSync(path.join(__dirname, "../build/icon.svg"));
  const png = await sharp(svg).resize(256, 256).png().toBuffer();
  const ico = await pngToIco(png);
  fs.mkdirSync(path.join(__dirname, "../build"), { recursive: true });
  fs.writeFileSync(path.join(__dirname, "../build/rootfox.ico"), ico);
})().catch(err => { console.error(err); process.exit(1); });
