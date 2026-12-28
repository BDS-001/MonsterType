import Weapon from './weapon.js';
import { getDamageableEnemiesInRadius } from '../../util/physicsUtils.js';

export default class LazerGun extends Weapon {
	constructor() {
		super('Lazer Gun', 'Powerful laser beam that pierces through multiple enemies in a line', {
			attackAnimation: 'lazer',
			maxUsages: 20,
		});
		this.lazerLength = 1500;
		this.lazerWidth = 60;
	}

	findExtraTargets(primaryTarget) {
		const player = this.scene.player;
		if (!player) return [];

		const targets = getDamageableEnemiesInRadius(this.scene, player.x, player.y, this.lazerLength);
		const angle = Phaser.Math.Angle.Between(player.x, player.y, primaryTarget.x, primaryTarget.y);
		const laserDirX = Math.cos(angle);
		const laserDirY = Math.sin(angle);

		return targets.filter((target) => {
			if (target === primaryTarget) return false;

			const toTargetX = target.x - player.x;
			const toTargetY = target.y - player.y;
			if (toTargetX * laserDirX + toTargetY * laserDirY <= 0) return false;

			return Math.abs(toTargetX * laserDirY - toTargetY * laserDirX) <= this.lazerWidth;
		});
	}

	emitShot([primaryTarget], origin) {
		this.emitProjectile(primaryTarget, origin, {
			lazerLength: this.lazerLength,
			lazerWidth: this.lazerWidth,
		});
	}
}
