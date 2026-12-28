export const FONT_CONFIG = {
	NAME: 'MonsterPixel',
	FAMILY: 'MonsterPixel, monospace',
	PATH: 'fonts/MonsterPixel/MonsterPixel-Regular.ttf',
	FORMAT: 'truetype',
};

export const FONTS = {
	PRIMARY: FONT_CONFIG.FAMILY,
};
export const FONT_PIXEL = 3;

const outlined = (size) => ({
	fontFamily: FONTS.PRIMARY,
	fontSize: `${size * FONT_PIXEL * 8}px`,
	fill: '#ffffff',
	stroke: '#000000',
	strokeThickness: size * FONT_PIXEL * 2,
});

export const TEXT_STYLES = {
	UI_LARGE: outlined(2),
	UI_MEDIUM: outlined(1),
	UI_SMALL: outlined(1),
	UI_TINY: outlined(1),
	ENTITY_WORD: outlined(1),
	FPS_COUNTER: { ...outlined(1), fill: '#00ff00' },
};
