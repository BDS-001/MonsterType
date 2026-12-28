import { TEXT_STYLES } from '../config/fontConfig.js';

export function createMenuButton(scene, x, y, label, onClick) {
	const button = scene.add.text(x, y, label, TEXT_STYLES.UI_LARGE).setOrigin(0.5);
	button.setInteractive({ useHandCursor: true });
	button.on('pointerdown', onClick, scene);

	const scaleTo = (scale) => {
		scene.tweens.killTweensOf(button);
		scene.tweens.add({
			targets: button,
			scaleX: scale,
			scaleY: scale,
			duration: 120,
			ease: 'Sine.easeOut',
		});
	};
	button.on('pointerover', () => scaleTo(7 / 6));
	button.on('pointerout', () => scaleTo(1));

	return button;
}
