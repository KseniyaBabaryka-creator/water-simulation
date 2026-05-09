import GUI from 'lil-gui';

export function createGUI(settings, actions) {
	const gui = new GUI({ title: 'Water Simulation'});

	gui.add(settings, 'mode', ['ripple','drop', 'place', 'remove'])
		.name('Click mode');

	gui.add(actions, 'clearPlacedStones').name('Clear all stones');

	return gui;
}