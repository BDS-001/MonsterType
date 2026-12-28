import { TEXT_STYLES } from '../config/fontConfig.js';
import { createMenuButton } from '../util/menuButton.js';

export class GameOver extends Phaser.Scene {
	constructor() {
		super({ key: 'GameOver' });
		this.playAgainButton = null;
	}

	create() {
		this.cameras.main.setBackgroundColor('rgba(0,0,0,0.3)');

		this.add
			.text(this.game.config.width / 2, this.game.config.height / 2 - 110, 'GAME OVER', {
				...TEXT_STYLES.UI_LARGE,
				color: '#ff4444',
			})
			.setOrigin(0.5)
			.setShadow(0, 4, '#000000', 6, true, true);

		const { width, height } = this.game.config;

		this.playAgainButton = createMenuButton(
			this,
			width / 2,
			height / 2,
			'PLAY AGAIN',
			this.playAgain
		);
		createMenuButton(this, width / 2, height / 2 + 90, 'MAIN MENU', this.goToMainMenu);

		this.cameras.main.roundPixels = true;
	}

	playAgain() {
		this.scene.stop('GameScene');
		this.scene.start('GameScene');
	}

	goToMainMenu() {
		this.scene.stop('GameScene');
		this.scene.start('MainMenu');
	}

	destroy() {
		super.destroy();
	}
}
