// Ghi danh sách hình (khối IMG) và tiếng (khối AUDIO) vào app/sw.js, MỖI FILE KÈM MÃ BĂM NỘI DUNG: 'audio/x.mp3?v=1a2b3c4d'.
// Service worker giữ hình + tiếng trong một kho dùng lâu dài và chỉ tải file có mã băm mới (SPEC-v6 D.5):
// cập nhật app không phải tải lại toàn bộ vài MB hình / tiếng. Test build.test.js báo nếu mã băm cũ.
// Chạy: node scripts/sw-media.mjs   (gen-audio.py và get-images.mjs tự gọi)
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = path.join(path.dirname(path.dirname(fileURLToPath(import.meta.url))), 'app');

/** Mã băm 8 ký tự của nội dung file. */
export const hashOf = (buf) => createHash('sha1').update(buf).digest('hex').slice(0, 8);

async function list(dir, ext) {
  const out = [];
  for (const e of await readdir(path.join(APP, dir), { withFileTypes: true })) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) out.push(...await list(rel, ext));
    else if (e.name.endsWith(ext)) out.push(rel);
  }
  return out.sort();
}

async function block(files) {
  const lines = [];
  for (const f of files) lines.push(`  '${f}?v=${hashOf(await readFile(path.join(APP, f)))}',\n`);
  return lines.join('');
}

export async function updateSwMedia() {
  const swFile = path.join(APP, 'sw.js');
  let sw = await readFile(swFile, 'utf8');
  const img = await block(await list('img', '.webp'));
  const audio = await block(await list('audio', '.mp3'));
  sw = sw.replace(/(  \/\/ IMG-BEGIN[^\n]*\n)[\s\S]*?(  \/\/ IMG-END)/, (_, a, b) => a + img + b);
  sw = sw.replace(/(  \/\/ AUDIO-BEGIN[^\n]*\n)[\s\S]*?(  \/\/ AUDIO-END)/, (_, a, b) => a + audio + b);
  await writeFile(swFile, sw);
  return { img: img.split('\n').length - 1, audio: audio.split('\n').length - 1 };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const n = await updateSwMedia();
  console.log(`sw.js: ${n.img} hình, ${n.audio} tiếng (kèm mã băm)`);
}
