import { describe, it, expect, vi, beforeEach } from 'vitest';
import TargetManager from './TargetManager.js';
import { createMockScene } from '../../test-utils/scene.mock.js';
import { GAME_EVENTS } from '../core/GameEvents.js';

const createTarget = (word, x = 100, overrides = {}) => ({
	word,
	x,
	y: 100,
	hitIndex: 0,
	active: true,
	isDying: false,
	setLocked: vi.fn(),
	isTargetable() {
		return this.active && !this.isDying && this.hitIndex < this.word.length;
	},
	...overrides,
});

const group = (children) => ({ getChildren: () => children });

describe('TargetManager', () => {
	let scene;
	let targetManager;
	let enemies;
	let items;

	beforeEach(() => {
		enemies = [];
		items = [];
		scene = createMockScene({
			player: { x: 0, y: 100 },
			enemyManager: { getEnemies: () => group(enemies) },
			itemManager: { getItems: () => group(items) },
		});
		targetManager = new TargetManager(scene);
	});

	it('should listen for the clear target key', () => {
		expect(scene.events.on).toHaveBeenCalledWith(
			GAME_EVENTS.CLEAR_TARGET_PRESSED,
			targetManager.clear,
			targetManager
		);
	});

	it('should return null when nothing matches', () => {
		enemies.push(createTarget('banana'));

		expect(targetManager.select('a')).toBeNull();
		expect(targetManager.target).toBeNull();
	});

	it('should lock and return the closest matching target', () => {
		const far = createTarget('apple', 500);
		const near = createTarget('axe', 200);
		enemies.push(far, near);

		expect(targetManager.select('a')).toBe(near);
		expect(targetManager.target).toBe(near);
		expect(near.setLocked).toHaveBeenCalledWith(true);
		expect(far.setLocked).not.toHaveBeenCalled();
	});

	it('should consider items as well as enemies', () => {
		const item = createTarget('axe', 100);
		items.push(item);
		enemies.push(createTarget('apple', 500));

		expect(targetManager.select('a')).toBe(item);
	});

	it('should stay on the locked target when a closer one matches', () => {
		const first = createTarget('apple', 500);
		enemies.push(first);
		targetManager.select('a');
		first.hitIndex = 1;
		enemies.push(createTarget('pear', 100));

		expect(targetManager.select('p')).toBe(first);
	});

	it('should return null and keep the lock on a wrong letter', () => {
		const first = createTarget('apple', 500);
		const other = createTarget('zebra', 100);
		enemies.push(first, other);
		targetManager.select('a');
		first.hitIndex = 1;

		expect(targetManager.select('z')).toBeNull();
		expect(targetManager.target).toBe(first);
	});

	it('should move on when the locked target can no longer be targeted', () => {
		const first = createTarget('apple', 100);
		const second = createTarget('berry', 200);
		enemies.push(first, second);
		targetManager.select('a');
		first.isDying = true;

		expect(targetManager.select('b')).toBe(second);
		expect(targetManager.target).toBe(second);
	});

	it('should not touch the highlight of a destroyed target', () => {
		const first = createTarget('apple');
		enemies.push(first);
		targetManager.select('a');
		first.active = false;
		first.setLocked.mockClear();

		targetManager.select('z');

		expect(first.setLocked).not.toHaveBeenCalled();
	});

	it('should release the lock when cleared', () => {
		const first = createTarget('apple');
		enemies.push(first);
		targetManager.select('a');

		targetManager.clear();

		expect(targetManager.target).toBeNull();
		expect(first.setLocked).toHaveBeenLastCalledWith(false);
	});
});
