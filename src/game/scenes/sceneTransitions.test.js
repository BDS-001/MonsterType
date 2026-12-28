import { describe, it, expect, vi } from 'vitest';
import GameScene from './gameplayScene.js';
import { HudScene } from './hudScene.js';
import { PauseScene } from './pauseScene.js';

vi.mock('phaser', () => ({
	default: { ...globalThis.Phaser, GameObjects: { Text: class {} } },
}));

const scenePlugin = () => ({
	launch: vi.fn(),
	pause: vi.fn(),
	resume: vi.fn(),
	start: vi.fn(),
	stop: vi.fn(),
});

describe('pausing', () => {
	const gameScene = (isGameOver) => {
		const scene = new GameScene();
		scene.scene = scenePlugin();
		scene.isGameOver = isGameOver;
		return scene;
	};

	it('should pause the game and open the overlay', () => {
		const scene = gameScene(false);
		scene.pauseGame({ repeat: false });

		expect(scene.scene.launch).toHaveBeenCalledWith('PauseScene');
		expect(scene.scene.pause).toHaveBeenCalled();
	});

	it.each([
		['after the player has died', true, false],
		['on a held-down key', false, true],
	])('should not pause %s', (_, isGameOver, repeat) => {
		const scene = gameScene(isGameOver);
		scene.pauseGame({ repeat });

		expect(scene.scene.launch).not.toHaveBeenCalled();
		expect(scene.scene.pause).not.toHaveBeenCalled();
	});

	it('should resume the game and close the overlay', () => {
		const pause = new PauseScene();
		pause.scene = scenePlugin();
		pause.resumeGame({ repeat: false });

		expect(pause.scene.resume).toHaveBeenCalledWith('GameScene');
		expect(pause.scene.stop).toHaveBeenCalled();
	});

	it('should end the run when returning to the menu', () => {
		const pause = new PauseScene();
		pause.scene = scenePlugin();
		pause.goToMainMenu();

		expect(pause.scene.stop).toHaveBeenCalledWith('GameScene');
		expect(pause.scene.start).toHaveBeenCalledWith('MainMenu');
	});
});

describe('HudScene lifecycle', () => {
	it('should remove every game listener it added on shutdown', () => {
		const hud = new HudScene();
		hud.game = { events: { on: vi.fn(), off: vi.fn() } };

		hud.setupEventListeners();
		hud.shutdown();

		expect(hud.game.events.off.mock.calls).toEqual(hud.game.events.on.mock.calls);
	});

	it('should start each run from fresh state', () => {
		const hud = new HudScene();
		hud.currentScore = 500;
		hud.currentWave = 9;
		hud.init();

		expect(hud.currentScore).toBe(0);
		expect(hud.currentWave).toBe(1);
	});
});
