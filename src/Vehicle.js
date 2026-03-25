import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class Vehicle {
    constructor(scene, physicsWorld, material) {
        this.scene = scene;
        this.physicsWorld = physicsWorld;
        this.material = material;
        
        this.createChassis();
        this.setupControls();
        this.canDrive = false;
    }
    
    enable() {
        this.canDrive = true;
        this.chassisBody.wakeUp();
    }

    createChassis() {
        // SUV Physical Proportions
        const chassisShape = new CANNON.Box(new CANNON.Vec3(1.1, 0.8, 2.3)); 
        this.chassisBody = new CANNON.Body({ mass: 400, material: this.material });
        this.chassisBody.addShape(chassisShape);
        this.chassisBody.position.set(0, 5, 0); 
        this.chassisBody.angularDamping = 0.95; 
        this.chassisBody.linearDamping = 0.4; 
        this.chassisBody.fixedRotation = true; 
        this.physicsWorld.addBody(this.chassisBody);

        this.chassisMesh = new THREE.Group();
        this.scene.add(this.chassisMesh);

        // BMW iX3 Styling Constants
        const paintColor = '#f8fafc'; // Pearl White
        const accentBlue = '#0284c7'; // BMW i Electric Blue
        const glassColor = '#0f172a'; // Deep tint glass

        // Main Body (Lower)
        const lowerBodyGeo = new THREE.BoxGeometry(2.2, 1, 4.6);
        const paintMat = new THREE.MeshStandardMaterial({ 
            color: paintColor, roughness: 0.1, metalness: 0.8 
        });
        const lowerBodyMesh = new THREE.Mesh(lowerBodyGeo, paintMat);
        lowerBodyMesh.position.y = 0.5;
        lowerBodyMesh.castShadow = true;
        this.chassisMesh.add(lowerBodyMesh);

        // SUV Cabin (Upper)
        const cabinGeo = new THREE.BoxGeometry(2.0, 0.8, 2.8);
        const cabinMat = new THREE.MeshPhysicalMaterial({
            color: glassColor, transmission: 0.2, opacity: 0.9, transparent: true, roughness: 0.1, metalness: 0.7
        });
        const cabinMesh = new THREE.Mesh(cabinGeo, cabinMat);
        cabinMesh.position.set(0, 1.4, -0.4); 
        cabinMesh.castShadow = true;
        this.chassisMesh.add(cabinMesh);

        // Roof Panel
        const roofGeo = new THREE.BoxGeometry(1.9, 0.1, 2.7);
        const roofMesh = new THREE.Mesh(roofGeo, paintMat);
        roofMesh.position.set(0, 1.8, -0.4);
        roofMesh.castShadow = true;
        this.chassisMesh.add(roofMesh);

        // BMW 'i' Accents
        const accentGeo = new THREE.BoxGeometry(0.85, 0.55, 0.05);
        const accentMat = new THREE.MeshBasicMaterial({ color: accentBlue });
        const leftAccent = new THREE.Mesh(accentGeo, accentMat);
        leftAccent.position.set(-0.5, 0.6, -2.31);
        const rightAccent = new THREE.Mesh(accentGeo, accentMat);
        rightAccent.position.set(0.5, 0.6, -2.31);
        this.chassisMesh.add(leftAccent, rightAccent);

        // Twin Kidney Grilles
        const grilleGeo = new THREE.BoxGeometry(0.8, 0.5, 0.1);
        const grilleMat = new THREE.MeshStandardMaterial({ color: '#000000', roughness: 0.9, metalness: 0.2 });
        const leftGrille = new THREE.Mesh(grilleGeo, grilleMat);
        leftGrille.position.set(-0.5, 0.6, -2.32);
        const rightGrille = new THREE.Mesh(grilleGeo, grilleMat);
        rightGrille.position.set(0.5, 0.6, -2.32);
        this.chassisMesh.add(leftGrille, rightGrille);

        // Sleek Headlights
        const lightGeo = new THREE.BoxGeometry(0.5, 0.15, 0.1);
        const lightMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
        const hlL = new THREE.Mesh(lightGeo, lightMat); hlL.position.set(-0.9, 0.75, -2.32);
        const hlR = new THREE.Mesh(lightGeo, lightMat); hlR.position.set(0.9, 0.75, -2.32);
        this.chassisMesh.add(hlL, hlR);

        // Taillights
        const tailGeo = new THREE.BoxGeometry(0.7, 0.2, 0.1);
        const tailMat = new THREE.MeshBasicMaterial({ color: '#ef4444' });
        const tlL = new THREE.Mesh(tailGeo, tailMat); tlL.position.set(-0.7, 0.75, 2.31);
        const tlR = new THREE.Mesh(tailGeo, tailMat); tlR.position.set(0.7, 0.75, 2.31);
        this.chassisMesh.add(tlL, tlR);

        // Heavy SUV Wheels
        const wheelGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.4, 32);
        const tireMat = new THREE.MeshStandardMaterial({ color: '#111111', roughness: 0.9 });
        wheelGeo.rotateZ(Math.PI / 2);
        
        const w1 = new THREE.Mesh(wheelGeo, tireMat); w1.position.set(1.1, 0.55, 1.4);
        const w2 = new THREE.Mesh(wheelGeo, tireMat); w2.position.set(-1.1, 0.55, 1.4);
        const w3 = new THREE.Mesh(wheelGeo, tireMat); w3.position.set(1.1, 0.55, -1.4);
        const w4 = new THREE.Mesh(wheelGeo, tireMat); w4.position.set(-1.1, 0.55, -1.4);
        this.chassisMesh.add(w1, w2, w3, w4);

        // Rims (Aero Wheels like iX3)
        const rimGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.41, 16);
        const rimMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.9, roughness: 0.2 });
        rimGeo.rotateZ(Math.PI / 2);
        const r1 = new THREE.Mesh(rimGeo, rimMat); r1.position.set(1.1, 0.55, 1.4);
        const r2 = new THREE.Mesh(rimGeo, rimMat); r2.position.set(-1.1, 0.55, 1.4);
        const r3 = new THREE.Mesh(rimGeo, rimMat); r3.position.set(1.1, 0.55, -1.4);
        const r4 = new THREE.Mesh(rimGeo, rimMat); r4.position.set(-1.1, 0.55, -1.4);
        this.chassisMesh.add(r1, r2, r3, r4);

        this.targetRotation = 0;
    }

    setupControls() {
        this.keys = { forward: false, backward: false, left: false, right: false };

        window.addEventListener('keydown', (e) => this.onKey(e.code, true));
        window.addEventListener('keyup', (e) => this.onKey(e.code, false));

        // Mobile Controls Hooks
        const bindTouch = (id, key) => {
            const btn = document.getElementById(id);
            if (!btn) return;
            btn.addEventListener('touchstart', (e) => { e.preventDefault(); this.onKey(key, true); }, {passive: false});
            btn.addEventListener('touchend', (e) => { e.preventDefault(); this.onKey(key, false); }, {passive: false});
            
            btn.addEventListener('mousedown', () => this.onKey(key, true));
            btn.addEventListener('mouseup', () => this.onKey(key, false));
            btn.addEventListener('mouseleave', () => this.onKey(key, false));
        };

        bindTouch('btn-up', 'ArrowUp');
        bindTouch('btn-down', 'ArrowDown');
        bindTouch('btn-left', 'ArrowLeft');
        bindTouch('btn-right', 'ArrowRight');
    }

    onKey(code, isPressed) {
        switch(code) {
            case 'ArrowUp':
                this.keys.forward = isPressed;
                break;
            case 'ArrowDown':
                this.keys.backward = isPressed;
                break;
            case 'ArrowLeft':
                this.keys.left = isPressed;
                break;
            case 'ArrowRight':
                this.keys.right = isPressed;
                break;
        }
    }

    update() {
        if (!this.canDrive) {
            this.chassisMesh.position.copy(this.chassisBody.position);
            return;
        }
        
        this.chassisBody.wakeUp();

        // Increased Arcade forces for heavy SUV mass
        const forceMagnitude = 45000;
        const worldForce = new CANNON.Vec3(0, 0, 0);

        if (this.keys.forward) worldForce.z -= forceMagnitude;
        if (this.keys.backward) worldForce.z += forceMagnitude;
        if (this.keys.left) worldForce.x -= forceMagnitude;
        if (this.keys.right) worldForce.x += forceMagnitude;

        // Apply world-relative force
        if (worldForce.lengthSquared() > 0) {
            this.chassisBody.applyForce(worldForce, this.chassisBody.position);
            // Calculate target visual rotation
            this.targetRotation = Math.atan2(worldForce.x, worldForce.z);
        }

        // Clamp maximum speed
        const maxSpeed = 35;
        const velocity = this.chassisBody.velocity;
        const speed = Math.sqrt(velocity.x * velocity.x + velocity.z * velocity.z);
        if (speed > maxSpeed) {
            const ratio = maxSpeed / speed;
            velocity.x *= ratio;
            velocity.z *= ratio;
        }
        
        // Slerp the mesh rotation towards target (visual only)
        const currentQuat = this.chassisMesh.quaternion;
        const targetQuat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0), this.targetRotation);
        currentQuat.slerp(targetQuat, 0.2);
        
        // Sync position manually
        this.chassisMesh.position.copy(this.chassisBody.position);
    }
}
