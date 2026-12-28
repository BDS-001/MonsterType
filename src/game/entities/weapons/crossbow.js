import Weapon from './weapon.js';
import { getDamageableEnemiesInRadius } from '../../util/physicsUtils.js';

export default class Crossbow extends Weapon {
	constructor() {
		super('Crossbow', 'Fires bolts that ricochet between multiple enemies', {
			attackAnimation: 'crossbow',
			maxUsages: 40,
		});
		this.ricochetCount = 3;
		this.range = 300;
	}

	findExtraTargets(primaryTarget) {
		const visited = new Set([primaryTarget]);
		const chain = [];
		let from = primaryTarget;

		while (chain.length < this.ricochetCount) {
			from = this.findClosestTarget(from.x, from.y, visited);
			if (!from) break;

			visited.add(from);
			chain.push(from);
		}

		return chain;
	}

	emitShot(targets, origin) {
		let from = origin;
		targets.forEach((target) => {
			this.emitProjectile(target, from);
			from = target;
		});
	}

	findClosestTarget(fromX, fromY, visited) {
		const targets = getDamageableEnemiesInRadius(this.scene, fromX, fromY, this.range);
		if (!targets.length) return null;

		let closest = null;
		let closestDist = Infinity;
		for (const target of targets) {
			if (visited.has(target)) continue;
			const dist = (target.x - fromX) ** 2 + (target.y - fromY) ** 2;
			if (dist < closestDist) {
				closestDist = dist;
				closest = target;
			}
		}
		return closest;
	}
}
