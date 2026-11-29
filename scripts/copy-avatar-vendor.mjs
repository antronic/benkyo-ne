// Copies the files the avatar loads at run time (not bundled by Vite) into static/avatar/vendor/:
//   three-<version>.webgpu.min.js  Coreva Render's live 3D engine loads it from threeUrl (src/lib/avatar/render.ts)
//   mediapipe/*.{js,wasm}          the selfie reader's WebAssembly (src/lib/avatar/selfie.ts)
// The folder is git-ignored and rebuilt by `npm run build` and `npm run dev`. The service worker
// does not precache /avatar/ (src/service-worker/index.ts): each file is cached on first use.
//
// Since r171 three ships no minified build, and its WebGPU build is two modules (three.webgpu.js
// imports three.core.js, 3.7 MB together). esbuild bundles them into one minified module, as r170's
// three.webgpu.min.js was. The version is in the file name, so a runtime cache that still holds an
// older three.js never hands it to a newer engine.
import { build } from 'esbuild';
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const mod = (name) => join(root, 'node_modules', name);
const out = join(root, 'static/avatar/vendor');
mkdirSync(join(out, 'mediapipe'), { recursive: true });

const three = mod('three');
const { version } = JSON.parse(readFileSync(join(three, 'package.json'), 'utf8'));
const threeFile = `three-${version}.webgpu.min.js`;
for (const f of readdirSync(out)) if (f.startsWith('three') && f !== threeFile) rmSync(join(out, f));
await build({
	entryPoints: [join(three, 'build/three.webgpu.js')],
	outfile: join(out, threeFile),
	bundle: true,
	minify: true,
	format: 'esm',
	target: 'es2020',
	legalComments: 'none',
	banner: { js: `/** three.js ${version} (WebGPU build), MIT, https://threejs.org/ */` },
	tsconfigRaw: {},
	logLevel: 'warning'
});

const mp = join(mod('@mediapipe/tasks-vision'), 'wasm');
for (const f of readdirSync(mp)) if (f.startsWith('vision_wasm_internal.')) copyFileSync(join(mp, f), join(out, 'mediapipe', f));
console.log(`avatar vendor files copied to static/avatar/vendor (${threeFile})`);
