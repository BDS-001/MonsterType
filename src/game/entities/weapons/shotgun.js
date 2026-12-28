import Weapon from './weapon.js';
import { getDamageableEnemiesInRadius } from '../../util/physicsUtils.js';

export default class Shotgun extends Weapon {
	constructor() {
		super('Shotgun', 'Spreads pellets in a cone, hitting multiple enemies', {
			attackAnimation: 'shotgun',
			maxUsages: 30,
		});
		this.halfAngle = 0.6;
		this.maxRange = 1200;
		this.pelletFxCount = 16;
	}

	findExtraTargets(primaryTarget) {
		return this.findConeTargets(primaryTarget);
	}

	emitShot([primaryTarget], origin) {
		this.emitProjectile(primaryTarget, origin, {
			pelletFxCount: this.pelletFxCount,
			halfAngle: this.halfAngle,
			maxRange: this.maxRange,
		});
	}

	findConeTargets(primaryTarget) {
		const player = this.scene.player;
		if (!player) return [];

		const targets = getDamageableEnemiesInRadius(this.scene, player.x, player.y, this.maxRange);
		if (!targets.length) return [];

		const dx = primaryTarget.x - player.x;
		const dy = primaryTarget.y - player.y;
		const dirLenSq = dx * dx + dy * dy;
		if (dirLenSq === 0) return [];

		const invDirLen = 1 / Math.sqrt(dirLenSq);
		const dirX = dx * invDirLen;
		const dirY = dy * invDirLen;
		const cosThreshSq = Math.cos(this.halfAngle) ** 2;

		const coneTargets = [];
		for (const target of targets) {
			if (target === primaryTarget) continue;

			const ex = target.x - player.x;
			const ey = target.y - player.y;
			const distSq = ex * ex + ey * ey;
			if (distSq === 0) continue;

			const dot = dirX * ex + dirY * ey;
			if (dot <= 0) continue;
			if (dot * dot >= cosThreshSq * distSq) {
				coneTargets.push(target);
			}
		}

		return coneTargets;
	}
}
