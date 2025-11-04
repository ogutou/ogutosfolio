/** @format */

import "./style.scss";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
// import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
// import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
// import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const canvas = document.querySelector(".experience-canvas");
const sizes = {
	width: window.innerWidth,
	height: window.innerHeight,
};

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, sizes.width / sizes.height, 0.1, 1000);
camera.position.set(-7, 3, 7);

const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

//Loaders
const textureLoader = new THREE.TextureLoader();

//Model Loaders
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath("/draco/");
const loader = new GLTFLoader();
loader.setDRACOLoader(dracoLoader);

const textureMap = {
	First: {
		day: "",
		night: "/textures/room/night/first_texture_set.webp",
	},
	Second: {
		day: "",
		night: "/textures/room/night/second_texture_set.webp",
	},
	Third: {
		day: "",
		night: "/textures/room/night/third_texture_set.webp",
	},
	Fourth: {
		day: "",
		night: "/textures/room/night/fourth_texture_set.webp",
	},
	Fifth: {
		day: "",
		night: "/textures/room/night/fifth_texture_set.webp",
	},
	Sixth: {
		day: "",
		night: "/textures/room/night/sixth_texture_set.webp",
	},
	Seventh: {
		day: "",
		night: "/textures/room/night/seventh_texture_set.webp",
	},
	Eighth: {
		day: "",
		night: "/textures/room/night/eighth_texture_set.webp",
	},
	Ninth: {
		day: "",
		night: "/textures/room/night/ninth_texture_set.webp",
	},
	Tenth: {
		day: "",
		night: "/textures/room/night/tenth_texture_set.webp",
	},
	Eleventh: {
		day: "",
		night: "/textures/room/night/eleventh_texture_set.webp",
	},
	Twelfth: {
		day: "",
		night: "/textures/room/night/twelfth_texture_set.webp",
	},
	Thirteenth: {
		day: "",
		night: "/textures/room/night/thirteenth_texture_set.webp",
	},
	Fourteenth: {
		day: "",
		night: "/textures/room/night/fourteenth_texture_set.webp",
	},
	Fifteenth: {
		day: "",
		night: "/textures/room/night/fifteenth_texture_set.webp",
	},
};

const loadedTextures = {
	day: {},
	night: {},
};

Object.entries(textureMap).forEach(([key, paths]) => {
	const nightTexture = textureLoader.load(paths.night);
	nightTexture.flipY = false;
	nightTexture.colorSpace = THREE.SRGBColorSpace;
	loadedTextures.night[key] = nightTexture;
});

loader.load("/models/room251103_V3.glb", (glb) => {
	glb.scene.traverse((child) => {
		if (child.isMesh) {
			Object.keys(textureMap).forEach((key) => {
				if (child.name.includes(key)) {
					const material = new THREE.MeshBasicMaterial({
						map: loadedTextures.night[key],
					});
					child.material = material;

					if (child.material.map) {
						child.material.map.minFilter = THREE.LinearFilter;
					}
				}
			});
		}
	});

	scene.add(glb.scene);
});

// const geometry = new THREE.BoxGeometry(1, 1, 1);
// const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
// const cube = new THREE.Mesh(geometry, material);
// scene.add(cube);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.target.set(0, 0.7, 0);
controls.update();

//Event Listeners
window.addEventListener("resize", () => {
	sizes.width = window.innerWidth;
	sizes.height = window.innerHeight;

	//Update Camera
	camera.aspect = sizes.width / sizes.height;
	camera.updateProjectionMatrix();

	renderer.setSize(sizes.width, sizes.height);
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

const render = () => {
	controls.update();
	// cube.rotation.x += 0.01;
	// cube.rotation.y += 0.01;

	renderer.render(scene, camera);

	window.requestAnimationFrame(render);
};

render();
