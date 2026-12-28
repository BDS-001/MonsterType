import ProjectileAnimation from './ProjectileAnimation.js';
import { playEffect } from './effects.js';
import { gameSettings } from '../core/constants.js';

const MUZZLE_DISTANCE = 40;

export default class BasicProjectileAnimation extends ProjectileAnimation {
	textureKey = 'basicShot';
	speed = 3;

	animate(data) {
		if (!this.validateData(data)) return;

		const { target, impactX, impactY, originX, originY } = data;

		const toX = impactX ?? target.x;
		const toY = impactY ?? target.y;
		const start = this.fireFromMuzzle(originX, originY, toX, toY);

		this.launch(start.x, start.y, toX, toY, () => playEffect(this.scene, 'impact', toX, toY));
	}

	fireFromMuzzle(originX, originY, toX, toY) {
		const player = this.getPlayer();
		if (!player || player.x !== originX || player.y !== originY) {
			return { x: originX, y: originY };
		}

		const angle = Phaser.Math.Angle.Between(originX, originY, toX, toY);
		const reach = Math.min(
			MUZZLE_DISTANCE,
			Phaser.Math.Distance.Between(originX, originY, toX, toY) / 2
		);
		const x = originX + Math.cos(angle) * reach;
		const y = originY + Math.sin(angle) * reach;
		playEffect(this.scene, 'muzzleFlash', x, y, angle);

		return { x, y };
	}

	launch(fromX, fromY, toX, toY, onArrive) {
		const sprite = this.scene.add.sprite(fromX, fromY, this.textureKey);
		sprite.setScale(gameSettings.SPRITE_SCALE);
		sprite.setRotation(Phaser.Math.Angle.Between(fromX, fromY, toX, toY));
		sprite.play(this.textureKey);

		this.scene.tweens.add({
			targets: sprite,
			x: toX,
			y: toY,
			duration: Phaser.Math.Distance.Between(fromX, fromY, toX, toY) / this.speed,
			onComplete: () => {
				sprite.destroy();
				onArrive?.();
			},
		});
	}
}
