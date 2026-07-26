import sharp from "sharp";
import { promises as fs } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.resolve(__dirname, "..", "public");
const LOGO = path.resolve(PUBLIC, "images", "logo.png");

const GOLD = { r: 200, g: 155, b: 60 };
const WHITE = { r: 255, g: 255, b: 255 };

const SIZES = [
  { name: "favicon-16x16.png", size: 16 },
  { name: "favicon-32x32.png", size: 32 },
  { name: "apple-touch-icon.png", size: 180 },
  { name: "android-chrome-192x192.png", size: 192 },
  { name: "android-chrome-512x512.png", size: 512 },
];

async function makeFavicon(size) {
  const padding = Math.max(2, Math.round(size * 0.12));
  const innerSize = size - padding * 2;
  const logoSize = Math.round(innerSize * 0.75);
  const logoOffset = Math.round((innerSize - logoSize) / 2) + padding;

  // Create circular white background with thin gold border
  const circle = Buffer.from(
    `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <circle cx="${size / 2}" cy="${size / 2}" r="${size / 2 - 0.5}" fill="#FFFFFF" stroke="#C89B3C" stroke-width="${Math.max(0.5, size * 0.04)}"/>
    </svg>`
  );

  // Composite logo on top
  const logo = await sharp(LOGO)
    .resize(logoSize, logoSize, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  return await sharp(circle)
    .composite([
      {
        input: logo,
        top: logoOffset,
        left: logoOffset,
      },
    ])
    .png()
    .toBuffer();
}

async function main() {
  const outDir = path.resolve(PUBLIC);
  for (const { name, size } of SIZES) {
    const buf = await makeFavicon(size);
    await fs.writeFile(path.join(outDir, name), buf);
    console.log(`Created ${name} (${size}x${size}) — ${buf.length} bytes`);
  }

  // Generate favicon.ico from 32x32 PNG (simple approach: just use the 32x32 PNG as ICO)
  // For a proper ICO, we'd need a more complex approach, but we can use the 32x32 PNG
  const png32 = await fs.readFile(path.join(outDir, "favicon-32x32.png"));
  await fs.writeFile(path.join(outDir, "favicon.ico"), png32);
  console.log("Created favicon.ico (from 32x32 PNG)");

  // Also create a multi-size ico using a simple approach
  // For full browser support, create 16x16 as well
  const png16 = await fs.readFile(path.join(outDir, "favicon-16x16.png"));
  // Rewrite favicon.ico as the 16x16 (more universal fallback)
  await fs.writeFile(path.join(outDir, "favicon.ico"), png16);
  console.log("Updated favicon.ico (from 16x16 PNG)");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
