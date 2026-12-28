import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createMockScene } from '../../../test-utils/scene.mock.js';
import Crossbow from './crossbow.js';
import { getDamageableEnemiesInRadius } from '../../util/physicsUtils.js';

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

describe('Crossbow', () => {
	let crossbow;
	let mockScene;
	let mockPlayer;
	let mockTarget;

	beforeEach(() => {
		vi.clearAllMocks();

		mockPlayer = { x: 100, y: 100 };
		mockTarget = {
			id: 'target1',
			x: 200,
			y: 100,
			takeDamage: vi.fn(),
		};

		mockScene = createMockScene({ player: mockPlayer });

		crossbow = new Crossbow();
		crossbow.scene = mockScene;
	});

	it('should initialize with correct properties', () => {
		expect(crossbow.name).toBe('Crossbow');
		expect(crossbow.description).toBe('Fires bolts that ricochet between multiple enemies');
		expect(crossbow.config.attackAnimation).toBe('crossbow');
		expect(crossbow.config.maxUsages).toBe(40);
		expect(crossbow.ricochetCount).toBe(3);
		expect(crossbow.range).toBe(300);
	});

	describe('ricochet', () => {
		const enemy2 = { id: 'enemy2', x: 250, y: 100 };
		const enemy3 = { id: 'enemy3', x: 300, y: 100 };
		const enemy4 = { id: 'enemy4', x: 350, y: 100 };
		const enemy5 = { id: 'enemy5', x: 400, y: 100 };

		it('should chain up to the ricochet count', () => {
			getDamageableEnemiesInRadius.mockReturnValue([enemy2, enemy3, enemy4, enemy5]);

			expect(crossbow.findExtraTargets(mockTarget)).toEqual([enemy2, enemy3, enemy4]);
		});

		it('should stop when no target is found', () => {
			getDamageableEnemiesInRadius.mockReturnValue([]);

			expect(crossbow.findExtraTargets(mockTarget)).toEqual([]);
			expect(getDamageableEnemiesInRadius).toHaveBeenCalledWith(mockScene, 200, 100, 300);
		});

		it('should draw each bolt from the previous hit', () => {
			crossbow.emitShot([mockTarget, enemy2], mockPlayer);

			expect(mockScene.events.emit).toHaveBeenNthCalledWith(1, 'WEAPON_FIRED', {
				target: mockTarget,
				weapon: crossbow,
				originX: 100,
				originY: 100,
			});
			expect(mockScene.events.emit).toHaveBeenNthCalledWith(2, 'WEAPON_FIRED', {
				target: enemy2,
				weapon: crossbow,
				originX: 200,
				originY: 100,
			});
		});
	});

	describe('findClosestTarget', () => {
		it('should return null when no targets in radius', () => {
			getDamageableEnemiesInRadius.mockReturnValue([]);
			const visited = new Set();

			const result = crossbow.findClosestTarget(100, 100, visited);

			expect(result).toBeNull();
		});

		it('should return closest unvisited target', () => {
			const nearEnemy = { id: 'near', x: 150, y: 100, takeDamage: vi.fn() };
			const farEnemy = { id: 'far', x: 300, y: 100, takeDamage: vi.fn() };

			getDamageableEnemiesInRadius.mockReturnValue([farEnemy, nearEnemy]);
			const visited = new Set();

			const result = crossbow.findClosestTarget(100, 100, visited);

			expect(result).toBe(nearEnemy);
		});

		it('should skip visited targets', () => {
			const nearEnemy = { id: 'near', x: 150, y: 100, takeDamage: vi.fn() };
			const farEnemy = { id: 'far', x: 300, y: 100, takeDamage: vi.fn() };

			getDamageableEnemiesInRadius.mockReturnValue([nearEnemy, farEnemy]);
			const visited = new Set([nearEnemy]);

			const result = crossbow.findClosestTarget(100, 100, visited);

			expect(result).toBe(farEnemy);
		});

		it('should return null when all targets are visited', () => {
			const enemy1 = { id: 'enemy1', x: 150, y: 100, takeDamage: vi.fn() };
			const enemy2 = { id: 'enemy2', x: 200, y: 100, takeDamage: vi.fn() };

			getDamageableEnemiesInRadius.mockReturnValue([enemy1, enemy2]);
			const visited = new Set([enemy1, enemy2]);

			const result = crossbow.findClosestTarget(100, 100, visited);

			expect(result).toBeNull();
		});

		it('should use squared distance for comparison', () => {
			const enemy1 = { id: 'enemy1', x: 103, y: 104, takeDamage: vi.fn() };
			const enemy2 = { id: 'enemy2', x: 106, y: 100, takeDamage: vi.fn() };
			const enemy3 = { id: 'enemy3', x: 107, y: 100, takeDamage: vi.fn() };

			getDamageableEnemiesInRadius.mockReturnValue([enemy3, enemy2, enemy1]);
			const visited = new Set();

			const result = crossbow.findClosestTarget(100, 100, visited);

			expect(result).toBe(enemy1);
		});
	});
});
