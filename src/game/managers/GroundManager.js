import BaseManager from '../core/BaseManager.js';
import { GAME_EVENTS } from '../core/GameEvents.js';
import { gameSettings } from '../core/constants.js';
import { buildGroundLayout, getThemeForWave, TILE_SIZE } from '../util/groundLayout.js';

const GROUND_DEPTH = -100;
const FADE_MS = 1500;

export default class GroundManager extends BaseManager {
	constructor(scene) {
		super(scene);
		this.theme = null;
		this.map = null;
		this.subscribeGame(GAME_EVENTS.WAVE_STARTED, this.handleWaveStarted);
	}

	handleWaveStarted({ waveNumber }) {
		const theme = getThemeForWave(waveNumber);
		if (theme !== this.theme) this.showTheme(theme);
	}

	showTheme(theme) {
		const previous = this.map;
		this.theme = theme;
		this.map = this.buildMap(theme);

		if (!previous) return;

		const layers = this.map.layers.map((layer) => layer.tilemapLayer);
		layers.forEach((layer) => layer.setAlpha(0));
		this.scene.tweens.add({
			targets: layers,
			alpha: 1,
			duration: FADE_MS,
			onComplete: () => previous.destroy(),
		});
	}

	buildMap(theme) {
		const tileSize = TILE_SIZE * gameSettings.SPRITE_SCALE;
		const { width, height } = this.scene.cameras.main;
		const columns = Math.ceil(width / tileSize);
		const rows = Math.ceil(height / tileSize);
		const { ground, decorations } = buildGroundLayout(columns, rows);

		const map = this.scene.make.tilemap({
			tileWidth: TILE_SIZE,
			tileHeight: TILE_SIZE,
			width: columns,
			height: rows,
		});
		const tileset = map.addTilesetImage(`ground-${theme}`, `ground-${theme}`, TILE_SIZE, TILE_SIZE);

		for (const [name, tiles] of Object.entries({ ground, decorations })) {
			const layer = map.createBlankLayer(name, tileset);
			layer.setScale(gameSettings.SPRITE_SCALE).setDepth(GROUND_DEPTH);
			layer.putTilesAt(tiles, 0, 0);
		}

		return map;
	}
}
