import { TEXT_STYLES } from '../config/fontConfig.js';
import { createMenuButton } from '../util/menuButton.js';
import { createMenuBackdrop, preloadMenuBackdrop } from '../animations/menuBackdrop.js';

export class MainMenu extends Phaser.Scene {
	constructor() {
		super({ key: 'MainMenu' });
		this.playButton = null;
	}

	preload() {
		preloadMenuBackdrop(this);
	}

	create() {
		this.scene.launch('DevOverlayScene');

		this.cameras.main.setBackgroundColor('rgba(0,0,0,0.3)');

		const { width, height } = this.game.config;
		createMenuBackdrop(this);

		const title = this.add
			.text(width / 2, height / 2 - 130, 'MONSTERTYPE', {
				...TEXT_STYLES.UI_LARGE,
				fill: '#39FF14',
				fontSize: '72px',
			})
			.setOrigin(0.5)
			.setShadow(0, 4, '#000000', 6, true, true);

		this.tweens.add({
			targets: title,
			y: title.y - 10,
			duration: 1800,
			yoyo: true,
			repeat: -1,
			ease: 'Sine.easeInOut',
		});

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
