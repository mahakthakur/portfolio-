import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class World {
    constructor(scene, physicsWorld, material) {
        this.scene = scene;
        this.physicsWorld = physicsWorld;
        this.material = material;
        
        this.zones = []; 
        this.labelsContainer = document.getElementById('labels-container');

        this.createFloor();
        this.createSections();
    }

    createFloor() {
        const floorGeo = new THREE.PlaneGeometry(120, 120);
        const floorMat = new THREE.MeshStandardMaterial({ 
            color: '#18181b', 
            roughness: 0.8,
            metalness: 0.1
        });
        const floorMesh = new THREE.Mesh(floorGeo, floorMat);
        floorMesh.rotation.x = -Math.PI * 0.5;
        floorMesh.receiveShadow = true;
        this.scene.add(floorMesh);

        const floorShape = new CANNON.Plane();
        const floorBody = new CANNON.Body({
            mass: 0,
            shape: floorShape,
            material: this.material
        });
        floorBody.quaternion.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), -Math.PI * 0.5);
        this.physicsWorld.addBody(floorBody);
        
        this.createWall(0, 5, -60, 120, 10, 2);
        this.createWall(0, 5, 60, 120, 10, 2);
        this.createWall(-60, 5, 0, 2, 10, 120);
        this.createWall(60, 5, 0, 2, 10, 120);
    }
    
    createWall(x, y, z, width, height, depth) {
        const geo = new THREE.BoxGeometry(width, height, depth);
        const mat = new THREE.MeshStandardMaterial({ color: '#27272a' });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        this.scene.add(mesh);
        
        const shape = new CANNON.Box(new CANNON.Vec3(width/2, height/2, depth/2));
        const body = new CANNON.Body({ mass: 0, shape: shape, material: this.material });
        body.position.set(x, y, z);
        this.physicsWorld.addBody(body);
    }

    createSections() {
        this.createZone(
            -25, 0.1, -25, 
            'ABOUT', '#3b82f6',
            "<h2>About Me</h2><p>B.Tech IT student focused on impactful software development and Deep Learning.</p><p>Transforming complex data into intelligent solutions.</p>",
            "sphere"
        );

        this.createZone(
            25, 0.1, -25, 
            'EXPERTISE', '#8b5cf6',
            "<h2>Technical Expertise</h2><ul><li>Machine Learning & Deep Learning</li><li>Python Stack (Pandas, PyTorch, TensorFlow)</li><li>LLMs & Gen AI (LangChain, Prompt Engine)</li><li>C++ & DSA (100+ questions)</li><li>Infrastructure (Docker, AWS)</li></ul>",
            "icosahedron"
        );

        this.createZone(
            -25, 0.1, 25, 
            'PROJECTS', '#10b981',
            "<h2>Featured Projects</h2><ul><li>Generative AI LinkedIn Content Architect</li><li>Medical Imaging Diagnostic Classifier</li><li>Autonomous Sentiment Analysis Agent</li><li>ML Disaster Prediction System</li></ul>",
            "pyramid"
        );

        this.createZone(
            25, 0.1, 25, 
            'CONTACT', '#f59e0b',
            "<h2>Let's Connect</h2><p>Always open to discussing new opportunities exploring AI innovations.</p><p>Email: contact@example.com</p><p>GitHub: mahak-thakur</p>",
            "torusknot"
        );
        
        document.getElementById('close-content').addEventListener('click', () => {
            document.getElementById('content-overlay').classList.add('hidden');
        });
    }

    createZone(x, y, z, label, color, htmlContent, shapeType) {
        const padGeo = new THREE.CylinderGeometry(5, 5, 0.4, 32);
        const padMat = new THREE.MeshStandardMaterial({ 
            color: color, 
            emissive: color,
            emissiveIntensity: 0.1
        });
        const padMesh = new THREE.Mesh(padGeo, padMat);
        padMesh.position.set(x, y+0.2, z);
        padMesh.receiveShadow = true;
        this.scene.add(padMesh);
        
        const shape = new CANNON.Cylinder(5, 5, 0.4, 16);
        const body = new CANNON.Body({ mass: 0, shape: shape, material: this.material });
        body.quaternion.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), -Math.PI / 2);
        body.position.set(x, y+0.2, z);
        this.physicsWorld.addBody(body);

        const ringGeo = new THREE.TorusGeometry(4.5, 0.1, 16, 100);
        const ringMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.position.set(x, y+0.45, z);
        ringMesh.rotation.x = Math.PI/2;
        this.scene.add(ringMesh);

        // Render unique 3D structures based on the target zone
        let meshGeo;
        let isWireframe = false;
        if (shapeType === 'sphere') {
            meshGeo = new THREE.SphereGeometry(1.5, 32, 32);
        } else if (shapeType === 'icosahedron') {
            meshGeo = new THREE.IcosahedronGeometry(1.5, 0);
            isWireframe = true;
        } else if (shapeType === 'pyramid') {
            meshGeo = new THREE.TetrahedronGeometry(1.5, 0);
        } else if (shapeType === 'torusknot') {
            meshGeo = new THREE.TorusKnotGeometry(0.8, 0.3, 100, 16);
        } else {
            meshGeo = new THREE.BoxGeometry(2, 2, 2);
        }

        const meshMat = new THREE.MeshStandardMaterial({ 
            color: color, 
            emissive: color, 
            emissiveIntensity: 0.5, 
            wireframe: isWireframe 
        });
        const floatMesh = new THREE.Mesh(meshGeo, meshMat);
        floatMesh.position.set(x, y + 2.5, z);
        floatMesh.castShadow = true;
        this.scene.add(floatMesh);
        
        // HTML Label Map
        const labelDiv = document.createElement('div');
        labelDiv.className = 'zone-label';
        labelDiv.innerText = label;
        labelDiv.style.color = color;
        this.labelsContainer.appendChild(labelDiv);
        
        this.zones.push({
            position: new THREE.Vector3(x, y, z),
            radius: 5,
            label: label,
            color: color,
            content: htmlContent,
            floatMesh: floatMesh,
            labelDiv: labelDiv,
            active: false
        });
    }

    update(camera, sizes) {
        const tempV = new THREE.Vector3();
        const time = Date.now() * 0.002;
        
        this.zones.forEach(zone => {
            // Animate floating mesh
            zone.floatMesh.rotation.y += 0.015;
            zone.floatMesh.rotation.x += 0.01;
            zone.floatMesh.position.y = 3.5 + Math.sin(time + zone.position.x) * 0.5;

            // Project 3D coordinate to 2D
            tempV.copy(zone.floatMesh.position);
            tempV.y += 3; // Place label clearly above mesh
            tempV.project(camera);

            const x = (tempV.x *  .5 + .5) * sizes.width;
            const y = (tempV.y * -.5 + .5) * sizes.height;

            // Hide if behind camera
            if (tempV.z > 1) {
                zone.labelDiv.style.opacity = '0';
            } else {
                zone.labelDiv.style.opacity = '1';
                zone.labelDiv.style.transform = `translate(-50%, -50%) translate(${x}px,${y}px)`;
            }
        });
    }
    
    checkCollisions(vehicleBody) {
        const vPos = vehicleBody.position;
        const overlay = document.getElementById('content-overlay');
        const bodyContent = document.getElementById('content-body');
        
        let inAnyZone = false;
        
        this.zones.forEach(zone => {
            const dist = Math.sqrt(
                Math.pow(vPos.x - zone.position.x, 2) + 
                Math.pow(vPos.z - zone.position.z, 2)
            );
            
            if(dist < zone.radius) {
                inAnyZone = true;
                if(!zone.active) {
                    zone.active = true;
                    bodyContent.innerHTML = zone.content;
                    overlay.classList.remove('hidden');
                }
            } else {
                zone.active = false;
            }
        });
    }
}
