import groundConfig from '../data/groundThemes.json';

export const TILE_SIZE = 32;
export const EMPTY_TILE = -1;

const PLAIN_TILE = 16;
const DECORATION_TILE = 24;
const VARIANTS = 8;
const PATCH_SPACING = 3;
const PATCH_THRESHOLD = 0.6;
const DECORATION_CHANCE = 0.08;

export function getThemeForWave(wave) {
	const { themes, wavesPerTheme } = groundConfig;
	return themes[Math.floor((wave - 1) / wavesPerTheme) % themes.length];
}

export function buildGroundLayout(columns, rows, random = Math.random) {
	const patches = buildCorners(columns, rows, random);
	const ground = [];
	const decorations = [];

	for (let y = 0; y < rows; y++) {
		ground.push([]);
		decorations.push([]);

		for (let x = 0; x < columns; x++) {
			const mask =
				patches[y][x] |
				(patches[y][x + 1] << 1) |
				(patches[y + 1][x] << 2) |
				(patches[y + 1][x + 1] << 3);

			ground[y].push(mask || PLAIN_TILE + Math.floor(random() * VARIANTS));
			decorations[y].push(
				!mask && random() < DECORATION_CHANCE
					? DECORATION_TILE + Math.floor(random() * VARIANTS)
					: EMPTY_TILE
			);
		}
	}

	return { ground, decorations };
}

function buildCorners(columns, rows, random) {
	const coarse = Array.from({ length: Math.ceil(rows / PATCH_SPACING) + 2 }, () =>
		Array.from({ length: Math.ceil(columns / PATCH_SPACING) + 2 }, random)
	);

	return Array.from({ length: rows + 1 }, (_, y) =>
		Array.from({ length: columns + 1 }, (_, x) => {
			const gx = x / PATCH_SPACING;
			const gy = y / PATCH_SPACING;
			const i = Math.floor(gx);
			const j = Math.floor(gy);
			const tx = gx - i;
			const ty = gy - j;
			const top = coarse[j][i] * (1 - tx) + coarse[j][i + 1] * tx;
			const bottom = coarse[j + 1][i] * (1 - tx) + coarse[j + 1][i + 1] * tx;
			return top * (1 - ty) + bottom * ty > PATCH_THRESHOLD ? 1 : 0;
		})
	);
}
