// KARANG LEDGER's entrypoint (Node 22, standard library only). The game is game/: plain static
// files a desktop browser loads offline (index.html and its ES modules, no library, no network).
// This program copies game/ and screenshots/ beside it to the output directory and writes
// dossier.json there, the summary the judge reads, using the vendored make.fun library.
//
// Play it locally with `node serve.ts` (http://localhost:8080). Outside the grader's container,
// MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps (reference/gate.json). text_max_bytes shapes the dossier's bytes; the
// rest refuse an entry the scorer would refuse: over 4 screenshots or one over 256 KiB, over 993
// files or 48 MiB of game files, or a path under game/ over 1000 bytes. game/ counts beside
// /output's own 1000-entry cap, its screenshots/ and dossier.json.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  mkdirSync(outDir, { recursive: true });
  cpSync(join(root, 'game'), join(outDir, 'game'), { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  if (existsSync(join(root, 'screenshots'))) cpSync(join(root, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

handIn();
try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, CAPS));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal. Print every one we can find, each path with the cap
  // it is over, and exit 1: the grader keeps a run's output from you, so read it here first.
  console.error(refusalReport(outDir, 'game', CAPS, err));
  process.exitCode = 1;
}

// ---- dossier refusals ----

/** Number with thousands separators, as the cap messages read. */
function n(value: number): string {
  return value.toLocaleString('en-US');
}

/** The cap for one key, if the caps name it. */
function capFor(caps: DossierCaps, rootName: 'game' | 'app', key: 'max_files' | 'max_bytes' | 'path_max_bytes'): number | undefined {
  const named = (caps as unknown as Record<string, number | undefined>)[`${rootName}_${key}`];
  return named;
}

function isDir(path: string): boolean {
  try {
    return lstatSync(path).isDirectory();
  } catch {
    return false;
  }
}

/**
 * Every refusal buildDossier would make of `dir` under `caps`, one line each, where buildDossier
 * itself stops at the first: a cap (`dossier cap:`) with the path over it and what was measured,
 * or another rule a file breaks (`dossier:`). `rootName` is the directory handed in, game or app.
 * It reads only directory listings and each screenshot's first 8 bytes.
 */
function dossierRefusals(dir: string, rootName: 'game' | 'app', caps: DossierCaps): string[] {
  const found: string[] = [];
  const tree = join(dir, rootName);
  const maxEntries = capFor(caps, rootName, 'max_files') ?? Infinity;
  const maxTreeBytes = capFor(caps, rootName, 'max_bytes') ?? Infinity;
  const maxPathBytes = capFor(caps, rootName, 'path_max_bytes') ?? GAME_PATH_MAX_BYTES;

  // game/ (or app/): walk every file and directory, summing file sizes and counting entries.
  if (!isDir(tree)) {
    found.push(`dossier: ${rootName}/ is missing or not a directory (it is a directory of static files, its index.html at its root)`);
  } else {
    const files: { path: string; bytes: number }[] = [];
    const dirs: string[] = [];
    const tooLong: string[] = [];
    const perTop = new Map<string, number>();
    let entries = 0;
    const walk = (rel: string): void => {
      const shown = rel === '' ? `${rootName}/` : `${rootName}/${rel}/`;
      let listing;
      try {
        listing = readdirSync(rel === '' ? tree : join(tree, rel), { withFileTypes: true });
      } catch {
        found.push(`dossier: ${shown} cannot be read`);
        return;
      }
      for (const item of listing) {
        const path = rel === '' ? item.name : `${rel}/${item.name}`;
        const pathBytes = Buffer.byteLength(path);
        if (pathBytes > maxPathBytes) tooLong.push(`dossier cap: ${rootName}/${path} is a path of ${n(pathBytes)} bytes (max ${n(maxPathBytes)})`);
        entries++;
        if (rel !== '') {
          const top = path.split('/')[0]!;
          perTop.set(top, (perTop.get(top) ?? 0) + 1);
        }
        const stat = lstatSync(join(tree, path));
        if (stat.isDirectory()) {
          dirs.push(path);
          walk(path);
        } else if (stat.isFile()) {
          files.push({ path, bytes: stat.size });
        } else {
          found.push(`dossier: ${rootName}/${path} is a symbolic link or special file (${rootName}/ holds plain files and directories only)`);
        }
      }
    };
    walk('');
    found.push(...tooLong.slice(0, 5));
    if (tooLong.length > 5) found.push(`dossier cap: ... and ${n(tooLong.length - 5)} more paths under ${rootName}/ over ${n(maxPathBytes)} bytes`);
    if (entries > maxEntries) {
      const worst = [...perTop].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([top, count]) => `${rootName}/${top}/ (${n(count)})`);
      found.push(`dossier cap: ${rootName}/ has ${n(entries)} files and directories (max ${n(maxEntries)})${worst.length > 0 ? `; the most in ${worst.join(', ')}` : ''}`);
    }
    const treeBytes = files.reduce((sum, file) => sum + file.bytes, 0);
    if (treeBytes > maxTreeBytes) {
      const largest = [...files].sort((a, b) => b.bytes - a.bytes).slice(0, 3).map((file) => `${rootName}/${file.path} (${n(file.bytes)} bytes)`);
      found.push(`dossier cap: ${rootName}/'s files come to ${n(treeBytes)} bytes (max ${n(maxTreeBytes)}); the largest: ${largest.join(', ')}`);
    }
    const page = files.find((file) => file.path === 'index.html');
    if (dirs.includes('index.html')) found.push(`dossier: ${rootName}/index.html is a directory, not the page`);
    else if (page === undefined) found.push(`dossier: ${rootName}/index.html is missing (the page a browser opens, at ${rootName}'s root)`);
    else if (page.bytes > INDEX_HTML_MAX_BYTES) found.push(`dossier cap: ${rootName}/index.html is ${n(page.bytes)} bytes (max ${n(INDEX_HTML_MAX_BYTES)})`);
  }

  // screenshots/: its plain files whose names do not start with '.', in name order.
  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!isDir(shotsDir)) {
    found.push('dossier: screenshots/ is missing or not a directory (it holds your PNG or JPEG screenshots, the first by name the cover)');
  } else {
    let listing;
    try {
      listing = readdirSync(shotsDir, { withFileTypes: true });
    } catch {
      found.push('dossier: screenshots/ cannot be read');
      listing = [];
    }
    const shots = listing.filter((item) => item.isFile() && !item.name.startsWith('.')).map((item) => item.name).sort();
    if (shots.length === 0) found.push('dossier: screenshots/ holds no image (the first by name is the cover)');
    if (shots.length > maxShots) found.push(`dossier cap: screenshots/ has ${n(shots.length)} files (max ${n(maxShots)}): ${shots.join(', ')}`);
    const pngHead = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      const path = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) found.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      const bytes = lstatSync(path).size;
      if (bytes > maxShotBytes) found.push(`dossier cap: screenshots/${name} is ${n(bytes)} bytes (max ${n(maxShotBytes)})`);
      const head = Buffer.alloc(8);
      const fd = openSync(path, 'r');
      try {
        readSync(fd, head, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      const jpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!head.equals(pngHead) && !jpeg) found.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG (screenshots/ holds only the images: keep a file such as shots.json beside it)`);
    }
  }
  return found;
}

/** What main.ts prints on stderr when buildDossier refuses: every refusal found, then its own words. */
function refusalReport(dir: string, rootName: 'game' | 'app', caps: DossierCaps, err: Error): string {
  let found: string[] = [];
  try {
    found = dossierRefusals(dir, rootName, caps);
  } catch {
    // A file that went away mid-walk: buildDossier's own words below still name what it refused.
  }
  if (found.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  const lines = found.map((line) => `  ${line}`);
  lines.push(`(buildDossier stopped at the first it met: ${err.message})`);
  lines.unshift(`main.ts: no dossier.json written: buildDossier refuses this entry (${found.length === 1 ? '1 reason' : `${found.length} reasons`}):`);
  return lines.join('\n');
}
