import layout from '../data/menuLayout.json';

const { scale } = layout;
const PATH = 'assets/ui/menu/';
const DEPTH = -10;
const BAT_DEPTH = -5;

const IMAGES = [
	'sky',
	'moon',
	'moonGlow',
	'star',
	'clouds',
	'land',
	'fog',
	'glow',
	...layout.pumpkins.flatMap(({ key }) => [key, `${key}Face`]),
];

export function preloadMenuBackdrop(scene) {
	for (const name of IMAGES) scene.load.image(textureKey(name), `${PATH}${name}.png`);
	scene.load.spritesheet(textureKey('bat'), `${PATH}bat.png`, { frameWidth: 15, frameHeight: 8 });
}

export function createMenuBackdrop(scene) {
	addImage(scene, 'sky', 0, 0).setOrigin(0);
	addStars(scene);
	addMoon(scene);
	addDrift(scene, 'clouds', 8, 64, 90000);
	addImage(scene, 'land', 0, 0).setOrigin(0);
	addWindowLight(scene);
	addPumpkins(scene);
	addDrift(scene, 'fog', 112, 32, 45000);
	addDrift(scene, 'fog', 150, 32, 70000, true);
	addBats(scene);
}

function textureKey(name) {
	return `menu-${name}`;
}

function addImage(scene, name, x, y) {
	return scene.add
		.image(x * scale, y * scale, textureKey(name))
		.setScale(scale)
		.setDepth(DEPTH);
}

function pulse(scene, target, from, to, duration) {
	target.setAlpha(from);
	scene.tweens.add({
		targets: target,
		alpha: to,
		duration,
		delay: Phaser.Math.Between(0, duration),
		yoyo: true,
		repeat: -1,
		ease: 'Sine.easeInOut',
	});
}

function addStars(scene) {
	for (const [x, y] of layout.stars) {
		pulse(scene, addImage(scene, 'star', x, y), 0.1, 1, Phaser.Math.Between(900, 2600));
	}
}

function addMoon(scene) {
	const { x, y } = layout.moon;
	pulse(scene, addImage(scene, 'moonGlow', x, y), 0.55, 1, 3200);
	addImage(scene, 'moon', x, y);
}

function addDrift(scene, name, y, height, duration, reverse = false) {
	const layer = scene.add
		.tileSprite(0, y * scale, scene.game.config.width / scale, height, textureKey(name))
		.setOrigin(0)
		.setScale(scale)
		.setDepth(DEPTH);

	scene.tweens.add({
		targets: layer,
		tilePositionX: { from: 0, to: reverse ? -512 : 512 },
		duration,
		repeat: -1,
	});
}

function addWindowLight(scene) {
	for (const { x, y, w, h } of layout.windows) {
		const light = scene.add
			.rectangle(x * scale, y * scale, w * scale, h * scale, 0xffd873)
			.setOrigin(0)
			.setDepth(DEPTH)
			.setBlendMode(Phaser.BlendModes.ADD);
		pulse(scene, light, 0, 0.3, Phaser.Math.Between(700, 1800));

		const halo = addImage(scene, 'glow', x + w / 2, y + h / 2)
			.setScale(scale * 0.5)
			.setBlendMode(Phaser.BlendModes.ADD);
		pulse(scene, halo, 0.3, 0.8, Phaser.Math.Between(1200, 2400));
	}
}

function addPumpkins(scene) {
	const flames = layout.pumpkins.map(({ key, x, y }) => {
		const halo = addImage(scene, 'glow', x, y).setBlendMode(Phaser.BlendModes.ADD);
		const body = addImage(scene, key, x, y);
		halo.setDisplaySize(body.displayWidth * 1.8, body.displayHeight * 1.6);
		return { halo, face: addImage(scene, `${key}Face`, x, y) };
	});

	scene.time.addEvent({
		delay: 110,
		loop: true,
		callback: () => {
			for (const { halo, face } of flames) {
				const strength = Phaser.Math.FloatBetween(0.45, 1);
				face.setAlpha(strength);
				halo.setAlpha(strength);
			}
		},
	});
}

function addBats(scene) {
	if (!scene.anims.exists('menu-bat-flap')) {
		scene.anims.create({
			key: 'menu-bat-flap',
			frames: scene.anims.generateFrameNumbers(textureKey('bat')),
			frameRate: 7,
			repeat: -1,
		});
	}

	const { width } = scene.game.config;

	const flyBy = () => {
		const fromLeft = Math.random() < 0.5;
		const height = Phaser.Math.Between(90, 220);
		const count = Phaser.Math.Between(1, 3);

		for (let i = 0; i < count; i++) {
			const offset = 60 + i * Phaser.Math.Between(60, 110);
			const bat = scene.add
				.sprite(fromLeft ? -offset : width + offset, height + i * 30, textureKey('bat'))
				.setScale(scale * Phaser.Math.FloatBetween(0.6, 1))
				.setDepth(BAT_DEPTH)
				.play('menu-bat-flap');

			scene.tweens.add({
				targets: bat,
				x: fromLeft ? width + 100 : -100,
				duration: Phaser.Math.Between(6000, 8000),
				onComplete: () => bat.destroy(),
			});
			scene.tweens.add({
				targets: bat,
				y: bat.y + Phaser.Math.Between(-60, 60),
				duration: Phaser.Math.Between(700, 1100),
				yoyo: true,
				repeat: -1,
				ease: 'Sine.easeInOut',
			});
		}

		scene.time.delayedCall(Phaser.Math.Between(5000, 9000), flyBy);
	};

	scene.time.delayedCall(500, flyBy);
}
