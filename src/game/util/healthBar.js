import { UI_COLORS } from '../config/uiTheme';

const PIXEL = 3;
const LOW_HEALTH = 0.3;
const MEDIUM_HEALTH = 0.6;
const SEGMENT_HEALTH = 20;

export default class HealthBar {
	constructor(scene, x, y, initialHealth = 100, maxHealth = 100, width = 300, height = 36) {
		this.scene = scene;
		this.bar = new Phaser.GameObjects.Graphics(scene);
		this.x = x;
		this.y = y;
		this.width = width;
		this.height = height;
		this.value = initialHealth;
		this.maxValue = maxHealth;
		this.shown = initialHealth;
		this.trail = initialHealth;
		this.trailColor = UI_COLORS.DAMAGE_TRAIL;
		this.shield = 0;
		this.maxShield = 30;
		this.offsetX = 0;
		this.pulse = 0;

		this.draw();
		scene.add.existing(this.bar);

		this.heart = scene.add.sprite(x - 30, y + height / 2, 'hudHeart', 0);
		this.heart.setScale(PIXEL);
	}

	decrease(amount) {
		this.setValue(this.value - amount);
		return this.value === 0;
	}

	heal(amount) {
		this.setValue(this.value + amount);
	}

	resetToFull() {
		this.setValue(this.maxValue);
	}

	setValue(newValue) {
		const next = Math.max(0, Math.min(this.maxValue, newValue));
		if (next === this.value) {
			this.draw();
			return;
		}

		const damaged = next < this.value;
		this.value = next;
		this.scene.tweens.killTweensOf(this);
		this.offsetX = 0;

		if (damaged) {
			this.animateDamage();
		} else {
			this.animateHeal();
		}
		this.draw();
	}

	animateDamage() {
		this.trail = Math.max(this.trail, this.shown);
		this.shown = this.value;
		this.trailColor = UI_COLORS.DAMAGE_TRAIL;
		this.scene.tweens.add({
			targets: this,
			trail: this.value,
			delay: 300,
			duration: 400,
			ease: 'Quad.easeIn',
			onUpdate: () => this.draw(),
		});
		this.scene.tweens.add({
			targets: this,
			offsetX: { from: -PIXEL * 2, to: PIXEL * 2 },
			duration: 40,
			yoyo: true,
			repeat: 2,
			onComplete: () => {
				this.offsetX = 0;
				this.draw();
			},
		});
	}

	animateHeal() {
		this.trail = this.value;
		this.trailColor = UI_COLORS.HEAL_TRAIL;
		this.scene.tweens.add({
			targets: this,
			shown: this.value,
			delay: 120,
			duration: 380,
			ease: 'Quad.easeOut',
			onUpdate: () => this.draw(),
		});
	}

	setMax(maxValue) {
		this.maxValue = maxValue;
		this.draw();
	}

	increaseMax(maxIncrease, healthIncrease) {
		this.setMax(this.maxValue + maxIncrease);
		this.setValue(this.value + healthIncrease);
	}

	setShield(shield) {
		this.shield = shield;
		this.draw();
	}

	update(time) {
		const ratio = this.value / this.maxValue;
		const low = ratio > 0 && ratio <= LOW_HEALTH;
		const period = low ? 450 : 1200;
		this.heart.setFrame(time % period < 140 ? 1 : 0);

		const pulse = low ? (Math.sin(time / 120) + 1) / 2 : 0;
		if (pulse !== this.pulse) {
			this.pulse = pulse;
			this.draw();
		}
	}

	draw() {
		this.bar.clear();
		const x = this.x + this.offsetX;

		if (this.pulse > 0) {
			this.bar.fillStyle(UI_COLORS.HEALTH_LOW.base, this.pulse * 0.45);
			this.drawPanel(x - PIXEL * 2, this.y - PIXEL * 2, this.width + 12, this.height + 12);
		}

		this.drawFrame(x, this.y, this.width, this.height);

		const inner = this.innerArea(x, this.y, this.width, this.height);
		this.drawTrail(inner);
		this.drawFill(inner, this.shown / this.maxValue, this.healthColors());
		this.drawSegments(inner);

		if (this.shield > 0) {
			const y = this.y - 18;
			this.drawFrame(x, y, this.width, 15);
			this.drawFill(
				this.innerArea(x, y, this.width, 15),
				Math.min(1, this.shield / this.maxShield),
				UI_COLORS.SHIELD
			);
		}
	}

	healthColors() {
		const ratio = this.value / this.maxValue;
		if (ratio > MEDIUM_HEALTH) return UI_COLORS.HEALTH_HIGH;
		if (ratio > LOW_HEALTH) return UI_COLORS.HEALTH_MED;
		return UI_COLORS.HEALTH_LOW;
	}

	drawPanel(x, y, width, height) {
		this.bar.fillRect(x + PIXEL, y, width - PIXEL * 2, height);
		this.bar.fillRect(x, y + PIXEL, width, height - PIXEL * 2);
	}

	drawFrame(x, y, width, height) {
		this.bar.fillStyle(UI_COLORS.BAR_BORDER);
		this.drawPanel(x, y, width, height);
		this.bar.fillStyle(UI_COLORS.BAR_FRAME);
		this.bar.fillRect(x + PIXEL, y + PIXEL, width - PIXEL * 2, height - PIXEL * 2);
		this.bar.fillStyle(UI_COLORS.BAR_TRACK);
		const inner = this.innerArea(x, y, width, height);
		this.bar.fillRect(inner.x, inner.y, inner.width, inner.height);
	}

	innerArea(x, y, width, height) {
		return {
			x: x + PIXEL * 2,
			y: y + PIXEL * 2,
			width: width - PIXEL * 4,
			height: height - PIXEL * 4,
		};
	}

	fillWidth(inner, ratio) {
		return Math.min(inner.width, Math.ceil((inner.width * ratio) / PIXEL) * PIXEL);
	}

	drawTrail(inner) {
		const width = this.fillWidth(inner, this.trail / this.maxValue);
		if (width <= 0) return;

		this.bar.fillStyle(this.trailColor);
		this.bar.fillRect(inner.x, inner.y, width, inner.height);
	}

	drawFill(inner, ratio, colors) {
		const width = this.fillWidth(inner, ratio);
		if (width <= 0) return;

		this.bar.fillStyle(colors.base);
		this.bar.fillRect(inner.x, inner.y, width, inner.height);
		this.bar.fillStyle(colors.light);
		this.bar.fillRect(inner.x, inner.y, width, PIXEL);
		if (inner.height > PIXEL * 2) {
			this.bar.fillStyle(colors.shade);
			this.bar.fillRect(inner.x, inner.y + inner.height - PIXEL, width, PIXEL);
		}
	}

	drawSegments(inner) {
		this.bar.fillStyle(UI_COLORS.BAR_BORDER, 0.35);
		for (let health = SEGMENT_HEALTH; health < this.maxValue; health += SEGMENT_HEALTH) {
			const offset = Math.round((inner.width * health) / this.maxValue / PIXEL) * PIXEL;
			this.bar.fillRect(inner.x + offset, inner.y, PIXEL, inner.height);
		}
	}
}
