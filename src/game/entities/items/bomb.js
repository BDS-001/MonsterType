import Item from './item.js';
import { explodeBomb } from '../../animations/explosion.js';

export default class Bomb extends Item {
	constructor(scene, x, y, itemId) {
		super(scene, x, y, 'BOMB', itemId, 'bomb');
		this.damage = this.baseValue;
		this.radius = this.config.radius;
		this.validTargets = ['item', 'enemy'];
	}

	onKill() {
		this.createBlastEffect();
		this.damageTargetsInRadius();
	}

	createBlastEffect() {
		explodeBomb(this.scene, this.x, this.y, this.radius);
	}

	damageTargetsInRadius() {
		const bodies = this.scene.physics.overlapCirc(this.x, this.y, this.radius, true, false);
		const validTargets = bodies.filter((body) =>
			this.validTargets.includes(body?.gameObject?.entityType)
		);
		validTargets.forEach((body) => {
			const target = body.gameObject;
			target.takeDamage(this.damage);
		});
	}
}
