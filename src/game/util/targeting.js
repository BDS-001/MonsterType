export function getTargetables(scene) {
	const enemies = scene.enemyManager?.getEnemies().getChildren() ?? [];
	const items = scene.itemManager?.getItems().getChildren() ?? [];
	return [...enemies, ...items].filter((target) => target.isTargetable());
}

export function sortByDistance(targets, origin) {
	const distance = (target) => (target.x - origin.x) ** 2 + (target.y - origin.y) ** 2;
	return targets.sort((a, b) => distance(a) - distance(b));
}
