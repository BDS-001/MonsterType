const FLAVOR_COLORS = {
	bomb: 0xff8a2a,
	medkit: 0x55e08c,
	healthUp: 0xff5a6e,
	shield: 0x43d6d0,
	randomWeapon: 0xffd23f,
	blizzard: 0x8fe3ff,
	scoreMultiplier: 0xffe14d,
	thunderstorm: 0xb07bff,
};

const SPRINKLE_COUNT = 14;

export function popCandy(scene, x, y, flavor) {
	const color = FLAVOR_COLORS[flavor] ?? 0xffffff;

	for (const side of [-1, 1]) {
		const end = scene.add.image(x + side * 20, y, 'wrapperEnd');
		end.setScale(2).setFlipX(side > 0);
		scene.tweens.add({
			targets: end,
			x: x + side * 80,
			y: y + 36,
			angle: side * 220,
			alpha: 0,
			duration: 450,
			ease: 'Quad.easeOut',
			onComplete: () => end.destroy(),
		});
	}

	for (let i = 0; i < SPRINKLE_COUNT; i++) {
		const angle = (i / SPRINKLE_COUNT) * Math.PI * 2 + Math.random() * 0.4;
		const distance = 36 + Math.random() * 34;
		const sprinkle = scene.add.image(x, y, 'sprinkle');
		sprinkle.setScale(3).setRotation(angle);
		sprinkle.setTint(i % 3 === 0 ? 0xffffff : color);
		scene.tweens.add({
			targets: sprinkle,
			x: x + Math.cos(angle) * distance,
			y: y + Math.sin(angle) * distance + 18,
			alpha: 0,
			duration: 380 + Math.random() * 160,
			ease: 'Cubic.easeOut',
			onComplete: () => sprinkle.destroy(),
		});
	}
}
