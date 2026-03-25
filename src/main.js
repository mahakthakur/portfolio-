import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { World } from './World.js';
import { Vehicle } from './Vehicle.js';

// Setup basic Three.js scene
const canvas = document.querySelector('#webgl');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#09090b');
scene.fog = new THREE.Fog('#09090b', 20, 70);

const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
};

const camera = new THREE.PerspectiveCamera(60, sizes.width / sizes.height, 0.1, 150);
camera.position.set(0, 15, 25);
scene.add(camera);

const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true
});
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// Lights
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
directionalLight.position.set(20, 40, -10);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.width = 2048;
directionalLight.shadow.mapSize.height = 2048;
directionalLight.shadow.camera.near = 0.5;
directionalLight.shadow.camera.far = 100;
directionalLight.shadow.camera.left = -30;
directionalLight.shadow.camera.right = 30;
directionalLight.shadow.camera.top = 30;
directionalLight.shadow.camera.bottom = -30;
scene.add(directionalLight);

// Setup Cannon-es Physics World
const physicsWorld = new CANNON.World({
    gravity: new CANNON.Vec3(0, -9.82, 0),
});
physicsWorld.broadphase = new CANNON.SAPBroadphase(physicsWorld);
// physicsWorld.solver.iterations = 10;
const defaultMaterial = new CANNON.Material('default');
const defaultContactMaterial = new CANNON.ContactMaterial(
    defaultMaterial, defaultMaterial, { friction: 0.1, restitution: 0.1 }
);
physicsWorld.addContactMaterial(defaultContactMaterial);

// Add Environment (World)
const env = new World(scene, physicsWorld, defaultMaterial);

// Add Vehicle (Player)
const vehicle = new Vehicle(scene, physicsWorld, defaultMaterial);

let isStarted = false;

const startGame = () => {
    if (!isStarted) {
        isStarted = true;
        document.getElementById('start-screen').classList.add('hidden');
        vehicle.enable();
    }
};

document.addEventListener('keydown', (e) => {
    if (e.code === 'Enter') startGame();
});

document.getElementById('start-screen').addEventListener('click', startGame);

// Setup Minimap
const mapCanvas = document.getElementById('minimap');
const mapCtx = mapCanvas.getContext('2d');
const mapSize = 150;
const worldSize = 120; // Matches physical floor size
const mapScale = mapSize / worldSize;

// Resize handler
window.addEventListener('resize', () => {
    sizes.width = window.innerWidth;
    sizes.height = window.innerHeight;
    camera.aspect = sizes.width / sizes.height;
    camera.updateProjectionMatrix();
    renderer.setSize(sizes.width, sizes.height);
});

// Animation Loop
const clock = new THREE.Clock();
let oldElapsedTime = 0;

const tick = () => {
    const elapsedTime = clock.getElapsedTime();
    const deltaTime = elapsedTime - oldElapsedTime;
    oldElapsedTime = elapsedTime;

    // Update physics
    physicsWorld.step(1 / 60, deltaTime, 3);

    // Update vehicle components (mesh follows physics body)
    vehicle.update();

    // Make camera follow vehicle smoothly (Third person trailing)
    const vehiclePos = vehicle.chassisBody.position;
    
    // Fixed trailing offset
    const targetCamPos = new THREE.Vector3(
        vehiclePos.x + 0,
        vehiclePos.y + 18,
        vehiclePos.z + 24
    );
    
    camera.position.lerp(targetCamPos, 0.05);
    camera.lookAt(vehiclePos.x, vehiclePos.y, vehiclePos.z);

    // Update floating animations and section names
    env.update(camera, sizes);

    // Check collisions for sections
    env.checkCollisions(vehicle.chassisBody);

    // Update Minimap UI
    mapCtx.clearRect(0, 0, mapSize, mapSize);
    
    // Draw radar ring
    mapCtx.beginPath();
    mapCtx.arc(mapSize/2, mapSize/2, mapSize/2.1, 0, Math.PI * 2);
    mapCtx.strokeStyle = 'rgba(255,255,255,0.05)';
    mapCtx.stroke();
    mapCtx.closePath();

    env.zones.forEach(zone => {
        const mx = zone.position.x * mapScale + mapSize / 2;
        const my = zone.position.z * mapScale + mapSize / 2;
        mapCtx.beginPath();
        // Dot represents the zone
        mapCtx.arc(mx, my, zone.radius * mapScale * 0.8, 0, Math.PI * 2);
        mapCtx.fillStyle = zone.active ? '#ffffff' : zone.color;
        mapCtx.fill();
        mapCtx.closePath();
    });

    // Draw vehicle tracker on map
    const vx = vehicle.chassisBody.position.x * mapScale + mapSize / 2;
    const vy = vehicle.chassisBody.position.z * mapScale + mapSize / 2;
    
    mapCtx.save();
    mapCtx.translate(vx, vy);
    const speedSq = vehicle.chassisBody.velocity.lengthSquared();
    if (speedSq > 1) {
        // Points visual arrow to velocity vector
        mapCtx.rotate(Math.atan2(vehicle.chassisBody.velocity.z, vehicle.chassisBody.velocity.x));
        mapCtx.beginPath();
        mapCtx.moveTo(6, 0);
        mapCtx.lineTo(-4, -3);
        mapCtx.lineTo(-4, 3);
    } else {
        mapCtx.beginPath();
        mapCtx.arc(0, 0, 4, 0, Math.PI*2);
    }
    mapCtx.fillStyle = '#f8fafc';
    mapCtx.fill();
    mapCtx.restore();

    renderer.render(scene, camera);
    window.requestAnimationFrame(tick);
};

tick();
