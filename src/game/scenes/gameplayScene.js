import Phaser from 'phaser';
import Player from '../entities/player';
import EnemyManager from '../managers/EnemyManager';
import ItemManager from '../managers/ItemManager';
import TargetManager from '../managers/TargetManager';
import WaveManager from '../managers/WaveManager';
import WeaponManager from '../managers/WeaponManager';
import InputManager from '../managers/InputManager';
import CollisionManager from '../managers/CollisionManager';
import StateManager from '../managers/StateManager';
import ScoreMultiplierManager from '../managers/ScoreMultiplierManager';
import { createEffectAnimations } from '../animations/effects.js';
import AttackAnimationManager from '../managers/AttackAnimationManager';
import EnvironmentalEffectsManager from '../managers/EnvironmentalEffectsManager';
import { GAME_EVENTS } from '../core/GameEvents';
import GroundManager from '../managers/GroundManager';
import groundThemes from '../data/groundThemes.json';

export default class GameScene extends Phaser.Scene {
	constructor() {
		super('GameScene');

		this.player = null;
	}

	preload() {
		const spriteFrame = { frameWidth: 32, frameHeight: 32 };

		this.load.image('player', 'assets/players/player.png');
		this.load.spritesheet('zombie', 'assets/enemies/zombieWalk.png', spriteFrame);
		this.load.spritesheet('ghost', 'assets/enemies/ghostWalk.png', spriteFrame);
		this.load.spritesheet('mummy', 'assets/enemies/mummyWalk.png', spriteFrame);
		this.load.spritesheet('slime', 'assets/enemies/slimeWalk.png', spriteFrame);
		for (const theme of groundThemes.themes) {
			this.load.image(`ground-${theme}`, `assets/environment/${theme}Tiles.png`);
		}
		this.load.spritesheet('basicShot', 'assets/weapons/bulletAnim.png', {
			frameWidth: 32,
			frameHeight: 16,
		});
		this.load.spritesheet('arrowShot', 'assets/weapons/boltAnim.png', {
			frameWidth: 32,
			frameHeight: 16,
		});
		this.load.spritesheet('pelletShot', 'assets/weapons/pelletAnim.png', {
			frameWidth: 16,
			frameHeight: 8,
		});
		this.load.spritesheet('muzzleFlash', 'assets/effects/muzzleFlash.png', {
			frameWidth: 24,
			frameHeight: 24,
		});
		this.load.spritesheet('impact', 'assets/effects/impact.png', spriteFrame);
		this.load.spritesheet('explosion', 'assets/effects/explosion.png', {
			frameWidth: 96,
			frameHeight: 96,
		});
		this.load.spritesheet('blastPuff', 'assets/effects/blastPuff.png', spriteFrame);
		this.load.spritesheet('hudHeart', 'assets/ui/hudHeart.png', {
			frameWidth: 16,
			frameHeight: 16,
		});
		this.load.image('wrapperEnd', 'assets/effects/wrapperEnd.png');
		this.load.image('sprinkle', 'assets/effects/sprinkle.png');

		const candies = [
			'bomb',
			'medkit',
			'healthUp',
			'shield',
			'randomWeapon',
			'blizzard',
			'scoreMultiplier',
			'thunderstorm',
		];
		for (const candy of candies) {
			this.load.spritesheet(candy, `assets/items/${candy}Candy.png`, spriteFrame);
		}
		this.load.image('snowflake', 'assets/effects/snowflake.png');
	}

	create() {
		this.isGameOver = false;

		createEffectAnimations(this);
		this.groundManager = new GroundManager(this);
		this.setupEventListeners();

		this.cameras.main.roundPixels = true;

		this.inputManager = new InputManager(this);
		this.stateManager = new StateManager(this);
		this.scoreMultiplierManager = new ScoreMultiplierManager(this);
		this.environmentalEffectsManager = new EnvironmentalEffectsManager(this);
		this.enemyManager = new EnemyManager(this);
		this.itemManager = new ItemManager(this);
		this.targetManager = new TargetManager(this);
		this.weaponManager = new WeaponManager(this);
		this.attackAnimationManager = new AttackAnimationManager(this);
		this.waveManager = new WaveManager(this);

		this.game.registry.set('scoreMultiplierManager', this.scoreMultiplierManager);
		this.scene.launch('HudScene');

		this.createPlayer();
		this.waveManager.startWaves();

		this.collisionManager = new CollisionManager(this);
	}

	setupEventListeners() {
		this.game.events.on(GAME_EVENTS.GAME_OVER, this.handleGameOver, this);
		this.events.on(GAME_EVENTS.WAVE_SPAWN_ITEMS, this.handleSpawnItems, this);
		this.input.keyboard.on('keydown-ESC', this.pauseGame, this);
		this.events.once('shutdown', this.shutdown, this);
	}

	handleSpawnItems(itemCounts) {
		this.itemManager.spawnItemsFromCounts(itemCounts);
	}

	pauseGame(event) {
		if (event?.repeat || this.isGameOver) return;

		this.scene.launch('PauseScene');
		this.scene.pause();
	}

	handleGameOver() {
		this.isGameOver = true;
		this.scene.pause();
		this.scene.launch('GameOver');
	}

	createPlayer() {
		const centerX = this.game.config.width / 2;
		const centerY = this.game.config.height / 2;
		this.player = new Player(this, centerX, centerY);
	}

	update(time, delta) {
		this.enemyManager.update(delta);
		this.weaponManager.update(delta);
		this.itemManager.update(delta);
	}

	shutdown() {
		this.game.events.off(GAME_EVENTS.GAME_OVER, this.handleGameOver, this);
		this.events.off(GAME_EVENTS.WAVE_SPAWN_ITEMS, this.handleSpawnItems, this);

		this.groundManager.destroy();
		this.inputManager.destroy();
		this.stateManager.destroy();
		this.scoreMultiplierManager.destroy();
		this.environmentalEffectsManager.destroy();
		this.enemyManager.destroy();
		this.itemManager.destroy();
		this.targetManager.destroy();
		this.weaponManager.destroy();
		this.attackAnimationManager.destroy();
		this.waveManager.destroy();
		this.collisionManager.destroy();

		this.game.registry.set('scoreMultiplierManager', null);

		this.scene.stop('HudScene');
	}

	destroy() {
		super.destroy();
	}
}
