import ProjectileAnimation from './ProjectileAnimation.js';
import { playEffect } from './effects.js';

const BEAM_LAYERS = [
	{ scale: 2, color: 0xff1e1e, alpha: 0.2 },
	{ scale: 0.75, color: 0xff3b30, alpha: 0.75 },
	{ scale: 0.35, color: 0xffb3a7, alpha: 0.95 },
	{ scale: 0.12, color: 0xffffff, alpha: 1 },
];

export default class LazerProjectileAnimation extends ProjectileAnimation {
	constructor(scene, config = {}) {
		super(scene);
		this.lazerLength = config.lazerLength ?? 1500;
		this.lazerWidth = config.lazerWidth ?? 60;
		this.fadeDuration = config.fadeDuration ?? 300;
	}

	animate(data) {
		if (!this.validateData(data)) return;

		const { target, lazerLength, lazerWidth, originX, originY } = data;

		if (lazerLength) this.lazerLength = lazerLength;
		if (lazerWidth) this.lazerWidth = lazerWidth;

		const angle = Phaser.Math.Angle.Between(originX, originY, target.x, target.y);

		this.createLazerBeam(originX, originY, angle);
		playEffect(this.scene, 'muzzleFlash', originX, originY, angle);
		playEffect(this.scene, 'impact', target.x, target.y);
	}

	createLazerBeam(originX, originY, angle) {
		const lazer = this.scene.add.graphics();
		lazer.setPosition(originX, originY);
		lazer.setRotation(angle);

		BEAM_LAYERS.forEach(({ scale, color, alpha }) => {
			const width = this.lazerWidth * scale;
			lazer.fillStyle(color, alpha);
			lazer.fillRect(0, -width / 2, this.lazerLength, width);
		});

		this.animateLazerFade(lazer);
	}

	animateLazerFade(lazer) {
		this.scene.tweens.add({
			targets: lazer,
			alpha: 0,
			scaleY: 0.2,
			duration: this.fadeDuration,
			ease: 'Quad.easeIn',
			onComplete: () => lazer.destroy(),
		});
	}
}
