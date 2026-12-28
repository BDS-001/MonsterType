import { describe, it, expect } from 'vitest';
import mockPhaser from '../../test-utils/phaser.mock.js';
import TypedEntity from './typedEntity.js';
import Enemy from './enemies/enemy.js';

mockPhaser();

const state = (overrides = {}) => ({
	active: true,
	isDying: false,
	word: 'ab',
	hitIndex: 0,
	...overrides,
});

describe('isTargetable', () => {
	const isTargetable = (overrides) => TypedEntity.prototype.isTargetable.call(state(overrides));

	it('should accept a living entity with letters left', () => {
		expect(isTargetable()).toBe(true);
	});

	it.each([
		['destroyed', { active: false }],
		['dying', { isDying: true }],
		['fully typed', { hitIndex: 2 }],
	])('should reject a %s entity', (_, overrides) => {
		expect(isTargetable(overrides)).toBe(false);
	});

	it('should reject an enemy that is off screen', () => {
		const enemy = state({ isEnemyOnScreen: () => false });

		expect(Enemy.prototype.isTargetable.call(enemy)).toBe(false);
	});
});
