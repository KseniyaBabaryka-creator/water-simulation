import * as THREE from 'three';
import { scene, camera, renderer, controls } from './scene.js';
import { waterMesh, waterGeometry, waterSize, waterSegments, cols, rows, state, updateWave, applyWavesToMesh, createSplash } from './water.js';
import {spawnStone, updateStones, placeStone, removeStone, placedStones} from './stones.js';
import { createGUI } from './gui.js';

scene.add(waterMesh);

// GUI
const settings = {
	mode: 'ripple',
};

const actions = {
	clearPlacedStones: () => {
		while (placedStones.length > 0) {
			removeStone(placedStones[0], scene);
		}
	}
};

createGUI(settings, actions);

const clock = new THREE.Timer();
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

function onStoneHitWater(stone) {
	const x = stone.mesh.position.x;
	const z = stone.mesh.position.z;

	if (x < -5 || x > 5 || z < -5 || z > 5) return;

	const col = Math.round((x + 5) / 10 * waterSegments);
	const row = Math.round((z + 5) / 10 * waterSegments);

	const impactSpeed = Math.abs(stone.velocity.y);
	const strength = -0.02 * impactSpeed;

	createSplash(col, row, strength);
};

// Render loop
function animate() {
	requestAnimationFrame(animate);

	clock.update();
	const dt = Math.min(clock.getDelta(), 0.05); // seconds from last cadr
	updateStones(dt, scene, onStoneHitWater);
	updateWave();
	applyWavesToMesh();
	waterGeometry.computeVertexNormals();
	controls.update();
	renderer.render(scene, camera);
};
animate();

renderer.domElement.addEventListener('click', (event) => {
	mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
	mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

	raycaster.setFromCamera(mouse, camera);

	const intersects = raycaster.intersectObject(waterMesh);

	if (intersects.length === 0) return;

	const point = intersects[0].point;

	switch (settings.mode) {
		case 'ripple': {
			const col = Math.round((point.x + 5) / 10 * waterSegments);
			const row = Math.round((point.z + 5) / 10 * waterSegments);
			createSplash(col, row);
			break;
		}
		case 'drop':
			spawnStone(point.x, point.z, scene);
			break;
		case 'place':
			placeStone(point.x, point.z, scene);
			break;
		case 'remove': {
			if (placedStones.length === 0) break;

			const meshes = placedStones.map(s => s.mesh);
			const hits = raycaster.intersectObjects(meshes);

			if (hits.length === 0) break;

			const hitMesh = hits[0].object;
			const stone = placedStones.find(s => s.mesh === hitMesh);
			if (stone) removeStone(stone, scene);
			break;
		}
	}
});

