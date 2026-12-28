import { describe, it, expect } from 'vitest';
import { buildGroundLayout, getThemeForWave, EMPTY_TILE } from './groundLayout.js';

const seeded = (seed) => () => {
	seed = (seed * 16807) % 2147483647;
	return seed / 2147483647;
};

const bit = (tile, n) => (tile < 16 ? (tile >> n) & 1 : 0);

describe('getThemeForWave', () => {
	it.each([
		[1, 'meadow'],
		[5, 'meadow'],
		[6, 'graveyard'],
		[11, 'swamp'],
		[16, 'ashland'],
		[21, 'meadow'],
	])('should use the right theme on wave %i', (wave, theme) => {
		expect(getThemeForWave(wave)).toBe(theme);
	});
});

describe('buildGroundLayout', () => {
	const columns = 17;
	const rows = 10;
	const { ground, decorations } = buildGroundLayout(columns, rows, seeded(42));

	it('should fill every cell with a tile', () => {
		expect(ground).toHaveLength(rows);
		ground.forEach((row) => {
			expect(row).toHaveLength(columns);
			row.forEach((tile) => {
				expect(tile).toBeGreaterThan(0);
				expect(tile).toBeLessThan(24);
			});
		});
	});

	it('should give neighbouring tiles matching edges', () => {
		for (let y = 0; y < rows; y++)
			for (let x = 0; x < columns; x++) {
				const tile = ground[y][x];
				if (x + 1 < columns) {
					expect(bit(ground[y][x + 1], 0)).toBe(bit(tile, 1));
					expect(bit(ground[y][x + 1], 2)).toBe(bit(tile, 3));
				}
				if (y + 1 < rows) {
					expect(bit(ground[y + 1][x], 0)).toBe(bit(tile, 2));
					expect(bit(ground[y + 1][x], 1)).toBe(bit(tile, 3));
				}
			}
	});

	it('should only decorate plain ground', () => {
		decorations.forEach((row, y) =>
			row.forEach((tile, x) => {
				if (tile !== EMPTY_TILE) expect(ground[y][x]).toBeGreaterThanOrEqual(16);
			})
		);
	});
});
