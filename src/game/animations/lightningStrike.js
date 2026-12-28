import { shakeCamera } from '../util/cameraEffects.js';

const PIXEL = 4;
const BOLT_DEPTH = 10002;
const FLASH_DEPTH = 10001;
const SCORCH_DEPTH = -50;
const FLASH_GAP_MS = 400;
const GLOW_LAYERS = [
	{ size: 5, color: 0x4a6cff, alpha: 0.3 },
	{ size: 3, color: 0x9fd8ff, alpha: 0.9 },
	{ size: 1, color: 0xffffff, alpha: 1 },
];
const BRANCH_LAYERS = [
	{ size: 3, color: 0x4a6cff, alpha: 0.25 },
	{ size: 1, color: 0xcfeaff, alpha: 0.85 },
];

const lastFlash = new WeakMap();

export function strikeLightning(scene, x, y) {
	drawBolt(scene, x, y);
	flashSky(scene);
	drawImpact(scene, x, y);
	leaveScorch(scene, x, y);
	shakeCamera(scene, 0.006, 90);
}

function drawBolt(scene, x, y) {
	const bolt = scene.add.graphics().setDepth(BOLT_DEPTH);
	const top = scene.cameras.main.scrollY - 20;

	const redraw = () => {
		const start = { x: x + Phaser.Math.Between(-120, 120), y: top };
		const trunk = jag(start, { x, y }, Math.max(20, (y - top) * 0.16), 5);

		bolt.clear();
		drawPath(bolt, trunk, GLOW_LAYERS);

		for (let i = 0; i < 3; i++) {
			const from = trunk[Phaser.Math.Between(4, trunk.length - 8)];
			const to = {
				x: from.x + Phaser.Math.Between(50, 150) * (Math.random() < 0.5 ? -1 : 1),
				y: from.y + Phaser.Math.Between(40, 140),
			};
			drawPath(bolt, jag(from, to, 30, 3), BRANCH_LAYERS);
		}
	};

	redraw();
	scene.time.delayedCall(60, redraw);
	scene.time.delayedCall(120, redraw);
	scene.tweens.add({
		targets: bolt,
		alpha: 0,
		delay: 180,
		duration: 180,
		onComplete: () => bolt.destroy(),
	});
}

function jag(from, to, sway, depth) {
	if (depth === 0) return [from, to];

	const middle = {
		x: (from.x + to.x) / 2 + Phaser.Math.FloatBetween(-sway, sway),
		y: (from.y + to.y) / 2,
	};

	return [
		...jag(from, middle, sway / 2, depth - 1),
		...jag(middle, to, sway / 2, depth - 1).slice(1),
	];
}

function drawPath(graphics, points, layers) {
	const path = [];

	for (let i = 1; i < points.length; i++) {
		const from = points[i - 1];
		const to = points[i];
		const steps = Math.ceil(Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y)) / PIXEL);

		for (let step = 0; step <= steps; step++) {
			const t = steps ? step / steps : 0;
			path.push([
				Math.round((from.x + (to.x - from.x) * t) / PIXEL),
				Math.round((from.y + (to.y - from.y) * t) / PIXEL),
			]);
		}
	}

	for (const { size, color, alpha } of layers) {
		const half = Math.floor(size / 2);
		const cells = new Set();

		for (const [column, row] of path)
			for (let i = -half; i <= half; i++)
				for (let j = -half; j <= half; j++) cells.add(`${column + i},${row + j}`);

		graphics.fillStyle(color, alpha);
		for (const cell of cells) {
			const [column, row] = cell.split(',').map(Number);
			graphics.fillRect(column * PIXEL, row * PIXEL, PIXEL, PIXEL);
		}
	}
}

function flashSky(scene) {
	const now = scene.time.now;
	if (now - (lastFlash.get(scene) ?? -FLASH_GAP_MS) < FLASH_GAP_MS) return;
	lastFlash.set(scene, now);

	const { centerX, centerY, width, height } = scene.cameras.main;
	const flash = scene.add
		.rectangle(centerX, centerY, width, height, 0xbfdcff, 0.14)
		.setDepth(FLASH_DEPTH)
		.setScrollFactor(0);

	scene.tweens.add({ targets: flash, alpha: 0, duration: 160, onComplete: () => flash.destroy() });
}

function drawImpact(scene, x, y) {
	const glow = scene.add.circle(x, y, 28, 0xbfe4ff, 0.7).setDepth(BOLT_DEPTH);
	const ring = scene.add.circle(x, y, 16).setStrokeStyle(4, 0xffffff, 0.9).setDepth(BOLT_DEPTH);

	scene.tweens.add({
		targets: glow,
		alpha: 0,
		scale: 2,
		duration: 220,
		onComplete: () => glow.destroy(),
	});
	scene.tweens.add({
		targets: ring,
		alpha: 0,
		scale: 4,
		duration: 300,
		ease: 'Cubic.easeOut',
		onComplete: () => ring.destroy(),
	});

	for (let i = 0; i < 12; i++) {
		const spark = scene.add
			.rectangle(x, y, PIXEL * 2, PIXEL * 2, Math.random() < 0.5 ? 0xffffff : 0xffe066)
			.setDepth(BOLT_DEPTH);
		const angle = Phaser.Math.FloatBetween(Math.PI, Math.PI * 2);
		const reach = Phaser.Math.Between(40, 100);

		scene.tweens.add({
			targets: spark,
			x: x + Math.cos(angle) * reach,
			y: y + Math.sin(angle) * reach,
			alpha: 0,
			duration: Phaser.Math.Between(250, 450),
			ease: 'Quad.easeOut',
			onComplete: () => spark.destroy(),
		});
	}
}

function leaveScorch(scene, x, y) {
	const scorch = scene.add.ellipse(x, y + 30, 90, 34, 0x07070a, 0.55).setDepth(SCORCH_DEPTH);

	scene.tweens.add({
		targets: scorch,
		alpha: 0,
		delay: 900,
		duration: 1800,
		onComplete: () => scorch.destroy(),
	});
}
