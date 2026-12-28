import { GAME_EVENTS } from '../../core/GameEvents.js';
import { getTargetables, sortByDistance } from '../../util/targeting.js';

export default class Weapon {
	constructor(name, description, options = {}) {
		this.name = name;
		this.description = description;
		this.maxTargets = options.maxTargets || 1;
		this.attackAnimation = options.attackAnimation ?? 'basic';
		this.maxUsages = options.maxUsages || -1;
		this.currentUsages = this.maxUsages;
		this.scene = null;
	}

	setScene(scene) {
		this.scene = scene;
	}

	fire(target, origin) {
		if (!this.hasAmmo()) return;

		const targets = [target, ...this.findExtraTargets(target, origin)];
		this.spendAmmo();
		targets.forEach((each) => each.takeDamage());
		this.emitShot(targets, origin);
	}

	findExtraTargets(primaryTarget, origin) {
		if (this.maxTargets <= 1) return [];

		const others = getTargetables(this.scene).filter((target) => target !== primaryTarget);
		return sortByDistance(others, origin).slice(0, this.maxTargets - 1);
	}

	emitShot(targets, origin) {
		targets.forEach((target) => this.emitProjectile(target, origin));
	}

	emitProjectile(target, origin, details = {}) {
		this.scene.events.emit(GAME_EVENTS.WEAPON_FIRED, {
			target,
			weapon: this,
			originX: origin.x,
			originY: origin.y,
			...details,
		});
	}

	spendAmmo() {
		if (this.maxUsages <= 0) return;

		this.currentUsages--;
		this.scene.events.emit(GAME_EVENTS.WEAPON_AMMO_CHANGED, {
			ammo: this.currentUsages,
			maxAmmo: this.maxUsages,
		});

		if (this.currentUsages <= 0) {
			this.onAmmoEmpty();
		}
	}

	onAmmoEmpty() {
		this.scene.events.emit('weapon:ammo_empty', { weapon: this });
	}

	hasAmmo() {
		return this.maxUsages === -1 || this.currentUsages > 0;
	}

	getAmmoCount() {
		return this.maxUsages === -1 ? -1 : this.currentUsages;
	}
}
