import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const brandDir = path.join(root, 'public', 'brand');

async function buildIcoFromPngs(pngBuffers) {
  // Minimal valid ICO container wrapping PNG images (Windows/modern browsers support PNG inside ICO)
  const count = pngBuffers.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // icon type
  header.writeUInt16LE(count, 4);

  let offset = 6 + count * 16;
  const entries = [];
  for (const { size, data } of pngBuffers) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size === 256 ? 0 : size, 0);
    entry.writeUInt8(size === 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2); // colors
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // planes
    entry.writeUInt16LE(32, 6); // bpp
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    entries.push(entry);
  }
  return Buffer.concat([header, ...entries, ...pngBuffers.map((b) => b.data)]);
}

async function main() {
  const logoMarkSvg = fs.readFileSync(path.join(brandDir, 'logo-mark.svg'));
  const wordmarkLightSvg = fs.readFileSync(path.join(brandDir, 'logo-wordmark-light.svg'));
  const wordmarkDarkSvg = fs.readFileSync(path.join(brandDir, 'logo-wordmark-dark.svg'));
  const ogSvg = fs.readFileSync(path.join(brandDir, 'og-share.svg'));

  await sharp(logoMarkSvg).resize(512, 512).png().toFile(path.join(brandDir, 'logo-icon.png'));
  await sharp(logoMarkSvg).resize(180, 180).png().toFile(path.join(brandDir, 'apple-touch-icon.png'));
  await sharp(wordmarkLightSvg).resize(840, 192).png().toFile(path.join(brandDir, 'logo.png'));
  await sharp(wordmarkDarkSvg).resize(840, 192).png().toFile(path.join(brandDir, 'logo-dark.png'));
  await sharp(ogSvg).resize(1200, 630).png().toFile(path.join(brandDir, 'og-share.png'));

  const png16 = await sharp(logoMarkSvg).resize(16, 16).png().toBuffer();
  const png32 = await sharp(logoMarkSvg).resize(32, 32).png().toBuffer();
  const png48 = await sharp(logoMarkSvg).resize(48, 48).png().toBuffer();

  fs.writeFileSync(path.join(brandDir, 'favicon-32.png'), png32);
  fs.mkdirSync(path.join(root, 'src', 'app'), { recursive: true });
  fs.writeFileSync(path.join(root, 'src', 'app', 'icon.png'), png48);
  fs.copyFileSync(path.join(brandDir, 'logo-mark.svg'), path.join(root, 'public', 'favicon.svg'));

  const ico = await buildIcoFromPngs([
    { size: 16, data: png16 },
    { size: 32, data: png32 },
    { size: 48, data: png48 },
  ]);
  fs.writeFileSync(path.join(root, 'public', 'favicon.ico'), ico);
  console.log('Generated PNG, favicon.ico, apple-touch-icon.png, and og-share.png assets.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
