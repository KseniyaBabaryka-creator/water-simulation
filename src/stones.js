import * as THREE from 'three';

// Stones
const fallingStones = [];
const placedStones = [];

const GRAVITY = 9.81;
const STONE_SPAWN_HEIGHT = 5;
const STONE_RADIUS = 0.15;

const stoneGeometry = new THREE.SphereGeometry(STONE_RADIUS, 16, 16);
const stoneMaterial = new THREE.MeshStandardMaterial({color: 0x555555});

function spawnStone(worldX, worldZ, scene) {
	const mesh = new THREE.Mesh(stoneGeometry, stoneMaterial);
	mesh.position.set(worldX, STONE_SPAWN_HEIGHT, worldZ);
	scene.add(mesh);

	fallingStones.push({
		mesh,
		velocity: new THREE.Vector3(0,0,0),
	})
}

function placeStone(worldX, worldZ, scene) {
	const mesh = new THREE.Mesh(stoneGeometry, stoneMaterial);
	mesh.position.set(worldX, -STONE_RADIUS * 0.3, worldZ);
	scene.add(mesh);

	placedStones.push({ mesh });
}

function updateStones(dt, scene, onStoneHitWater) {
	for (let i = fallingStones.length - 1; i >= 0; i--) {
		const stone = fallingStones[i];

		stone.velocity.y -= GRAVITY * dt;

		stone.mesh.position.x += stone.velocity.x * dt;
		stone.mesh.position.y += stone.velocity.y * dt;
		stone.mesh.position.z += stone.velocity.z * dt;

		if (stone.mesh.position.y <= 0) {
			onStoneHitWater(stone);
			scene.remove(stone.mesh);
			fallingStones.splice(i, 1);
		}
	}
}

function removeStone(stone, scene) {
	scene.remove(stone.mesh);

	const index = placedStones.indexOf(stone);
	if (index !== -1) {
		placedStones.splice(index, 1);
	}
}

export { spawnStone, placeStone, updateStones, removeStone, placedStones, GRAVITY, STONE_SPAWN_HEIGHT, STONE_RADIUS };