import { readFileSync } from 'node:fs';
import { THREE_VERSION as ENGINE_THREE } from '@antronic/coreva-render/core';
import { describe, expect, it } from 'vitest';
import { THREE_FILE, THREE_VERSION } from './render.ts';

describe('three.js for the live avatar', () => {
	it('is the release coreva-render is built against, installed and named in the vendor file', () => {
		const installed = JSON.parse(readFileSync('node_modules/three/package.json', 'utf8')).version;
		expect(THREE_VERSION).toBe(ENGINE_THREE);
		expect(installed).toBe(ENGINE_THREE);
		expect(THREE_FILE).toBe(`/avatar/vendor/three-${ENGINE_THREE}.webgpu.min.js`);
	});
});
