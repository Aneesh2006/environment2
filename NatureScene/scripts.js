import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';

// Scene setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb); // Sky blue background
scene.fog = new THREE.Fog(0xa0c4ff, 60, 200); // Add atmospheric fog with better range

// Camera setup
const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 1000);
camera.position.set(20, 15, 30);
camera.lookAt(0, 0, 0);

console.log('Camera position:', camera.position);

// Renderer setup
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.8;
document.body.appendChild(renderer.domElement);

console.log('Renderer initialized:', renderer.domElement);

// Orbit controls with enhanced settings
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.target.set(0, 2, 0);
controls.minDistance = 10;
controls.maxDistance = 100;
controls.maxPolarAngle = Math.PI / 2 - 0.1; // Prevent going below ground
controls.minPolarAngle = 0.3; // Prevent going too high
controls.enablePan = true;
controls.panSpeed = 1.0;
controls.rotateSpeed = 0.5;
controls.zoomSpeed = 1.2;

console.log('Controls initialized with enhanced settings');

// Lighting - Enhanced for realism
const ambientLight = new THREE.AmbientLight(0xb3d9ff, 0.6);
scene.add(ambientLight);

// Hemisphere light for sky and ground
const hemiLight = new THREE.HemisphereLight(0x87ceeb, 0x3a7d44, 0.4);
scene.add(hemiLight);

// Main sun light
const sunLight = new THREE.DirectionalLight(0xfff8dc, 1.5);
sunLight.position.set(50, 50, 30);
sunLight.castShadow = true;
sunLight.shadow.camera.left = -80;
sunLight.shadow.camera.right = 80;
sunLight.shadow.camera.top = 80;
sunLight.shadow.camera.bottom = -80;
sunLight.shadow.camera.near = 0.1;
sunLight.shadow.camera.far = 150;
sunLight.shadow.mapSize.width = 2048;
sunLight.shadow.mapSize.height = 2048;
sunLight.shadow.bias = -0.0001;
scene.add(sunLight);

// Add a warm fill light
const fillLight = new THREE.DirectionalLight(0xffa95c, 0.3);
fillLight.position.set(-20, 10, -10);
scene.add(fillLight);

// Moon light (starts disabled)
const moonLight = new THREE.DirectionalLight(0xb0c4de, 0.5);
moonLight.position.set(-50, 50, -30);
moonLight.castShadow = true;
moonLight.shadow.camera.left = -80;
moonLight.shadow.camera.right = 80;
moonLight.shadow.camera.top = 80;
moonLight.shadow.camera.bottom = -80;
moonLight.shadow.camera.near = 0.1;
moonLight.shadow.camera.far = 150;
moonLight.shadow.mapSize.width = 2048;
moonLight.shadow.mapSize.height = 2048;
moonLight.shadow.bias = -0.0001;
moonLight.visible = false;
scene.add(moonLight);

// Add stars (for night mode)
const starsGeometry = new THREE.BufferGeometry();
const starsMaterial = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.7,
    transparent: true,
    opacity: 0
});

const starsVertices = [];
for (let i = 0; i < 1000; i++) {
    const x = (Math.random() - 0.5) * 400;
    const y = Math.random() * 200 + 50;
    const z = (Math.random() - 0.5) * 400;
    starsVertices.push(x, y, z);
}

starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
const stars = new THREE.Points(starsGeometry, starsMaterial);
scene.add(stars);

// Day/Night state
let isDay = true;
let transitionProgress = 0;
let isTransitioning = false;

// Sky (gradient or simple color - removed texture dependency)
// You can add a skybox texture later if you have the image
// For now, the scene.background provides a nice sky color

// Ground (grass) - Enhanced with more detail
const groundGeometry = new THREE.PlaneGeometry(300, 300, 128, 128);
const groundMaterial = new THREE.MeshStandardMaterial({
    color: 0x4a7c3c,
    roughness: 0.85,
    metalness: 0.05
});

// Create varied terrain with hills around the lake
const positions = groundGeometry.attributes.position.array;
for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const z = positions[i + 1];

    // Calculate distance from center (where lake will be)
    const distanceFromCenter = Math.sqrt(x * x + z * z);

    // Create gentle hills around the lake
    let height = 0;
    if (distanceFromCenter > 30) {
        height = Math.sin(x / 15) * Math.cos(z / 15) * 2;
        height += Math.sin(x / 8) * 1.5;
        height += Math.cos(z / 12) * 1.2;

        // Add some randomness
        height += (Math.random() - 0.5) * 0.5;
    } else {
        // Flatten area near lake
        height = -0.2;
    }

    positions[i + 2] = height;
}

groundGeometry.computeVertexNormals();
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

console.log('Enhanced ground added to scene');

// Create realistic rocks with rough textures
function createRock(size) {
    // Choose random rock shape with higher subdivision for smoother rocks
    const shapeType = Math.random();
    let geometry;

    if (shapeType < 0.3) {
        // Irregular dodecahedron (12-sided) - subdivided for smoothness
        geometry = new THREE.DodecahedronGeometry(size, 1);
    } else if (shapeType < 0.6) {
        // Icosahedron (20-sided) - subdivided
        geometry = new THREE.IcosahedronGeometry(size, 1);
    } else {
        // Use sphere for rounder rocks
        geometry = new THREE.SphereGeometry(size, 12, 12);
    }

    // Add gentle roughness by randomly displacing vertices (less sharp)
    const positions = geometry.attributes.position;
    const vertex = new THREE.Vector3();

    for (let i = 0; i < positions.count; i++) {
        vertex.fromBufferAttribute(positions, i);

        // Reduced displacement for smoother, weathered appearance
        const displacement = (Math.random() - 0.5) * size * 0.15; // Reduced from 0.4 to 0.15
        vertex.normalize().multiplyScalar(size + displacement);

        positions.setXYZ(i, vertex.x, vertex.y, vertex.z);
    }

    geometry.computeVertexNormals(); // Smooth normals for rounded appearance

    // Create varied rock colors (gray, brown, dark gray)
    const colorVariation = Math.random();
    let rockColor;
    if (colorVariation < 0.4) {
        rockColor = 0x696969; // Dim gray
    } else if (colorVariation < 0.7) {
        rockColor = 0x5a5a5a; // Darker gray
    } else {
        rockColor = 0x6b5d4f; // Brown-gray
    }

    const rock = new THREE.Mesh(
        geometry,
        new THREE.MeshStandardMaterial({
            color: rockColor,
            roughness: 0.95 + Math.random() * 0.05, // Very rough texture
            metalness: 0.05,
            flatShading: false // Smooth shading for rounded, weathered look
        })
    );

    // Random non-uniform scaling for more irregular shapes
    rock.scale.set(
        0.8 + Math.random() * 0.6,
        0.7 + Math.random() * 0.5,
        0.9 + Math.random() * 0.5
    );

    return rock;
}

// Add rocks and boulders around the lake with enhanced realism
for (let i = 0; i < 25; i++) {
    const rockSize = 0.5 + Math.random() * 2.5;
    const rock = createRock(rockSize);

    // Place rocks around the lake edge and some in clusters
    const angle = Math.random() * Math.PI * 2;
    const distance = 32 + Math.random() * 15;
    rock.position.set(
        Math.cos(angle) * distance,
        rockSize * 0.2, // Slightly embedded in ground
        Math.sin(angle) * distance
    );

    // Random rotation for natural placement
    rock.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
    );

    rock.castShadow = true;
    rock.receiveShadow = true;
    scene.add(rock);
}

// Add some smaller pebbles/stones around the lake
for (let i = 0; i < 20; i++) {
    const pebbleSize = 0.2 + Math.random() * 0.5;
    const pebble = createRock(pebbleSize);

    const angle = Math.random() * Math.PI * 2;
    const distance = 30 + Math.random() * 5;
    pebble.position.set(
        Math.cos(angle) * distance,
        pebbleSize * 0.15,
        Math.sin(angle) * distance
    );

    pebble.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
    );

    pebble.castShadow = true;
    pebble.receiveShadow = true;
    scene.add(pebble);
}

console.log('Realistic rocks and boulders added');

// Create different types of trees
function createOakTree(x, z) {
    const tree = new THREE.Group();

    // Trunk
    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.5, 4, 8),
        new THREE.MeshStandardMaterial({ color: 0x4a3728, roughness: 0.9 })
    );
    trunk.position.y = 2;
    trunk.castShadow = true;
    tree.add(trunk);

    // Round canopy
    const foliageMaterial = new THREE.MeshStandardMaterial({ color: 0x2d5016, roughness: 0.8 });
    for (let i = 0; i < 4; i++) {
        const foliage = new THREE.Mesh(
            new THREE.SphereGeometry(1.8 - i * 0.3, 8, 8),
            foliageMaterial
        );
        foliage.position.y = 4 + i * 0.6;
        foliage.position.x = (Math.random() - 0.5) * 0.5;
        foliage.position.z = (Math.random() - 0.5) * 0.5;
        foliage.castShadow = true;
        tree.add(foliage);
    }

    tree.position.set(x, 0, z);
    return tree;
}

function createPineTree(x, z) {
    const tree = new THREE.Group();

    // Trunk
    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.35, 5, 8),
        new THREE.MeshStandardMaterial({ color: 0x3d2817, roughness: 0.9 })
    );
    trunk.position.y = 2.5;
    trunk.castShadow = true;
    tree.add(trunk);

    // Conical foliage layers
    const foliageMaterial = new THREE.MeshStandardMaterial({ color: 0x1a4d2e, roughness: 0.8 });
    for (let i = 0; i < 5; i++) {
        const radius = 2 - i * 0.35;
        const foliage = new THREE.Mesh(
            new THREE.ConeGeometry(radius, 2, 8),
            foliageMaterial
        );
        foliage.position.y = 4 + i * 1.2;
        foliage.castShadow = true;
        tree.add(foliage);
    }

    tree.position.set(x, 0, z);
    return tree;
}

function createPalmTree(x, z) {
    const tree = new THREE.Group();

    // Curved trunk
    const trunkCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.5, 3, 0.5),
        new THREE.Vector3(0.3, 6, 0.3)
    );

    const trunkGeometry = new THREE.TubeGeometry(trunkCurve, 20, 0.3, 8, false);
    const trunk = new THREE.Mesh(
        trunkGeometry,
        new THREE.MeshStandardMaterial({ color: 0x8b7355, roughness: 0.9 })
    );
    trunk.castShadow = true;
    tree.add(trunk);

    // Palm leaves
    const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x3a7d2e, roughness: 0.7 });
    for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const leaf = new THREE.Mesh(
            new THREE.BoxGeometry(0.3, 3, 0.1),
            leafMaterial
        );
        leaf.position.set(
            0.3 + Math.cos(angle) * 1.5,
            6,
            0.3 + Math.sin(angle) * 1.5
        );
        leaf.rotation.z = angle - Math.PI / 2;
        leaf.rotation.y = angle;
        leaf.castShadow = true;
        tree.add(leaf);
    }

    tree.position.set(x, 0, z);
    return tree;
}

// Add various trees around the lake - More trees for a lusher scene
// First ring of trees - closer to the lake
for (let i = 0; i < 35; i++) {
    const angle = Math.random() * Math.PI * 2;
    const distance = 45 + Math.random() * 25;
    const x = Math.cos(angle) * distance;
    const z = Math.sin(angle) * distance;

    const treeType = Math.random();
    let tree;
    if (treeType < 0.4) {
        tree = createOakTree(x, z);
    } else if (treeType < 0.8) {
        tree = createPineTree(x, z);
    } else {
        tree = createPalmTree(x, z);
    }

    tree.scale.set(
        0.7 + Math.random() * 0.6,
        0.7 + Math.random() * 0.6,
        0.7 + Math.random() * 0.6
    );
    tree.rotation.y = Math.random() * Math.PI * 2;
    scene.add(tree);
}

// Second ring of trees - further out for depth
for (let i = 0; i < 500; i++) {
    const angle = Math.random() * Math.PI * 2;
    const distance = 75 + Math.random() * 30;
    const x = Math.cos(angle) * distance;
    const z = Math.sin(angle) * distance;

    const treeType = Math.random();
    let tree;
    if (treeType < 0.5) {
        tree = createOakTree(x, z);
    } else {
        tree = createPineTree(x, z);
    }

    tree.scale.set(
        0.8 + Math.random() * 0.7,
        0.8 + Math.random() * 0.7,
        0.8 + Math.random() * 0.7
    );
    tree.rotation.y = Math.random() * Math.PI * 2;
    scene.add(tree);
}

// Add some clustered trees (forest groups)
for (let cluster = 0; cluster < 10; cluster++) {
    const clusterX = (Math.random() - 0.5) * 150;
    const clusterZ = (Math.random() - 0.5) * 150;

    // Skip if too close to center (lake area)
    if (Math.sqrt(clusterX * clusterX + clusterZ * clusterZ) < 50) continue;

    // Add 5-8 trees per cluster
    const treesInCluster = 20 + Math.floor(Math.random() * 4);
    for (let t = 0; t < treesInCluster; t++) {
        const offsetX = (Math.random() - 0.5) * 15;
        const offsetZ = (Math.random() - 0.5) * 15;

        const treeType = Math.random();
        let tree;
        if (treeType < 0.6) {
            tree = createPineTree(clusterX + offsetX, clusterZ + offsetZ);
        } else {
            tree = createOakTree(clusterX + offsetX, clusterZ + offsetZ);
        }

        tree.scale.set(
            0.6 + Math.random() * 0.5,
            0.6 + Math.random() * 0.5,
            0.6 + Math.random() * 0.5
        );
        tree.rotation.y = Math.random() * Math.PI * 2;
        scene.add(tree);
    }
}

console.log('All trees added to scene');

// Create mountains in the background
function createMountain(x, z, height, width) {
    const mountain = new THREE.Group();

    // Create mountain with gradient colors (darker at bottom, lighter at top)
    const mountainGeometry = new THREE.ConeGeometry(width, height, 8, 4, false);

    // Apply vertex colors for gradient effect
    const colors = [];
    const positions = mountainGeometry.attributes.position;
    const color = new THREE.Color();

    for (let i = 0; i < positions.count; i++) {
        const y = positions.getY(i);
        const normalizedHeight = (y + height / 2) / height; // 0 at bottom, 1 at top

        // Dark brown/gray at bottom, lighter gray in middle, white at top
        if (normalizedHeight < 0.5) {
            color.setHex(0x4a4a4a); // Dark gray
        } else if (normalizedHeight < 0.7) {
            color.setHex(0x6a6a6a); // Medium gray
        } else {
            // Blend to white/snow at the peak
            const snowBlend = (normalizedHeight - 0.7) / 0.3;
            color.lerpColors(
                new THREE.Color(0x7a7a7a),
                new THREE.Color(0xf0f8ff),
                snowBlend
            );
        }

        colors.push(color.r, color.g, color.b);
    }

    mountainGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const mountainMaterial = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.85,
        metalness: 0.05,
        flatShading: true // Give it a faceted, rocky look
    });

    const mountainMesh = new THREE.Mesh(mountainGeometry, mountainMaterial);
    mountainMesh.position.y = height / 2;
    mountainMesh.castShadow = true;
    mountainMesh.receiveShadow = true;
    mountain.add(mountainMesh);

    // Add scattered snow patches for more realism
    for (let i = 0; i < 3; i++) {
        const snowPatch = new THREE.Mesh(
            new THREE.SphereGeometry(width * 0.15, 6, 6),
            new THREE.MeshStandardMaterial({
                color: 0xfffafa,
                roughness: 0.9,
                metalness: 0.1
            })
        );

        const angle = (Math.PI * 2 * i) / 3 + Math.random() * 0.5;
        const radius = width * 0.3;
        const patchHeight = height * 0.6 + Math.random() * height * 0.2;

        snowPatch.position.set(
            Math.cos(angle) * radius * 0.5,
            patchHeight,
            Math.sin(angle) * radius * 0.5
        );
        snowPatch.scale.set(1, 0.6, 1); // Flatten slightly
        mountain.add(snowPatch);
    }

    mountain.position.set(x, 0, z);
    return mountain;
}

// Add mountain range in the background
const mountainPositions = [
    { x: -120, z: -100, height: 40, width: 35 },
    { x: -80, z: -110, height: 50, width: 40 },
    { x: -40, z: -105, height: 45, width: 38 },
    { x: 0, z: -115, height: 55, width: 42 },
    { x: 40, z: -108, height: 48, width: 36 },
    { x: 80, z: -112, height: 52, width: 39 },
    { x: 120, z: -100, height: 42, width: 37 },
    { x: 100, z: -90, height: 35, width: 30 },
    { x: -100, z: -95, height: 38, width: 32 }
];

mountainPositions.forEach(pos => {
    const mountain = createMountain(pos.x, pos.z, pos.height, pos.width);
    mountain.rotation.y = Math.random() * Math.PI * 2;
    scene.add(mountain);
});

console.log('Mountains added');

// Add some clouds
function createCloud(x, y, z) {
    const cloud = new THREE.Group();

    // Random number of puffs for variety (8-15 spheres per cloud)
    const numPuffs = 8 + Math.floor(Math.random() * 8);

    // Create more realistic, fluffy clouds
    for (let i = 0; i < numPuffs; i++) {
        // Vary opacity for more realistic depth
        const puffOpacity = 0.6 + Math.random() * 0.3;

        const cloudMaterial = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: puffOpacity,
            roughness: 1.0,
            metalness: 0
        });

        // Vary sizes more dramatically
        const size = 1.2 + Math.random() * 2.5;
        const puff = new THREE.Mesh(
            new THREE.SphereGeometry(size, 8, 8),
            cloudMaterial
        );

        // Arrange in more organic, clustered pattern
        const angle = (i / numPuffs) * Math.PI * 2 + Math.random() * 0.5;
        const distance = Math.random() * 3;

        puff.position.set(
            Math.cos(angle) * distance + (Math.random() - 0.5) * 2,
            (Math.random() - 0.5) * 1.5,
            Math.sin(angle) * distance + (Math.random() - 0.5) * 2
        );

        // Random scale for each puff
        const scaleVariation = 0.8 + Math.random() * 0.4;
        puff.scale.set(
            scaleVariation,
            scaleVariation * (0.7 + Math.random() * 0.3),
            scaleVariation
        );

        cloud.add(puff);
    }

    cloud.position.set(x, y, z);
    return cloud;
}

const clouds = [];
// Create more clouds at various heights and positions
for (let i = 0; i < 12; i++) {
    const cloud = createCloud(
        Math.random() * 200 - 100,
        15 + Math.random() * 15,
        Math.random() * 200 - 100
    );

    // Give each cloud random properties for movement
    const cloudData = {
        mesh: cloud,
        speedX: 0.01 + Math.random() * 0.02,
        speedZ: (Math.random() - 0.5) * 0.005,
        bobSpeed: 0.5 + Math.random() * 1.0,
        bobAmount: 0.3 + Math.random() * 0.5,
        rotationSpeed: (Math.random() - 0.5) * 0.001,
        initialY: cloud.position.y
    };

    clouds.push(cloudData);
    scene.add(cloud);
}

// Create a realistic organic-shaped lake (not a perfect circle)
const lakeGeometry = new THREE.CircleGeometry(30, 128); // More segments for better shape

// Deform the circular lake into an organic, natural shape
const lakePositions = lakeGeometry.attributes.position;
const vertex = new THREE.Vector3();

for (let i = 0; i < lakePositions.count; i++) {
    vertex.fromBufferAttribute(lakePositions, i);

    // Skip center vertex
    if (vertex.x === 0 && vertex.y === 0) continue;

    // Get angle and distance from center
    const angle = Math.atan2(vertex.y, vertex.x);
    const distance = Math.sqrt(vertex.x * vertex.x + vertex.y * vertex.y);

    // Create irregular edge using multiple sine waves
    const irregularity1 = Math.sin(angle * 3 + 0.5) * 3;
    const irregularity2 = Math.sin(angle * 5 - 1.2) * 2;
    const irregularity3 = Math.cos(angle * 7 + 0.8) * 1.5;
    const irregularity4 = Math.sin(angle * 4 + 2) * 2.5;

    // Combine irregularities for natural shape
    const totalIrregularity = irregularity1 + irregularity2 + irregularity3 + irregularity4;
    const newDistance = distance + totalIrregularity;

    // Apply new position
    vertex.x = Math.cos(angle) * newDistance;
    vertex.y = Math.sin(angle) * newDistance;

    lakePositions.setXY(i, vertex.x, vertex.y);
}

lakeGeometry.computeBoundingBox();
lakeGeometry.computeVertexNormals();

const lakeMaterial = new THREE.MeshStandardMaterial({
    color: 0x1e5f8c,
    transparent: true,
    opacity: 0.8,
    metalness: 0.9,
    roughness: 0.1,
    envMapIntensity: 1.0
});

const lake = new THREE.Mesh(lakeGeometry, lakeMaterial);
lake.rotation.x = -Math.PI / 2;
lake.position.y = 0.05;
lake.receiveShadow = true;

scene.add(lake);

console.log('Organic-shaped lake created');

// Create a fishing person beside the lake
function createFishingPerson() {
    const person = new THREE.Group();

    // Body colors
    const skinColor = 0xffd5a3;
    const shirtColor = 0x4169e1; // Royal blue
    const pantsColor = 0x2c3e50; // Dark blue-gray
    const hairColor = 0x3d2817;

    // Head
    const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.4, 16, 16),
        new THREE.MeshStandardMaterial({ color: skinColor })
    );
    head.position.y = 2.8;
    person.add(head);

    // Hair
    const hair = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 16, 16),
        new THREE.MeshStandardMaterial({ color: hairColor })
    );
    hair.position.y = 2.95;
    hair.scale.set(1, 0.6, 1);
    person.add(hair);

    // Torso
    const torso = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 0.4, 1, 16),
        new THREE.MeshStandardMaterial({ color: shirtColor })
    );
    torso.position.y = 1.8;
    person.add(torso);

    // Left arm (holding fishing rod)
    const leftUpperArm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 0.6, 8),
        new THREE.MeshStandardMaterial({ color: shirtColor })
    );
    leftUpperArm.position.set(-0.5, 2.0, 0);
    leftUpperArm.rotation.z = Math.PI / 4;
    person.add(leftUpperArm);

    const leftLowerArm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.1, 0.6, 8),
        new THREE.MeshStandardMaterial({ color: skinColor })
    );
    leftLowerArm.position.set(-0.75, 1.5, 0);
    leftLowerArm.rotation.z = -Math.PI / 6;
    person.add(leftLowerArm);

    // Right arm
    const rightUpperArm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 0.6, 8),
        new THREE.MeshStandardMaterial({ color: shirtColor })
    );
    rightUpperArm.position.set(0.5, 1.9, 0);
    rightUpperArm.rotation.z = -Math.PI / 6;
    person.add(rightUpperArm);

    const rightLowerArm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.1, 0.5, 8),
        new THREE.MeshStandardMaterial({ color: skinColor })
    );
    rightLowerArm.position.set(0.65, 1.4, 0.1);
    rightLowerArm.rotation.z = Math.PI / 8;
    person.add(rightLowerArm);

    // Left leg
    const leftLeg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.13, 0.9, 8),
        new THREE.MeshStandardMaterial({ color: pantsColor })
    );
    leftLeg.position.set(-0.2, 0.75, 0);
    person.add(leftLeg);

    // Right leg (bent, sitting/resting position)
    const rightUpperLeg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.13, 0.6, 8),
        new THREE.MeshStandardMaterial({ color: pantsColor })
    );
    rightUpperLeg.position.set(0.2, 0.9, 0);
    rightUpperLeg.rotation.x = Math.PI / 6;
    person.add(rightUpperLeg);

    const rightLowerLeg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.12, 0.5, 8),
        new THREE.MeshStandardMaterial({ color: pantsColor })
    );
    rightLowerLeg.position.set(0.2, 0.4, 0.3);
    rightLowerLeg.rotation.x = Math.PI / 3;
    person.add(rightLowerLeg);

    // Shoes
    const leftShoe = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 0.1, 0.3),
        new THREE.MeshStandardMaterial({ color: 0x1a1a1a })
    );
    leftShoe.position.set(-0.2, 0.25, 0.1);
    person.add(leftShoe);

    const rightShoe = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 0.1, 0.3),
        new THREE.MeshStandardMaterial({ color: 0x1a1a1a })
    );
    rightShoe.position.set(0.2, 0.1, 0.5);
    rightShoe.rotation.x = Math.PI / 4;
    person.add(rightShoe);

    // Fishing rod
    const rodCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-0.85, 1.2, 0),
        new THREE.Vector3(-1.5, 2.5, 0),
        new THREE.Vector3(-2.0, 3.5, 0.5)
    );

    const rodGeometry = new THREE.TubeGeometry(rodCurve, 20, 0.03, 8, false);
    const rod = new THREE.Mesh(
        rodGeometry,
        new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.8 })
    );
    person.add(rod);

    // Fishing line
    const lineGeometry = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-2.0, 3.5, 0.5),
        new THREE.Vector3(-3.0, 0.1, 2.0)
    ]);
    const line = new THREE.Line(
        lineGeometry,
        new THREE.LineBasicMaterial({ color: 0xcccccc, linewidth: 1 })
    );
    person.add(line);

    // All body parts cast shadows
    person.traverse((child) => {
        if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
        }
    });

    return person;
}

// Position the fishing person by the lake
const fishingPerson = createFishingPerson();
fishingPerson.position.set(28, 0, 5); // Near the lake shore
fishingPerson.rotation.y = -Math.PI / 4; // Facing the lake
scene.add(fishingPerson);

console.log('Fishing person added to scene');

// Create second fisherman - Standing style with different outfit
function createStandingFisherman() {
    const person = new THREE.Group();

    // Different color scheme
    const skinColor = 0xd4a574;
    const hatColor = 0x8b7355; // Brown hat
    const shirtColor = 0xff6b35; // Orange shirt
    const pantsColor = 0x654321; // Brown pants

    // Head
    const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.35, 16, 16),
        new THREE.MeshStandardMaterial({ color: skinColor })
    );
    head.position.y = 2.6;
    person.add(head);

    // Fishing hat
    const hatBrim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.5, 0.05, 16),
        new THREE.MeshStandardMaterial({ color: hatColor })
    );
    hatBrim.position.y = 2.7;
    person.add(hatBrim);

    const hatTop = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.35, 0.3, 16),
        new THREE.MeshStandardMaterial({ color: hatColor })
    );
    hatTop.position.y = 2.85;
    person.add(hatTop);

    // Torso
    const torso = new THREE.Mesh(
        new THREE.CylinderGeometry(0.38, 0.42, 1.1, 16),
        new THREE.MeshStandardMaterial({ color: shirtColor })
    );
    torso.position.y = 1.7;
    person.add(torso);

    // Left arm (holding rod upright)
    const leftUpperArm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.13, 0.65, 8),
        new THREE.MeshStandardMaterial({ color: shirtColor })
    );
    leftUpperArm.position.set(-0.55, 1.9, 0);
    leftUpperArm.rotation.z = Math.PI / 3;
    person.add(leftUpperArm);

    const leftLowerArm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.6, 8),
        new THREE.MeshStandardMaterial({ color: skinColor })
    );
    leftLowerArm.position.set(-0.85, 1.5, 0);
    leftLowerArm.rotation.z = Math.PI / 8;
    person.add(leftLowerArm);

    // Right arm (relaxed at side)
    const rightUpperArm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.13, 0.65, 8),
        new THREE.MeshStandardMaterial({ color: shirtColor })
    );
    rightUpperArm.position.set(0.55, 1.85, 0);
    rightUpperArm.rotation.z = -Math.PI / 12;
    person.add(rightUpperArm);

    const rightLowerArm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.6, 8),
        new THREE.MeshStandardMaterial({ color: skinColor })
    );
    rightLowerArm.position.set(0.7, 1.3, 0.1);
    person.add(rightLowerArm);

    // Standing legs
    const leftLeg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.14, 1.0, 8),
        new THREE.MeshStandardMaterial({ color: pantsColor })
    );
    leftLeg.position.set(-0.2, 0.6, 0);
    person.add(leftLeg);

    const rightLeg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.14, 1.0, 8),
        new THREE.MeshStandardMaterial({ color: pantsColor })
    );
    rightLeg.position.set(0.2, 0.6, 0);
    person.add(rightLeg);

    // Boots
    const leftBoot = new THREE.Mesh(
        new THREE.BoxGeometry(0.25, 0.15, 0.35),
        new THREE.MeshStandardMaterial({ color: 0x2c1810 })
    );
    leftBoot.position.set(-0.2, 0.1, 0.1);
    person.add(leftBoot);

    const rightBoot = new THREE.Mesh(
        new THREE.BoxGeometry(0.25, 0.15, 0.35),
        new THREE.MeshStandardMaterial({ color: 0x2c1810 })
    );
    rightBoot.position.set(0.2, 0.1, 0.1);
    person.add(rightBoot);

    // Vertical fishing rod
    const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 3.5, 8),
        new THREE.MeshStandardMaterial({ color: 0x654321, roughness: 0.7 })
    );
    rod.position.set(-0.9, 2.2, 0);
    rod.rotation.z = Math.PI / 12;
    person.add(rod);

    // Fishing line
    const lineGeometry = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-0.8, 3.8, 0),
        new THREE.Vector3(-1.5, 0.1, 3.5)
    ]);
    const line = new THREE.Line(
        lineGeometry,
        new THREE.LineBasicMaterial({ color: 0xcccccc, linewidth: 1 })
    );
    person.add(line);

    person.traverse((child) => {
        if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
        }
    });

    return person;
}

// Create third fisherman - Sitting with bucket style
function createSittingFisherman() {
    const person = new THREE.Group();

    // Another color scheme
    const skinColor = 0xc68642;
    const capColor = 0x1e3a8a; // Blue cap
    const vestColor = 0x92400e; // Brown vest
    const shirtColor = 0xfef3c7; // Light yellow
    const pantsColor = 0x475569; // Gray pants

    // Head
    const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 16, 16),
        new THREE.MeshStandardMaterial({ color: skinColor })
    );
    head.position.y = 1.8;
    person.add(head);

    // Baseball cap
    const capBrim = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.02, 0.3),
        new THREE.MeshStandardMaterial({ color: capColor })
    );
    capBrim.position.set(0, 1.85, 0.25);
    person.add(capBrim);

    const capTop = new THREE.Mesh(
        new THREE.SphereGeometry(0.4, 16, 16),
        new THREE.MeshStandardMaterial({ color: capColor })
    );
    capTop.position.y = 1.95;
    capTop.scale.set(1, 0.6, 1);
    person.add(capTop);

    // Torso (sitting position)
    const torso = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.45, 0.9, 16),
        new THREE.MeshStandardMaterial({ color: shirtColor })
    );
    torso.position.set(0, 1.2, 0.1);
    torso.rotation.x = Math.PI / 12;
    person.add(torso);

    // Vest
    const vest = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.47, 0.7, 16),
        new THREE.MeshStandardMaterial({ color: vestColor })
    );
    vest.position.set(0, 1.3, 0.15);
    vest.rotation.x = Math.PI / 12;
    person.add(vest);

    // Arms holding rod horizontally
    const leftUpperArm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 0.6, 8),
        new THREE.MeshStandardMaterial({ color: shirtColor })
    );
    leftUpperArm.position.set(-0.5, 1.4, 0.2);
    leftUpperArm.rotation.z = Math.PI / 3;
    leftUpperArm.rotation.x = Math.PI / 6;
    person.add(leftUpperArm);

    const leftLowerArm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.1, 0.5, 8),
        new THREE.MeshStandardMaterial({ color: skinColor })
    );
    leftLowerArm.position.set(-0.7, 1.1, 0.5);
    leftLowerArm.rotation.z = -Math.PI / 6;
    leftLowerArm.rotation.x = Math.PI / 4;
    person.add(leftLowerArm);

    const rightUpperArm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 0.6, 8),
        new THREE.MeshStandardMaterial({ color: shirtColor })
    );
    rightUpperArm.position.set(0.5, 1.4, 0.2);
    rightUpperArm.rotation.z = -Math.PI / 3;
    rightUpperArm.rotation.x = Math.PI / 6;
    person.add(rightUpperArm);

    const rightLowerArm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.1, 0.5, 8),
        new THREE.MeshStandardMaterial({ color: skinColor })
    );
    rightLowerArm.position.set(0.7, 1.1, 0.5);
    rightLowerArm.rotation.z = Math.PI / 6;
    rightLowerArm.rotation.x = Math.PI / 4;
    person.add(rightLowerArm);

    // Sitting legs
    const leftUpperLeg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.14, 0.7, 8),
        new THREE.MeshStandardMaterial({ color: pantsColor })
    );
    leftUpperLeg.position.set(-0.25, 0.7, 0.1);
    leftUpperLeg.rotation.x = Math.PI / 3;
    person.add(leftUpperLeg);

    const leftLowerLeg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.12, 0.6, 8),
        new THREE.MeshStandardMaterial({ color: pantsColor })
    );
    leftLowerLeg.position.set(-0.25, 0.3, 0.5);
    leftLowerLeg.rotation.x = -Math.PI / 3;
    person.add(leftLowerLeg);

    const rightUpperLeg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.14, 0.7, 8),
        new THREE.MeshStandardMaterial({ color: pantsColor })
    );
    rightUpperLeg.position.set(0.25, 0.7, 0.1);
    rightUpperLeg.rotation.x = Math.PI / 3;
    person.add(rightUpperLeg);

    const rightLowerLeg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.12, 0.6, 8),
        new THREE.MeshStandardMaterial({ color: pantsColor })
    );
    rightLowerLeg.position.set(0.25, 0.3, 0.5);
    rightLowerLeg.rotation.x = -Math.PI / 3;
    person.add(rightLowerLeg);

    // Shoes
    const leftShoe = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.12, 0.32),
        new THREE.MeshStandardMaterial({ color: 0x4a4a4a })
    );
    leftShoe.position.set(-0.25, 0.08, 0.8);
    person.add(leftShoe);

    const rightShoe = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.12, 0.32),
        new THREE.MeshStandardMaterial({ color: 0x4a4a4a })
    );
    rightShoe.position.set(0.25, 0.08, 0.8);
    person.add(rightShoe);

    // Horizontal fishing rod
    const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 2.5, 8),
        new THREE.MeshStandardMaterial({ color: 0x2c5f2d, roughness: 0.6 })
    );
    rod.position.set(0, 1.1, 0.8);
    rod.rotation.z = Math.PI / 2;
    rod.rotation.y = Math.PI / 6;
    person.add(rod);

    // Fishing bucket beside him
    const bucket = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.22, 0.4, 16),
        new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.5 })
    );
    bucket.position.set(0.8, 0.2, 0);
    person.add(bucket);

    // Bucket handle
    const handleCurve = new THREE.EllipseCurve(
        0, 0,
        0.25, 0.3,
        0, Math.PI,
        false,
        0
    );
    const handlePoints = handleCurve.getPoints(20);
    const handleGeometry = new THREE.BufferGeometry().setFromPoints(
        handlePoints.map(p => new THREE.Vector3(p.x, p.y + 0.4, 0))
    );
    const handle = new THREE.Line(
        handleGeometry,
        new THREE.LineBasicMaterial({ color: 0x555555, linewidth: 2 })
    );
    handle.position.set(0.8, 0.2, 0);
    handle.rotation.x = Math.PI / 2;
    person.add(handle);

    // Fishing line
    const lineGeometry = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(1.2, 1.1, 1.0),
        new THREE.Vector3(2.0, 0.1, 2.5)
    ]);
    const line = new THREE.Line(
        lineGeometry,
        new THREE.LineBasicMaterial({ color: 0xcccccc, linewidth: 1 })
    );
    person.add(line);

    person.traverse((child) => {
        if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
        }
    });

    return person;
}

// Add second fisherman (standing, orange shirt, brown hat)
const fisherman2 = createStandingFisherman();
fisherman2.position.set(-25, 0, -15); // Different side of the lake
fisherman2.rotation.y = Math.PI / 3; // Facing different direction
scene.add(fisherman2);

// Add third fisherman (sitting with bucket, vest, blue cap)
const fisherman3 = createSittingFisherman();
fisherman3.position.set(15, 0, -28); // Another spot
fisherman3.rotation.y = -Math.PI / 4;
scene.add(fisherman3);

console.log('Three fishermen added to scene with different styles');

// Add 3D text on the lake
const fontLoader = new FontLoader();
fontLoader.load('https://threejs.org/examples/fonts/helvetiker_bold.typeface.json', function (font) {
    // Create first text: "CG Lab Assignment"
    const textGeometry1 = new TextGeometry('CG Lab Assignment', {
        font: font,
        size: 3,
        height: 0.5,
        curveSegments: 12,
        bevelEnabled: true,
        bevelThickness: 0.1,
        bevelSize: 0.05,
        bevelOffset: 0,
        bevelSegments: 5
    });

    const textMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 0.3,
        roughness: 0.4,
        emissive: 0x222222
    });

    const textMesh1 = new THREE.Mesh(textGeometry1, textMaterial);

    // Center the text
    textGeometry1.computeBoundingBox();
    const textWidth1 = textGeometry1.boundingBox.max.x - textGeometry1.boundingBox.min.x;

    textMesh1.position.set(-textWidth1 / 2, 1.5, 0);
    textMesh1.rotation.x = -Math.PI / 2;
    textMesh1.castShadow = true;
    textMesh1.receiveShadow = true;
    scene.add(textMesh1);

    // Create second text: "2023BCS-038"
    const textGeometry2 = new TextGeometry('2023BCS-038', {
        font: font,
        size: 2.5,
        height: 0.5,
        curveSegments: 12,
        bevelEnabled: true,
        bevelThickness: 0.1,
        bevelSize: 0.05,
        bevelOffset: 0,
        bevelSegments: 5
    });

    const textMesh2 = new THREE.Mesh(textGeometry2, textMaterial);

    // Center the text
    textGeometry2.computeBoundingBox();
    const textWidth2 = textGeometry2.boundingBox.max.x - textGeometry2.boundingBox.min.x;

    textMesh2.position.set(-textWidth2 / 2, 1.5, -5);
    textMesh2.rotation.x = -Math.PI / 2;
    textMesh2.castShadow = true;
    textMesh2.receiveShadow = true;
    scene.add(textMesh2);

    console.log('3D Text added to lake');
});

// Add some birds (simple animated objects)
const birds = [];
for (let i = 0; i < 5; i++) {
    const birdGeometry = new THREE.ConeGeometry(0.2, 0.5, 4);
    const birdMaterial = new THREE.MeshStandardMaterial({ color: 0x000000 });
    const bird = new THREE.Mesh(birdGeometry, birdMaterial);
    bird.position.set(
        Math.random() * 100 - 50,
        15 + Math.random() * 10,
        Math.random() * 100 - 50
    );
    bird.rotation.z = Math.PI / 2;
    birds.push({
        mesh: bird,
        speed: 0.1 + Math.random() * 0.1,
        radius: 30 + Math.random() * 20,
        angle: Math.random() * Math.PI * 2,
        height: bird.position.y
    });
    scene.add(bird);
}

// Animate
let time = 0;
let frameCount = 0;
function animate() {
    requestAnimationFrame(animate);
    time += 0.01;
    frameCount++;

    // Log first frame to confirm animation is running
    if (frameCount === 1) {
        console.log('Animation started! Scene children:', scene.children.length);
    }

    // Animate clouds with enhanced dynamic movement
    clouds.forEach((cloudData, index) => {
        const cloud = cloudData.mesh;

        // Move clouds horizontally at different speeds with acceleration
        cloud.position.x += cloudData.speedX * (1 + Math.sin(time * 0.1 + index) * 0.3);
        cloud.position.z += cloudData.speedZ * (1 + Math.cos(time * 0.15 + index) * 0.5);

        // Enhanced vertical bobbing with multiple wave frequencies
        const bob1 = Math.sin(time * cloudData.bobSpeed + index) * cloudData.bobAmount;
        const bob2 = Math.sin(time * cloudData.bobSpeed * 0.5 + index * 2) * cloudData.bobAmount * 0.5;
        const bob3 = Math.cos(time * cloudData.bobSpeed * 1.5 + index * 0.5) * cloudData.bobAmount * 0.3;
        cloud.position.y = cloudData.initialY + bob1 + bob2 + bob3;

        // Enhanced rotation with variable speed
        cloud.rotation.y += cloudData.rotationSpeed * (1 + Math.sin(time * 0.2 + index) * 0.5);
        cloud.rotation.z = Math.sin(time * 0.3 + index) * 0.05; // Add subtle tilt

        // Add slight scaling (breathing effect)
        const scaleVariation = 1 + Math.sin(time * 0.4 + index * 0.7) * 0.08;
        cloud.scale.set(scaleVariation, scaleVariation * 0.95, scaleVariation);

        // Wrap around when clouds go off screen
        if (cloud.position.x > 120) {
            cloud.position.x = -120;
        }
        if (cloud.position.x < -120) {
            cloud.position.x = 120;
        }
        if (cloud.position.z > 120) {
            cloud.position.z = -120;
        }
        if (cloud.position.z < -120) {
            cloud.position.z = 120;
        }

        // Enhanced individual puff animation
        cloud.children.forEach((puff, puffIndex) => {
            // Multiple layers of movement for each puff
            const wave1 = Math.sin(time * 2 + puffIndex + index) * 0.015;
            const wave2 = Math.cos(time * 1.5 + puffIndex * 0.5 + index) * 0.01;
            const wave3 = Math.sin(time * 3 + puffIndex * 2 + index * 0.3) * 0.008;

            puff.position.y += wave1 + wave2 + wave3;

            // Add subtle horizontal movement to puffs
            puff.position.x += Math.sin(time + puffIndex + index * 0.5) * 0.003;
            puff.position.z += Math.cos(time * 0.8 + puffIndex * 1.5 + index) * 0.003;

            // Rotate individual puffs slightly
            puff.rotation.x = Math.sin(time * 0.5 + puffIndex) * 0.1;
            puff.rotation.z = Math.cos(time * 0.6 + puffIndex) * 0.1;

            // Slight scale pulsing for organic feel
            const puffScale = 1 + Math.sin(time * 1.2 + puffIndex * 0.8 + index) * 0.05;
            puff.scale.set(puffScale, puffScale * 0.9, puffScale);
        });
    });

    // Animate lake with waves
    const lakePos = lakeGeometry.attributes.position;
    for (let i = 0; i < lakePos.count; i++) {
        const x = lakePos.getX(i);
        const y = lakePos.getY(i);
        const wave = Math.sin(x * 0.5 + time) * Math.cos(y * 0.5 + time * 0.7) * 0.1;
        lakePos.setZ(i, wave);
    }
    lakePos.needsUpdate = true;
    lakeGeometry.computeVertexNormals();

    // Animate birds flying in circles
    birds.forEach(bird => {
        bird.angle += bird.speed * 0.01;
        bird.mesh.position.x = Math.cos(bird.angle) * bird.radius;
        bird.mesh.position.z = Math.sin(bird.angle) * bird.radius;
        bird.mesh.position.y = bird.height + Math.sin(time * 2 + bird.angle) * 0.5;
        bird.mesh.rotation.y = bird.angle + Math.PI / 2;
    });

    // Handle day/night transition
    if (isTransitioning) {
        transitionProgress += 0.02;
        if (transitionProgress >= 1) {
            transitionProgress = 1;
            isTransitioning = false;
        }

        const t = isDay ? 1 - transitionProgress : transitionProgress;

        // Transition colors
        const dayColor = new THREE.Color(0x87ceeb);
        const nightColor = new THREE.Color(0x0a1128);
        scene.background.lerpColors(dayColor, nightColor, 1 - t);

        const dayFogColor = new THREE.Color(0xa0c4ff);
        const nightFogColor = new THREE.Color(0x0a1128);
        scene.fog.color.lerpColors(dayFogColor, nightFogColor, 1 - t);

        // Transition lighting
        ambientLight.intensity = 0.6 * t + 0.2 * (1 - t);
        ambientLight.color.setHex(isDay ? 0xb3d9ff : 0x4a5a7a);

        hemiLight.intensity = 0.4 * t;
        sunLight.intensity = 1.5 * t;
        fillLight.intensity = 0.3 * t;
        moonLight.intensity = 0.5 * (1 - t);

        // Toggle visibility
        if (transitionProgress > 0.5) {
            sunLight.visible = isDay;
            fillLight.visible = isDay;
            moonLight.visible = !isDay;
        }

        // Stars opacity
        starsMaterial.opacity = 1 - t;
    }

    controls.update();
    renderer.render(scene, camera);
}
animate();

console.log('Setup complete! Total objects in scene:', scene.children.length);

// Day/Night toggle functionality
const dayNightButton = document.getElementById('day-night-toggle');
const timeIcon = document.getElementById('time-icon');
const timeText = document.getElementById('time-text');

function toggleDayNight() {
    if (isTransitioning) return; // Prevent multiple clicks during transition

    isDay = !isDay;
    isTransitioning = true;
    transitionProgress = 0;

    // Update button
    if (isDay) {
        timeIcon.textContent = '☀️';
        timeText.textContent = 'Day';
    } else {
        timeIcon.textContent = '🌙';
        timeText.textContent = 'Night';
    }
}

dayNightButton.addEventListener('click', toggleDayNight);

// Handle resizing
window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
});
