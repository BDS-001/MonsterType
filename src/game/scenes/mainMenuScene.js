import { createMenuButton } from '../util/menuButton.js';
import { createMenuBackdrop, preloadMenuBackdrop } from '../animations/menuBackdrop.js';
import { createMenuTitle, preloadMenuTitle } from '../animations/menuTitle.js';

export class MainMenu extends Phaser.Scene {
	constructor() {
		super({ key: 'MainMenu' });
		this.playButton = null;
	}

	preload() {
		preloadMenuBackdrop(this);
		preloadMenuTitle(this);
	}

	create() {
		this.scene.launch('DevOverlayScene');

		this.cameras.main.setBackgroundColor('rgba(0,0,0,0.3)');

		const { width, height } = this.game.config;
		createMenuBackdrop(this);

		createMenuTitle(this, width / 2, 152);

		this.playButton = createMenuButton(this, width / 2, height / 2, 'START GAME', this.onPlayClick);

		this.cameras.main.roundPixels = true;
	}

	onPlayClick() {
		this.input.enabled = false;
		this.scene.setVisible(false);
		this.scene.start('GameScene');
	}

	destroy() {
		super.destroy();
	}
}
