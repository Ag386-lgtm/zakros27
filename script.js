import * as THREE from 'three';

// ==========================================
// 1. إعداد المشهد والمحرك
// ==========================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87CEEB); 
scene.fog = new THREE.Fog(0x87CEEB, 50, 400); 

const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// ==========================================
// 2. الإضاءة ونظام النهار والليل
// ==========================================
const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xffeedd, 1);
sunLight.position.set(100, 200, 100);
sunLight.castShadow = true;
sunLight.shadow.camera.left = -200;
sunLight.shadow.camera.right = 200;
sunLight.shadow.camera.top = 200;
sunLight.shadow.camera.bottom = -200;
sunLight.shadow.mapSize.width = 2048;
sunLight.shadow.mapSize.height = 2048;
scene.add(sunLight);

// بيئة ديناميكية للانعكاسات
const envMap = new THREE.CubeTextureLoader().load([
    'https://threejs.org/examples/textures/cube/SwedishRoyalCastle/px.jpg',
    'https://threejs.org/examples/textures/cube/SwedishRoyalCastle/nx.jpg',
    'https://threejs.org/examples/textures/cube/SwedishRoyalCastle/py.jpg',
    'https://threejs.org/examples/textures/cube/SwedishRoyalCastle/ny.jpg',
    'https://threejs.org/examples/textures/cube/SwedishRoyalCastle/pz.jpg',
    'https://threejs.org/examples/textures/cube/SwedishRoyalCastle/nz.jpg'
]);
scene.environment = envMap;

let isNight = false;

// ==========================================
// 3. بناء المدينة (الأرضية والمباني)
// ==========================================
const citySize = 1000;

// الأرضية (الأسفلت)
const floorGeo = new THREE.PlaneGeometry(citySize, citySize);
const floorMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.8 });
const floor = new THREE.Mesh(floorGeo, floorMat);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

// شبكة الشوارع
const gridHelper = new THREE.GridHelper(citySize, 50, 0xffffff, 0x555555);
gridHelper.position.y = 0.1;
scene.add(gridHelper);

// دالة إنشاء المباني
function createBuildings() {
    const buildingGeo = new THREE.BoxGeometry(1, 1, 1);
    const buildingMat = new THREE.MeshStandardMaterial({ color: 0x8899aa, roughness: 0.5, metalness: 0.2 });
    const numBuildings = 400;

    for (let i = 0; i < numBuildings; i++) {
        const mesh = new THREE.Mesh(buildingGeo, buildingMat);
        
        // إبعاد عشوائية
        const w = Math.random() * 20 + 10;
        const d = Math.random() * 20 + 10;
        const h = Math.random() * 60 + 20;
        mesh.scale.set(w, h, d);

        // مواضع عشوائية مع ترك مسافات للطرق
        let x, z;
        do {
            x = (Math.random() - 0.5) * citySize * 0.9;
            z = (Math.random() - 0.5) * citySize * 0.9;
        } while (Math.abs(x) < 10 || Math.abs(z) < 10); // إبقاء المنتصف فارغاً

        mesh.position.set(x, h / 2, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        scene.add(mesh);
    }
}
createBuildings();

// ==========================================
// 4. بناء السيارة
// ==========================================
const carGroup = new THREE.Group();

// الهيكل
const bodyGeo = new THREE.BoxGeometry(2.2, 1, 4.5);
const carMaterial = new THREE.MeshStandardMaterial({ color: 0xff6600, metalness: 0.7, roughness: 0.2 }); // برتقالي
const carBody = new THREE.Mesh(bodyGeo, carMaterial);
carBody.position.y = 0.7;
carBody.castShadow = true;
carGroup.add(carBody);

// الكابينة (الزجاج)
const cabinGeo = new THREE.BoxGeometry(1.8, 0.8, 2);
const cabinMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.9, roughness: 0.1 });
const cabin = new THREE.Mesh(cabinGeo, cabinMat);
cabin.position.set(0, 1.6, -0.2);
cabin.castShadow = true;
carGroup.add(cabin);

// الأضواء الأمامية والخلفية
const headLightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
const tailLightMat = new THREE.MeshBasicMaterial({ color: 0xff0000 });

const hlGeo = new THREE.BoxGeometry(0.4, 0.2, 0.1);
const hl1 = new THREE.Mesh(hlGeo, headLightMat); hl1.position.set(-0.7, 0.7, 2.3);
const hl2 = new THREE.Mesh(hlGeo, headLightMat); hl2.position.set(0.7, 0.7, 2.3);
carGroup.add(hl1, hl2);

const tl1 = new THREE.Mesh(hlGeo, tailLightMat); tl1.position.set(-0.7, 0.7, -2.3);
const tl2 = new THREE.Mesh(hlGeo, tailLightMat); tl2.position.set(0.7, 0.7, -2.3);
carGroup.add(tl1, tl2);

// العجلات
const wheelGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.4, 24);
const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
const rimMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 1, roughness: 0.1 });
const wheels = [];

const wheelPos = [
    { x: -1.1, z: 1.4 }, { x: 1.1, z: 1.4 },
    { x: -1.1, z: -1.4 }, { x: 1.1, z: -1.4 }
];

wheelPos.forEach(pos => {
    const wheelGroup = new THREE.Group();
    
    const tire = new THREE.Mesh(wheelGeo, wheelMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    wheelGroup.add(tire);

    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.42, 16), rimMat);
    rim.rotation.z = Math.PI / 2;
    wheelGroup.add(rim);

    wheelGroup.position.set(pos.x, 0.5, pos.z);
    carGroup.add(wheelGroup);
    wheels.push(wheelGroup);
});

scene.add(carGroup);
carGroup.position.set(0, 0, 0);

// ==========================================
// 5. فيزياء القيادة
// ==========================================
const physics = {
    speed: 0,
    maxSpeed: 180, // كم/س
    accel: 40,
    brakeForce: 80,
    friction: 15,
    turnSpeed: 2.5
};

const keys = { w: false, s: false, a: false, d: false };
let currentCameraMode = 'chase';

// لوحة المفاتيح
window.addEventListener('keydown', (e) => {
    if(e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') keys.w = true;
    if(e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') keys.s = true;
    if(e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') keys.a = true;
    if(e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') keys.d = true;
    if(e.key === 'n' || e.key === 'N') toggleNightMode();
});
window.addEventListener('keyup', (e) => {
    if(e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') keys.w = false;
    if(e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') keys.s = false;
    if(e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') keys.a = false;
    if(e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') keys.d = false;
});

// أزرار اللمس
const bindTouch = (id, key) => {
    const btn = document.getElementById(id);
    const start = (e) => { e.preventDefault(); keys[key] = true; };
    const end = (e) => { e.preventDefault(); keys[key] = false; };
    btn.addEventListener('touchstart', start);
    btn.addEventListener('touchend', end);
    btn.addEventListener('mousedown', start);
    btn.addEventListener('mouseup', end);
    btn.addEventListener('mouseleave', end);
};
bindTouch('btn-gas', 'w');
bindTouch('btn-brake', 's');
bindTouch('btn-left', 'a');
bindTouch('btn-right', 'd');

// تبديل الكاميرا
document.getElementById('cam-chase').onclick = () => {
    currentCameraMode = 'chase';
    document.getElementById('cam-chase').classList.add('active');
    document.getElementById('cam-cockpit').classList.remove('active');
};
document.getElementById('cam-cockpit').onclick = () => {
    currentCameraMode = 'cockpit';
    document.getElementById('cam-cockpit').classList.add('active');
    document.getElementById('cam-chase').classList.remove('active');
};

// نظام النهار والليل
function toggleNightMode() {
    isNight = !isNight;
    if(isNight) {
        scene.background = new THREE.Color(0x0a1128);
        scene.fog.color.setHex(0x0a1128);
        ambientLight.intensity = 0.1;
        sunLight.color.setHex(0x4477ff); // ضوء القمر
        sunLight.intensity = 0.3;
    } else {
        scene.background = new THREE.Color(0x87CEEB);
        scene.fog.color.setHex(0x87CEEB);
        ambientLight.intensity = 0.4;
        sunLight.color.setHex(0xffeedd);
        sunLight.intensity = 1;
    }
}
// تبديل تلقائي كل 30 ثانية
setInterval(toggleNightMode, 30000);

// ==========================================
// 6. حلقة اللعبة (Game Loop)
// ==========================================
const clock = new THREE.Clock();
const speedEl = document.getElementById('speed-val');
const minimapCanvas = document.getElementById('minimap');
const ctx = minimapCanvas.getContext('2d');

function updatePhysics(delta) {
    // معالجة السرعة
    if(keys.w) physics.speed += physics.accel * delta;
    else if(keys.s) {
        if(physics.speed > 0) physics.speed -= physics.brakeForce * delta;
        else physics.speed -= physics.accel * 0.5 * delta; // رجوع للخلف
    } else {
        if(physics.speed > 0) physics.speed = Math.max(0, physics.speed - physics.friction * delta);
        if(physics.speed < 0) physics.speed = Math.min(0, physics.speed + physics.friction * delta);
    }

    // تحديد السرعة القصوى
    if(physics.speed > physics.maxSpeed) physics.speed = physics.maxSpeed;
    if(physics.speed < -physics.maxSpeed / 2) physics.speed = -physics.maxSpeed / 2;

    // تحديث العداد
    speedEl.innerText = Math.abs(Math.round(physics.speed));

    // معالجة التوجيه
    if(Math.abs(physics.speed) > 1) {
        const direction = physics.speed > 0 ? 1 : -1;
        if(keys.a) carGroup.rotation.y += physics.turnSpeed * delta * (physics.speed / physics.maxSpeed) * direction;
        if(keys.d) carGroup.rotation.y -= physics.turnSpeed * delta * (physics.speed / physics.maxSpeed) * direction;
    }

    // تحريك السيارة
    carGroup.translateZ(physics.speed * delta * 0.05);

    // تدوير العجلات
    wheels.forEach(wheel => {
        wheel.children[0].rotation.x += physics.speed * delta * 0.1; // الإطار
        wheel.children[1].rotation.x += physics.speed * delta * 0.1; // الجنط
    });
}

function updateCamera(delta) {
    if(currentCameraMode === 'chase') {
        const targetPos = new THREE.Vector3(0, 4, -8);
        targetPos.applyQuaternion(carGroup.quaternion);
        targetPos.add(carGroup.position);
        
        camera.position.lerp(targetPos, 5 * delta);
        camera.lookAt(carGroup.position.x, carGroup.position.y + 1, carGroup.position.z);
    } else {
        // كاميرا داخلية
        const targetPos = new THREE.Vector3(0, 1.6, 0.5);
        targetPos.applyQuaternion(carGroup.quaternion);
        targetPos.add(carGroup.position);
        
        camera.position.lerp(targetPos, 15 * delta);
        
        const lookAtPos = new THREE.Vector3(0, 1.6, 10);
        lookAtPos.applyQuaternion(carGroup.quaternion);
        lookAtPos.add(carGroup.position);
        camera.lookAt(lookAtPos);
    }
}

function updateMinimap() {
    ctx.clearRect(0, 0, 150, 150);
    
    // خلفية الخريطة
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(0, 0, 150, 150);
    
    // موقع السيارة (في المنتصف)
    const carX = 75;
    const carY = 75;
    
    // رسم اتجاه السيارة (مثلث)
    ctx.save();
    ctx.translate(carX, carY);
    ctx.rotate(-carGroup.rotation.y);
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(5, 5);
    ctx.lineTo(-5, 5);
    ctx.closePath();
    ctx.fillStyle = '#ff6600';
    ctx.fill();
    ctx.restore();
}

function animate() {
    requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.1); // منع القفزات الكبيرة

    updatePhysics(delta);
    updateCamera(delta);
    updateMinimap();

    renderer.render(scene, camera);
}

// ==========================================
// 7. التشغيل الأولي
// ==========================================
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// إخفاء شاشة التحميل بعد ثانيتين
setTimeout(() => {
    const loader = document.getElementById('loading-screen');
    loader.style.opacity = '0';
    setTimeout(() => loader.style.display = 'none', 1000);
    animate();
}, 2000);
