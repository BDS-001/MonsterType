import { describe, it, expect, vi, beforeEach } from 'vitest';
import mockPhaser from '../../../test-utils/phaser.mock.js';
import { createMockScene } from '../../../test-utils/scene.mock.js';
import LazerGun from './lazer.js';
import { getDamageableEnemiesInRadius } from '../../util/physicsUtils.js';

mockPhaser();

vi.mock('./weapon.js', () => ({
	default: class Weapon {
		constructor(name, description, config) {
			this.name = name;
			this.description = description;
			this.config = config;
		}

		emitProjectile(target, origin, details = {}) {
			this.scene.events.emit('WEAPON_FIRED', {
				target,
				weapon: this,
				originX: origin.x,
				originY: origin.y,
				...details,
			});
		}
	},
}));

vi.mock('../../util/physicsUtils.js', () => ({
	getDamageableEnemiesInRadius: vi.fn(),
}));

describe('LazerGun', () => {
	let lazer;
	let mockScene;
	let mockPlayer;
	let mockTarget;

	beforeEach(() => {
		mockPlayer = { x: 100, y: 100 };
		mockTarget = {
			id: 'target1',
			x: 200,
			y: 100,
			takeDamage: vi.fn(),
		};

		mockScene = createMockScene({ player: mockPlayer });

		lazer = new LazerGun();
		lazer.scene = mockScene;
	});

	it('should initialize with correct properties', () => {
		expect(lazer.name).toBe('Lazer Gun');
		expect(lazer.lazerLength).toBe(1500);
		expect(lazer.lazerWidth).toBe(60);
		expect(lazer.config.maxUsages).toBe(20);
	});

	it('should draw one beam at the primary target', () => {
		lazer.emitShot([mockTarget, { x: 250, y: 100 }], mockPlayer);

		expect(mockScene.events.emit).toHaveBeenCalledTimes(1);
		expect(mockScene.events.emit).toHaveBeenCalledWith('WEAPON_FIRED', {
			target: mockTarget,
			weapon: lazer,
			lazerLength: 1500,
			lazerWidth: 60,
			originX: 100,
			originY: 100,
		});
	});

	it('should pick enemies in line with the laser', () => {
		const inLine = { x: 250, y: 100 };
		const outOfLine = { x: 250, y: 200 };
		const behind = { x: 50, y: 100 };
		getDamageableEnemiesInRadius.mockReturnValue([mockTarget, inLine, outOfLine, behind]);

		expect(lazer.findExtraTargets(mockTarget)).toEqual([inLine]);
	});
});
