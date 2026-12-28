import TypedEntity from '../typedEntity';
import ITEM_DATA from '../../data/items.json';
import { gameSettings } from '../../core/constants';
import { popCandy } from '../../animations/candyPop.js';

const CANDY_FRAME_MS = 110;

export default class Item extends TypedEntity {
	constructor(scene, x, y, itemType, itemId, spriteKey = 'item-sprite') {
		const itemData = ITEM_DATA[itemType];
		if (!itemData) {
			throw new Error(`Item data not found for type: ${itemType}`);
		}

		super(scene, x, y, spriteKey, itemData.word, itemId);

		this.setScale(gameSettings.ITEM_SPRITE_SCALE);

		this.entityType = 'item';
		this.itemType = itemType;
		this.name = itemData.name;
		this.type = itemData.type;
		this.rarity = itemData.rarity;
		this.baseValue = itemData.baseValue || null;
		this.config = itemData;
		this.frameTime = Math.random() * 1000;

		scene.add.existing(this);
		scene.physics.add.existing(this);

		this.floatTween = this.scene.tweens.add({
			targets: this,
			y: y - 10,
			duration: 1500,
			ease: 'Sine.easeInOut',
			yoyo: true,
			repeat: -1,
		});
	}

	update(delta = 0) {
		if (this.isDestroyed) return;
		this.animateCandy(delta);
		this.updateTextPositions();
	}

	updateTextPositions() {
		this.healthText.setPosition(this.x, this.y - 40);
	}

	animateCandy(delta) {
		const frameCount = this.texture.frameTotal - 1;
		if (frameCount < 2) return;

		this.frameTime += delta;
		this.setFrame(Math.floor(this.frameTime / CANDY_FRAME_MS) % frameCount);
	}

	markForDestruction() {
		if (this.isDying) return;

		popCandy(this.scene, this.x, this.y, this.texture.key);
		super.markForDestruction();
	}

	onKill() {}

	destroy(fromScene) {
		if (this.floatTween) {
			this.floatTween.destroy();
		}
		super.destroy(fromScene);
	}
}
