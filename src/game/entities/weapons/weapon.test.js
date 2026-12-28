import { describe, it, expect, vi, beforeEach } from 'vitest';
import Weapon from './weapon.js';
import { createMockScene } from '../../../test-utils/scene.mock.js';
import { GAME_EVENTS } from '../../core/GameEvents.js';

describe('Weapon', () => {
	let weapon;
	let scene;
	let target;
	const origin = { x: 100, y: 200 };

	beforeEach(() => {
		scene = createMockScene();
		target = { takeDamage: vi.fn() };
		weapon = new Weapon('Test Weapon', 'A test weapon description', { maxUsages: 10 });
		weapon.setScene(scene);
	});

	it('should use default values when options are not provided', () => {
		const defaultWeapon = new Weapon('Default', 'Default weapon');

		expect(defaultWeapon.maxTargets).toBe(1);
		expect(defaultWeapon.attackAnimation).toBe('basic');
		expect(defaultWeapon.maxUsages).toBe(-1);
		expect(defaultWeapon.scene).toBeNull();
	});

	describe('fire', () => {
		it('should damage the target and announce the shot', () => {
			weapon.fire(target, origin);

			expect(target.takeDamage).toHaveBeenCalledTimes(1);
			expect(scene.events.emit).toHaveBeenCalledWith(GAME_EVENTS.WEAPON_FIRED, {
				target,
				weapon,
				originX: 100,
				originY: 200,
			});
		});

		it('should damage extra targets and use one ammo', () => {
			const extra = { takeDamage: vi.fn() };
			weapon.findExtraTargets = () => [extra];

			weapon.fire(target, origin);

			expect(extra.takeDamage).toHaveBeenCalledTimes(1);
			expect(weapon.currentUsages).toBe(9);
			expect(scene.events.emit).toHaveBeenCalledWith(GAME_EVENTS.WEAPON_AMMO_CHANGED, {
				ammo: 9,
				maxAmmo: 10,
			});
		});

		it('should not fire without ammo', () => {
			weapon.currentUsages = 0;

			weapon.fire(target, origin);

			expect(target.takeDamage).not.toHaveBeenCalled();
		});

		it('should report empty ammo after the last shot', () => {
			weapon.currentUsages = 1;

			weapon.fire(target, origin);

			expect(scene.events.emit).toHaveBeenCalledWith('weapon:ammo_empty', { weapon });
		});

		it('should not count ammo for unlimited weapons', () => {
			const unlimited = new Weapon('Unlimited', 'Unlimited ammo');
			unlimited.setScene(scene);

			unlimited.fire(target, origin);

			expect(unlimited.currentUsages).toBe(-1);
			expect(scene.events.emit).not.toHaveBeenCalledWith(
				GAME_EVENTS.WEAPON_AMMO_CHANGED,
				expect.any(Object)
			);
		});
	});

	describe('findExtraTargets', () => {
		const createTarget = (x, targetable = true) => ({ x, y: 0, isTargetable: () => targetable });
		const group = (children) => ({ getChildren: () => children });

		const setScene = (enemies, items) => {
			weapon.setScene(
				createMockScene({
					enemyManager: { getEnemies: () => group(enemies) },
					itemManager: { getItems: () => group(items) },
				})
			);
		};

		it('should pick the nearest enemies and items whatever their letters', () => {
			const primary = createTarget(10);
			const near = createTarget(20);
			const item = createTarget(30);
			const far = createTarget(90);
			setScene([primary, far, near], [item]);
			weapon.maxTargets = 3;

			expect(weapon.findExtraTargets(primary, { x: 0, y: 0 })).toEqual([near, item]);
		});

		it('should skip targets that cannot be targeted', () => {
			const primary = createTarget(10);
			setScene([primary, createTarget(20, false)], []);
			weapon.maxTargets = 3;

			expect(weapon.findExtraTargets(primary, { x: 0, y: 0 })).toEqual([]);
		});

		it('should pick nothing for a single target weapon', () => {
			const primary = createTarget(10);
			setScene([primary, createTarget(20)], []);

			expect(weapon.findExtraTargets(primary, { x: 0, y: 0 })).toEqual([]);
		});
	});

	it('should spend ammo before damaging, so a weapon candy can swap weapons', () => {
		const order = [];
		scene.events.emit = vi.fn((event) => order.push(event));
		target.takeDamage = () => order.push('damage');

		weapon.fire(target, origin);

		expect(order.indexOf(GAME_EVENTS.WEAPON_AMMO_CHANGED)).toBeLessThan(order.indexOf('damage'));
	});

	describe('ammo', () => {
		it('should report remaining ammo', () => {
			weapon.currentUsages = 7;
			expect(weapon.hasAmmo()).toBe(true);
			expect(weapon.getAmmoCount()).toBe(7);

			weapon.currentUsages = 0;
			expect(weapon.hasAmmo()).toBe(false);
		});

		it('should report -1 for unlimited weapons', () => {
			const unlimited = new Weapon('Unlimited', 'Unlimited ammo');

			expect(unlimited.hasAmmo()).toBe(true);
			expect(unlimited.getAmmoCount()).toBe(-1);
		});
	});
});
