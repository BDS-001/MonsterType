import { playEffect } from './effects.js';
import { shakeCamera } from '../util/cameraEffects.js';

const BEHIND_ENTITIES = -1;
const SCORCH_DEPTH = -50;
const PUFF_COUNT = 7;
const SHARD_COUNT = 24;
const SHARD_COLORS = [0xffc933, 0xff8a1e, 0xd4421a, 0xfff2a0];

export function explodeBomb(scene, x, y, radius) {
	drawScorch(scene, x, y);
	drawShockwave(scene, x, y, radius);
	playEffect(scene, 'explosion', x, y).setDepth(BEHIND_ENTITIES);
	scatterPuffs(scene, x, y, radius);
	throwShards(scene, x, y, radius);
	shakeCamera(scene, 0.012, 250);
}

function drawScorch(scene, x, y) {
	const scorch = scene.add.graphics().setDepth(SCORCH_DEPTH);
	scorch.fillStyle(0x140d0a, 0.35);
	scorch.fillEllipse(x, y + 12, 210, 132);
	scorch.fillStyle(0x140d0a, 0.45);
	scorch.fillEllipse(x, y + 12, 126, 78);
	scene.tweens.add({
		targets: scorch,
		alpha: 0,
		delay: 2000,
		duration: 2000,
		onComplete: () => scorch.destroy(),
	});
}

function drawShockwave(scene, x, y, radius) {
	const wave = scene.add.graphics().setDepth(BEHIND_ENTITIES);
	wave.setPosition(x, y);
	wave.fillStyle(0xff8a1e, 0.14);
	wave.fillCircle(0, 0, radius);
	wave.lineStyle(9, 0xffc933, 0.9);
	wave.strokeCircle(0, 0, radius);
	wave.lineStyle(3, 0xffffff, 0.9);
	wave.strokeCircle(0, 0, radius - 6);
	wave.setScale(0.15);
	scene.tweens.add({
		targets: wave,
		scaleX: 1,
		scaleY: 1,
		duration: 260,
		ease: 'Cubic.easeOut',
	});
	scene.tweens.add({
		targets: wave,
		alpha: 0,
		delay: 220,
		duration: 260,
		onComplete: () => wave.destroy(),
	});
}

function scatterPuffs(scene, x, y, radius) {
	for (let i = 0; i < PUFF_COUNT; i++) {
		const angle = (i / PUFF_COUNT) * Math.PI * 2 + Math.random() * 0.6;
		const distance = radius * (0.45 + Math.random() * 0.35);
		scene.time.delayedCall(80 + Math.random() * 160, () => {
			playEffect(
				scene,
				'blastPuff',
				x + Math.cos(angle) * distance,
				y + Math.sin(angle) * distance
			).setDepth(BEHIND_ENTITIES);
		});
	}
}

function throwShards(scene, x, y, radius) {
	for (let i = 0; i < SHARD_COUNT; i++) {
		const angle = (i / SHARD_COUNT) * Math.PI * 2 + Math.random() * 0.3;
		const distance = radius * (0.35 + Math.random() * 0.45);
		const shard = scene.add.image(x, y, 'sprinkle');
		shard.setScale(3 + Math.random() * 2).setRotation(angle);
		shard.setTint(SHARD_COLORS[i % SHARD_COLORS.length]);
		scene.tweens.add({
			targets: shard,
			x: x + Math.cos(angle) * distance,
			y: y + Math.sin(angle) * distance + 30,
			angle: shard.angle + 360,
			alpha: 0,
			duration: 450 + Math.random() * 250,
			ease: 'Cubic.easeOut',
			onComplete: () => shard.destroy(),
		});
	}
}
