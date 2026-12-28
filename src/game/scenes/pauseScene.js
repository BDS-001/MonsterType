import { TEXT_STYLES } from '../config/fontConfig.js';
import { createMenuButton } from '../util/menuButton.js';

export class PauseScene extends Phaser.Scene {
	constructor() {
		super({ key: 'PauseScene' });
	}

	create() {
		this.cameras.main.setBackgroundColor('rgba(0,0,0,0.3)');

		const { width, height } = this.game.config;

		this.add
			.text(width / 2, height / 2, 'PAUSED\n\nPress ESC to Resume', {
				...TEXT_STYLES.UI_LARGE,
				align: 'center',
			})
			.setOrigin(0.5)
			.setShadow(0, 4, '#000000', 6, true, true);

		createMenuButton(this, width / 2, height / 2 + 150, 'MAIN MENU', this.goToMainMenu);

		this.input.keyboard.on('keydown-ESC', this.resumeGame, this);

		this.cameras.main.roundPixels = true;
	}

	resumeGame(event) {
		if (event?.repeat) return;

		this.scene.resume('GameScene');
		this.scene.stop();
	}

	goToMainMenu() {
		this.scene.stop('GameScene');
		this.scene.start('MainMenu');
	}
}
