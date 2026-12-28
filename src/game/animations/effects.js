import { gameSettings } from '../core/constants.js';

const EFFECT_ANIMATIONS = [
	{ key: 'basicShot', frameRate: 16, repeat: -1 },
	{ key: 'arrowShot', frameRate: 14, repeat: -1 },
	{ key: 'pelletShot', frameRate: 14, repeat: -1 },
	{ key: 'muzzleFlash', frameRate: 30, repeat: 0 },
	{ key: 'impact', frameRate: 24, repeat: 0 },
	{ key: 'explosion', frameRate: 16, repeat: 0 },
	{ key: 'blastPuff', frameRate: 18, repeat: 0 },
];

export function createEffectAnimations(scene) {
	EFFECT_ANIMATIONS.forEach(({ key, frameRate, repeat }) => {
		if (scene.anims.exists(key)) return;
		const frames = scene.anims.generateFrameNumbers(key);
		scene.anims.create({ key, frames, frameRate, repeat });
	});
}

export function playEffect(scene, key, x, y, rotation = 0) {
	const effect = scene.add.sprite(x, y, key);
	effect.setScale(gameSettings.SPRITE_SCALE);
	effect.setRotation(rotation);
	effect.once('animationcomplete', () => effect.destroy());
	effect.play(key);
	return effect;
}
