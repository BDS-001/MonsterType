import BaseManager from '../core/BaseManager.js';
import { GAME_EVENTS } from '../core/GameEvents.js';
import { getTargetables, sortByDistance } from '../util/targeting.js';

export default class TargetManager extends BaseManager {
	target = null;

	constructor(scene) {
		super(scene);
		this.subscribe(GAME_EVENTS.CLEAR_TARGET_PRESSED, this.clear);
	}

	select(letter) {
		if (!this.target?.isTargetable()) {
			this.setTarget(this.findClosest(letter));
		}

		return this.target?.word[this.target.hitIndex] === letter ? this.target : null;
	}

	clear() {
		this.setTarget(null);
	}

	setTarget(target) {
		if (this.target === target) return;

		if (this.target?.active) this.target.setLocked(false);
		target?.setLocked(true);
		this.target = target;
	}

	findClosest(letter) {
		const matches = getTargetables(this.scene).filter(
			(target) => target.word[target.hitIndex] === letter
		);

		return sortByDistance(matches, this.scene.player)[0] ?? null;
	}
}
