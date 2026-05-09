import * as THREE from 'three';

// Water surface
const waterSize = 10;
const waterSegments = 128;

const waterGeometry = new THREE.PlaneGeometry(waterSize, waterSize, waterSegments, waterSegments);

const waterMaterial = new THREE.MeshStandardMaterial({
	color: 0x0077be,
	transparent: true,
	opacity: 0.85,
	side: THREE.DoubleSide,
	flatShading: false,
	metalness: 0.15,
	roughness: 0.1,
});

const waterMesh = new THREE.Mesh(waterGeometry, waterMaterial);
waterMesh.rotation.x = -Math.PI / 2;

//  Wave simulation state

const cols = waterSegments + 1;
const rows = waterSegments + 1;
const vertexCount = cols * rows;

const state = {
	current: new Float32Array(vertexCount),
	previous: new Float32Array(vertexCount),
};

const waveSpeed = 0.25;
const damping = 0.99;

function updateWave() {
	const speedSq = waveSpeed * waveSpeed;
	const { current, previous } = state;

	for (let row = 1; row < rows - 1; row++) {
		for (let col = 1; col < cols -1; col++) {
			const i = row * cols + col;

			const neighbors =
				current[i - 1] +
				current[i + 1] +
				current[i - cols] +
				current[i + cols];

			previous[i] =
				2 * current[i] - previous[i] + speedSq * (neighbors - 4 * current[i]);

			previous[i] *= damping;
		}
	}

	// swap buffers
	state.current = previous;
	state.previous = current;
}

function applyWavesToMesh() {
	const position = waterGeometry.attributes.position;

	for (let i = 0; i < vertexCount; i++) {
		position.array[i * 3 + 2] = state.current[i];
	}

	position.needsUpdate = true;
}

function createSplash(col, row, strength = -0.15, radius = 3) {
	for (let dr = -radius; dr <= radius; dr++) {
		for (let dc = -radius; dc <= radius; dc++) {
			const r = row + dr;
			const c = col + dc;

			if (r < 0 || r >= rows || c < 0 || c >= cols) continue;

			const dist = Math.sqrt(dr * dr + dc * dc);
			if (dist > radius) continue;

			const faloff = 1 - dist / radius;
			const i = r * cols + c;
			state.current[i] += strength * faloff;
		}
	}
}

export { waterMesh, waterGeometry, waterSize, waterSegments, cols, rows, state, updateWave, applyWavesToMesh, createSplash };