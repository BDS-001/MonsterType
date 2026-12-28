const PATH = 'assets/ui/menu/title/';
const SCALE = 4;
const DEPTH = -1;
const LETTER_ADVANCES = [29, 29, 27, 27, 27, 25, 26];
const BASELINE_OFFSETS = [-2, 1, 0, -1, 1, 0, -2];
const O_INDEX = 1;
const EYE_OFFSET = -4;
const KEY_SPACING = 34;
const KEYS_BELOW = 45;
const TYPING_INTERVAL = 2600;
const KEYSTROKE_GAP = 170;
const KEY_HOLD = 140;

const EYE_OPEN = [0, 0, 1, 2];
const EYE_BLINK = [3, 4, 3, 0];

export function preloadMenuTitle(scene) {
	scene.load.spritesheet('title-letters', `${PATH}letters.png`, {
		frameWidth: 36,
		frameHeight: 52,
	});
	scene.load.spritesheet('title-eye', `${PATH}eye.png`, { frameWidth: 16, frameHeight: 16 });
	scene.load.spritesheet('title-keys', `${PATH}keys.png`, { frameWidth: 32, frameHeight: 36 });
}

export function createMenuTitle(scene, x, y) {
	const eye = addLetters(scene, x, y);
	animateEye(scene, eye);
	animateKeys(scene, addKeys(scene, x, y + KEYS_BELOW * SCALE));
}

function addSprite(scene, x, y, texture, frame) {
	return scene.add.sprite(x, y, texture, frame).setScale(SCALE).setDepth(DEPTH);
}

function addLetters(scene, x, y) {
	const total = LETTER_ADVANCES.reduce((sum, advance) => sum + advance, 0);
	let left = x - (total * SCALE) / 2;
	let eye = null;

	LETTER_ADVANCES.forEach((advance, index) => {
		const centerX = left + (advance * SCALE) / 2;
		const centerY = y + BASELINE_OFFSETS[index] * SCALE;
		const targets = [addSprite(scene, centerX, centerY, 'title-letters', index)];

		if (index === O_INDEX) {
			eye = addSprite(scene, centerX, centerY + EYE_OFFSET * SCALE, 'title-eye', 0);
			targets.push(eye);
		}

		scene.tweens.add({
			targets,
			y: `-=${SCALE * 2}`,
			duration: 900,
			delay: index * 130,
			yoyo: true,
			repeat: -1,
			ease: 'Sine.easeInOut',
		});

		left += advance * SCALE;
	});

	return eye;
}

function addKeys(scene, x, y) {
	return [0, 1, 2, 3].map((index) =>
		addSprite(scene, x + (index - 1.5) * KEY_SPACING * SCALE, y, 'title-keys', index * 2)
	);
}

function animateEye(scene, eye) {
	const blink = () => {
		EYE_BLINK.forEach((frame, step) => {
			scene.time.delayedCall(step * 70, () => eye.setFrame(frame));
		});
	};

	const glance = () => {
		if (Math.random() < 0.3) blink();
		else eye.setFrame(Phaser.Utils.Array.GetRandom(EYE_OPEN));

		scene.time.delayedCall(Phaser.Math.Between(700, 1800), glance);
	};

	scene.time.delayedCall(900, glance);
}

function animateKeys(scene, keys) {
	const press = (index) => {
		keys[index].setFrame(index * 2 + 1);
		scene.time.delayedCall(KEY_HOLD, () => keys[index].setFrame(index * 2));
	};

	const typeWord = () => {
		keys.forEach((_, index) => {
			scene.time.delayedCall(index * KEYSTROKE_GAP, () => press(index));
		});
	};

	scene.time.delayedCall(600, typeWord);
	scene.time.addEvent({ delay: TYPING_INTERVAL, loop: true, callback: typeWord });
}
