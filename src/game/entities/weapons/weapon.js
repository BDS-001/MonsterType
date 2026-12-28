import { GAME_EVENTS } from '../../core/GameEvents.js';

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
		this.setupEventListeners();
	}

	setupEventListeners() {
		this.scene.events.on(GAME_EVENTS.TARGETS_SELECTED, this.handleTargetsSelected, this);
	}

	removeEventListeners() {
		this.scene.events.off(GAME_EVENTS.TARGETS_SELECTED, this.handleTargetsSelected, this);
	}

	fire() {
		return true;
	}

	handleTargetsSelected(weaponFireData) {
		if (weaponFireData.weapon !== this) return;
		this.performFiring(weaponFireData);
	}

	performFiring(weaponFireData) {
		if (this.currentUsages === 0) return;

		const { targets, originX, originY } = weaponFireData;
		targets.forEach((target) => {
			this.shotEffect(target);
			this.emitShot(target, originX, originY);
		});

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

	emitShot(target, originX, originY) {
		this.scene.events.emit(GAME_EVENTS.WEAPON_FIRED, { target, weapon: this, originX, originY });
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

	shotEffect(target) {
		target.takeDamage();
	}
}
