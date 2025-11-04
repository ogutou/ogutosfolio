/** @format */

import "./style.scss";
import * as THREE from "three";
import { OrbitControls } from "./utils/OrbitControls.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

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

const yAxisChairs = [];

const raycasterObjects = [];

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
//hover演出用の定数と状態
const hover_scale = 1.2;
const lerp_speed = 0.18;
let hovered = null;
const _tmpScale = new THREE.Vector3();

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

window.addEventListener("mousemove", (e) => {
	pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
	pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
});
window.addEventListener("pointerleave", () => {
	if (hovered && hovered.userData) {
		hovered.userData.targetScaleFactor = 1.0;
	}
	hovered = null;
	document.body.style.cursor = "default";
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

					if (child.name.includes("Fourteenth02")) {
						yAxisChairs.push(child);
					}

					if (child.name.includes("Raycaster")) {
						raycasterObjects.push(child);
						//hover演出用の初期値
						child.userData.baseScale = child.scale.clone();
						child.userData.targetScaleFactor = 1.0;
					}

					if (child.material.map) {
						child.material.map.minFilter = THREE.LinearFilter;
					}
				}
			});
		}
	});

	scene.add(glb.scene);
});

const controls = new OrbitControls(camera, renderer.domElement);
controls.minDistance = 5;
controls.maxDistance = 20;
controls.minPolarAngle = 0;
controls.maxPolarAngle = Math.PI / 2;
controls.minAzimuthAngle = -Math.PI / 2;
controls.maxAzimuthAngle = 0;

controls.minPan.set(-1, -1, -2);
controls.maxPan.set(2, 5, 2);

controls.enableDamping = true;
controls.dampingFactor = 0.05;

controls.target.set(2, 0.7, -2);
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

	//Animate Chairs
	yAxisChairs.forEach((chair) => {
		chair.rotation.y += 0.01;
	});

	//raycaster
	raycaster.setFromCamera(pointer, camera);

	const intersects = raycaster.intersectObjects(raycasterObjects, false);
	const hit = intersects.length ? intersects[0].object : null;
	//intersects[0]は一番手前のオブジェクト

	if (hovered !== hit) {
		if (hovered && hovered.userData) hovered.userData.targetScaleFactor = 1.0;
		if (hit && hit.userData) hit.userData.targetScaleFactor = hover_scale;
		hovered = hit;
	}

	document.body.style.cursor = hit ? "pointer" : "default";

	for (const obj of raycasterObjects) {
		const base = obj.userData.baseScale ?? obj.scale;
		const t = obj.userData.targetScaleFactor ?? 1.0;
		_tmpScale.copy(base).multiplyScalar(t);
		obj.scale.lerp(_tmpScale, lerp_speed);
	}

	renderer.render(scene, camera);

	window.requestAnimationFrame(render);
};

render();
