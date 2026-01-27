import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

let scene, camera, renderer;
let cubes = [];
let raycaster = new THREE.Raycaster();
let mouse = new THREE.Vector2();
let hovered = null;

init();
animate();

/* ---------------- INIT ---------------- */
function init() {
    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 100);
    camera.position.set(0, 0, 6);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(innerWidth, innerHeight);
    renderer.setPixelRatio(devicePixelRatio);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    document.body.appendChild(renderer.domElement);

    /* Lights */
    scene.add(new THREE.AmbientLight(0xffffff, 0.45));

    const key = new THREE.DirectionalLight(0xffffff, 0.9);
    key.position.set(5, 6, 5);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xffffff, 0.6);
    rim.position.set(0, 4, -6);
    scene.add(rim);

    const brands = [
        { color: 0x3b5998, svg: facebookSVG() },
        { color: 0xbb0000, svg: youtubeSVG() },
        { color: 0xbc2a8d, svg: instagramSVG() },
        { color: 0x0a66c2, svg: linkedinSVG() },
        { color: 0x1da1f2, svg: twitterSVG() },
    ];

    brands.forEach((b, i) => createCube(b, i));

    addEventListener("mousemove", onMouse);
    addEventListener("resize", onResize);
}

/* ---------------- CUBE FACTORY ---------------- */
function createCube(brand, index) {
    const group = new THREE.Group();
    group.position.x = (index - 2) * 1.3;

    /* Glass cube */
    const cube = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 0.8, 0.8),
        new THREE.MeshPhysicalMaterial({
            color: brand.color,
            metalness: 0.05,
            roughness: 0.2,
            transmission: 0.6,
            thickness: 1,
            clearcoat: 0.6,
            transparent: true,
            opacity: 0.7,
        })
    );
    group.add(cube);

    /* SVG → Sprite icon (ALWAYS visible) */
    const texture = svgToTexture(brand.svg);
    const material = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        depthTest: false,
    });

    const sprite = new THREE.Sprite(material);
    sprite.scale.set(0.45, 0.45, 1);
    sprite.position.z = 0.01; // optically centered
    group.add(sprite);

    group.userData = { cube, sprite };

    scene.add(group);
    cubes.push(group);
}

/* ---------------- SVG → Texture (CORRECT) ---------------- */
function svgToTexture(svg) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d");

    const texture = new THREE.CanvasTexture(canvas);

    const img = new Image();
    img.onload = () => {
        ctx.clearRect(0, 0, 256, 256);
        ctx.drawImage(img, 0, 0, 256, 256);
        texture.needsUpdate = true;
    };
    img.src = "data:image/svg+xml;utf8," + encodeURIComponent(svg);

    return texture;
}

/* ---------------- EVENTS ---------------- */
function onMouse(e) {
    mouse.x = (e.clientX / innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / innerHeight) * 2 + 1;
}

function onResize() {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
}

/* ---------------- LOOP ---------------- */
function animate(time) {
    requestAnimationFrame(animate);

    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(cubes, true);
    hovered = hits.length ? hits[0].object.parent : null;

    cubes.forEach((cube, i) => {
        cube.position.y = Math.sin(time * 0.001 + i) * 0.08;

        if (cube === hovered) {
            cube.position.z = THREE.MathUtils.lerp(cube.position.z, 0.3, 0.1);
            cube.rotation.y += 0.01;
        } else {
            cube.position.z = THREE.MathUtils.lerp(cube.position.z, 0, 0.1);
        }
    });

    renderer.render(scene, camera);
}

/* ---------------- SVG ICONS ---------------- */
function facebookSVG() {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white">
<path d="M22 12A10 10 0 1 0 10.5 21.9v-6.9H8v-3h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9
1.1 0 2.2.2 2.2.2v2.4H15c-1.3 0-1.7.8-1.7 1.6V12H16l-.5 3h-2.2v6.9A10 10 0 0 0 22 12z"/>
</svg>`;
}

function youtubeSVG() {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white">
<path d="M23 12s0-3.3-.4-4.8a3 3 0 0 0-2.1-2.1C19 4.7 12 4.7 12 4.7s-7 0-8.5.4
A3 3 0 0 0 1.4 7.2C1 8.7 1 12 1 12s0 3.3.4 4.8a3 3 0 0 0 2.1 2.1c1.5.4 8.5.4
8.5.4s7 0 8.5-.4a3 3 0 0 0 2.1-2.1c.4-1.5.4-4.8.4-4.8z"/>
<path d="M10 15.5v-7l6 3.5-6 3.5z" fill="black"/>
</svg>`;
}

function instagramSVG() {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white">
<rect x="2" y="2" width="20" height="20" rx="5"/>
<circle cx="12" cy="12" r="3.2" fill="black"/>
<circle cx="17.5" cy="6.5" r="1.2" fill="black"/>
</svg>`;
}

function linkedinSVG() {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white">
<path d="M4 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM3 8h2v13H3zM8 8h2v2h.1c.3-.6
1.2-1.2 2.4-1.2 2.6 0 3 1.7 3 3.9V21h-2v-6.3c0-1.5 0-3.4-2.1-3.4s-2.4
1.6-2.4 3.3V21H8z"/>
</svg>`;
}

function twitterSVG() {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white">
<path d="M22 5.9c-.8.4-1.6.6-2.5.8.9-.6 1.6-1.4 1.9-2.4-.8.5-1.8.9-2.8
1.1A4.3 4.3 0 0 0 12 8.4c0 .3 0 .6.1.8A12.2 12.2 0 0 1 3
4.9a4.3 4.3 0 0 0 1.3 5.7c-.7 0-1.4-.2-2-.5v.1
c0 2 1.4 3.7 3.3 4.1-.3.1-.7.2-1.1.2
-.3 0-.5 0-.7-.1.5 1.6 2 2.8 3.8 2.8
A8.7 8.7 0 0 1 2 19.5a12.3 12.3 0 0 0 6.7 2
c8 0 12.4-6.6 12.4-12.4v-.6
c.8-.5 1.5-1.2 1.9-2z"/>
</svg>`;
}
