import * as THREE from 'three';

// ==========================================
// 1. الإعدادات الأساسية
// ==========================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87CEEB);
scene.fog = new THREE.Fog(0x87CEEB, 100, 500); 

const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// ==========================================
// 2. الإضاءة
// ==========================================
const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xffeedd, 1.2);
sunLight.position.set(100, 200, 100);
sunLight.castShadow = true;
sunLight.shadow.camera.left = -200;
sunLight.shadow.camera.right = 200;
sunLight.shadow.camera.top = 200;
sunLight.shadow.camera.bottom = -200;
sunLight.shadow.mapSize.width = 2048;
sunLight.shadow.mapSize.height = 2048;
scene.add(sunLight);

// ==========================================
// 3. بناء المدينة (الطرق، المروج، البيوت)
// ==========================================
const citySize = 1000;

// أرضية المدينة (عشب)
const groundGeo = new THREE.PlaneGeometry(citySize, citySize);
const groundMat = new THREE.MeshStandardMaterial({ color: 0x2d5a27 }); // أخضر عشبي
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// الأسفلت للطرق
const roadMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
const road1 = new THREE.Mesh(new THREE.PlaneGeometry(40, citySize), roadMat);
road1.rotation.x = -Math.PI / 2;
road1.position.y = 0.1;
road1.receiveShadow = true;
scene.add(road1);

const road2 = new THREE.Mesh(new THREE.PlaneGeometry(citySize, 40), roadMat);
road2.rotation.x = -Math.PI / 2;
road2.position.y = 0.1;
road2.receiveShadow = true;
scene.add(road2);

// خطوط الطريق
const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
const lineGeo = new THREE.PlaneGeometry(1, citySize);
const lines = [new THREE.Mesh(lineGeo, lineMat), new THREE.Mesh(lineGeo, lineMat)];
lines[0].rotation.x = -Math.PI / 2; lines[0].position.set(0, 0.15, 0);
scene.add(lines[0]);

// دالة إنشاء البيوت
function createHouse(x, z) {
    const houseGroup = new THREE.Group();
    
    // الجدران
    const walls = new THREE.Mesh(new THREE.BoxGeometry(15, 10, 15), new THREE.MeshStandardMaterial({ color: 0xd2b48c }));
    walls.position.y = 5;
    walls.castShadow = true; walls.receiveShadow = true;
    houseGroup.add(walls);

    // السقف (مثلث)
    const roofGeo = new THREE.ConeGeometry(12, 6, 4);
    const roof = new THREE.Mesh(roofGeo, new THREE.MeshStandardMaterial({ color: 0x8b4513 }));
    roof.position.y = 13;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    houseGroup.add(roof);

    houseGroup.position.set(x, 0, z);
    scene.add(houseGroup);
}

// توليد بيوت بشكل عشوائي بعيداً عن الشوارع
for(let i=0; i<40; i++) {
    let x = (Math.random() - 0.5) * citySize * 0.8;
    let z = (Math.random() - 0.5) * citySize * 0.8;
    if(Math.abs(x) > 30 && Math.abs(z) > 30) {
        createHouse(x, z);
    }
}

// دالة إنشاء الأشجار (حدائق)
function createTree(x, z) {
    const treeGroup = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 4), new THREE.MeshStandardMaterial({ color: 0x5c4033 }));
    trunk.position.y = 2;
    trunk.castShadow = true;
    treeGroup.add(trunk);

    const leaves = new THREE.Mesh(new THREE.SphereGeometry(3, 8, 8), new THREE.MeshStandardMaterial({ color: 0x228b22 }));
    leaves.position.y = 5;
    leaves.castShadow = true;
    treeGroup.add(leaves);

    treeGroup.position.set(x, 0, z);
    scene.add(treeGroup);
}

// زراعة الأشجار على جوانب الطرق
for(let i = -citySize/2; i < citySize/2; i+=30) {
    createTree(25, i);
    createTree(-25, i);
    createTree(i, 25);
    createTree(i, -25);
}

// ==========================================
// 4. بناء السيارة (تفاصيل أكثر)
// ==========================================
const carGroup = new THREE.Group();
const carColor = 0xff6600;

const bodyMat = new THREE.MeshStandardMaterial({ color: carColor, metalness: 0.8, roughness: 0.2 });
const glassMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 1, roughness: 0.1 });

// الهيكل السفلي
const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.8, 4.5), bodyMat);
body.position.y = 0.8;
body.castShadow = true;
carGroup.add(body);

// الكابينة
const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.7, 2.2), glassMat);
cabin.position.set(0, 1.5, -0.2);
cabin.castShadow = true;
carGroup.add(cabin);

// المصابيح
const lightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
const tlMat = new THREE.MeshBasicMaterial({ color: 0xff0000 });
const hlGeo = new THREE.BoxGeometry(0.5, 0.2, 0.1);
const hl1 = new THREE.Mesh(hlGeo, lightMat); hl1.position.set(-0.7, 0.8, 2.3); carGroup.add(hl1);
const hl2 = new THREE.Mesh(hlGeo, lightMat); hl2.position.set(0.7, 0.8, 2.3); carGroup.add(hl2);
const tl1 = new THREE.Mesh(hlGeo, tlMat); tl1.position.set(-0.7, 0.8, -2.3); carGroup.add(tl1);
const tl2 = new THREE.Mesh(hlGeo, tlMat); tl2.position.set(0.7, 0.8, -2.3); carGroup.add(tl2);

// الإطارات
const wheels = [];
const wheelGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.4, 16);
const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
const rimMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 1 });

[-1.1, 1.1].forEach(x => {
    [1.5, -1.5].forEach(z => {
        const wGroup = new THREE.Group();
        const tire = new THREE.Mesh(wheelGeo, wheelMat); tire.rotation.z = Math.PI/2; tire.castShadow = true;
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.42, 8), rimMat); rim.rotation.z = Math.PI/2;
        wGroup.add(tire, rim);
        wGroup.position.set(x, 0.5, z);
        carGroup.add(wGroup);
        wheels.push(wGroup);
    });
});

scene.add(carGroup);
carGroup.position.set(0, 0, 0);

// ==========================================
// 5. السكان (المارة)
// ==========================================
const pedestrians = [];
const pedMat = new THREE.MeshStandardMaterial({ color: 0x3366ff });
const headMat = new THREE.MeshStandardMaterial({ color: 0xffcc99 });

function spawnPedestrian() {
    const pedGroup = new THREE.Group();
    
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.5), pedMat);
    body.position.y = 0.75;
    body.castShadow = true;
    pedGroup.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.3), headMat);
    head.position.y = 1.7;
    head.castShadow = true;
    pedGroup.add(head);

    // موقع عشوائي على الرصيف
    let x = (Math.random() - 0.5) * 100;
    let z = (Math.random() < 0.5 ? 28 : -28); // المشي على الرصيف
    if(Math.random() < 0.5) { [x, z] = [z, x]; }

    pedGroup.position.set(x, 0, z);
    scene.add(pedGroup);
    
    // حالة المارة
    pedestrians.push({
        mesh: pedGroup,
        speed: Math.random() * 2 + 1,
        dir: Math.random() > 0.5 ? 1 : -1
    });
}

for(let i=0; i<30; i++) spawnPedestrian();

// ==========================================
// 6. الفيزياء والتحكم
// ==========================================
const physics = { speed: 0, maxSpeed: 150, accel: 35, brake: 60, friction: 10, turn: 2.5 };
const keys = { w: false, s: false, a: false, d: false };
let lives = 3;
let isGameOver = false;

// لوحة المفاتيح
window.addEventListener('keydown', (e) => {
    if(e.key === 'w' || e.key === 'ArrowUp') keys.w = true;
    if(e.key === 's' || e.key === 'ArrowDown') keys.s = true;
    if(e.key === 'a' || e.key === 'ArrowLeft') keys.a = true;
    if(e.key === 'd' || e.key === 'ArrowRight') keys.d = true;
});
window.addEventListener('keyup', (e) => {
    if(e.key === 'w' || e.key === 'ArrowUp') keys.w = false;
    if(e.key === 's' || e.key === 'ArrowDown') keys.s = false;
    if(e.key === 'a' || e.key === 'ArrowLeft') keys.a = false;
    if(e.key === 'd' || e.key === 'ArrowRight') keys.d = false;
});

// أزرار اللمس
const bindTouch = (id, key) => {
    const btn = document.getElementById(id);
    const start = (e) => { e.preventDefault(); keys[key] = true; };
    const end = (e) => { e.preventDefault(); keys[key] = false; };
    btn.addEventListener('touchstart', start); btn.addEventListener('touchend', end);
    btn.addEventListener('mousedown', start); btn.addEventListener('mouseup', end);
};
bindTouch('btn-gas', 'w'); bindTouch('btn-brake', 's'); bindTouch('btn-left', 'a'); bindTouch('btn-right', 'd');

// ==========================================
// 7. الكاميرات
// ==========================================
let camMode = 'chase';
document.getElementById('cam-chase').onclick = () => { camMode = 'chase'; document.getElementById('cam-chase').classList.add('active'); document.getElementById('cam-cockpit').classList.remove('active'); };
document.getElementById('cam-cockpit').onclick = () => { camMode = 'cockpit'; document.getElementById('cam-cockpit').classList.add('active'); document.getElementById('cam-chase').classList.remove('active'); };

// ==========================================
// 8. نظام التصادم والأرواح
// ==========================================
function takeDamage() {
    if(isGameOver) return;
    lives--;
    updateHeartsUI();
    if(lives <= 0) {
        isGameOver = true;
        alert("تحطمت السيارة! انتهت اللعبة.");
        window.location.reload();
    } else {
        // تأثير ارتداد
        physics.speed = -physics.speed * 0.5;
        carGroup.position.y = 1; // قفزة بسيطة
        setTimeout(() => carGroup.position.y = 0, 200);
    }
}

function updateHeartsUI() {
    const hearts = ['❤️', '❤️', '❤️'];
    for(let i = 0; i < 3 - lives; i++) hearts[i] = '🖤';
    document.getElementById('hearts').innerText = hearts.join(' ');
}

// ==========================================
// 9. حلقة اللعبة (Game Loop)
// ==========================================
const clock = new THREE.Clock();
const speedEl = document.getElementById('speed-val');
const ctx = document.getElementById('minimap').getContext('2d');

function updatePhysics(delta) {
    if(isGameOver) return;

    if(keys.w) physics.speed += physics.accel * delta;
    else if(keys.s) {
        if(physics.speed > 0) physics.speed -= physics.brake * delta;
        else physics.speed -= physics.accel * 0.5 * delta;
    } else {
        if(physics.speed > 0) physics.speed = Math.max(0, physics.speed - physics.friction * delta);
        if(physics.speed < 0) physics.speed = Math.min(0, physics.speed + physics.friction * delta);
    }

    if(physics.speed > physics.maxSpeed) physics.speed = physics.maxSpeed;
    if(physics.speed < -physics.maxSpeed/2) physics.speed = -physics.maxSpeed/2;

    speedEl.innerText = Math.abs(Math.round(physics.speed));

    if(Math.abs(physics.speed) > 1) {
        const dir = physics.speed > 0 ? 1 : -1;
        if(keys.a) carGroup.rotation.y += physics.turn * delta * (physics.speed / physics.maxSpeed) * dir;
        if(keys.d) carGroup.rotation.y -= physics.turn * delta * (physics.speed / physics.maxSpeed) * dir;
    }

    carGroup.translateZ(physics.speed * delta * 0.05);
    wheels.forEach(w => w.children[0].rotation.x += physics.speed * delta * 0.1);

    // تصادم بسيط مع البيوت (اصطدام دائري)
    scene.children.forEach(child => {
        if(child.isGroup && child.children.length > 0 && child !== carGroup) {
            const dist = carGroup.position.distanceTo(child.position);
            if(dist < 10 && Math.abs(physics.speed) > 40) { // إذا اقترب وسرعته عالية
                takeDamage();
            }
        }
    });
}

function updatePedestrians(delta) {
    pedestrians.forEach(p => {
        p.mesh.position.z += p.speed * p.dir * delta;
        p.mesh.rotation.y = p.dir > 0 ? 0 : Math.PI;
        // ارتداد المارة إذا وصلوا لنهاية الرصيف
        if(p.mesh.position.z > citySize/2 || p.mesh.position.z < -citySize/2) p.dir *= -1;
    });
}

function updateCamera(delta) {
    if(camMode === 'chase') {
        const targetPos = new THREE.Vector3(0, 4, -9);
        targetPos.applyQuaternion(carGroup.quaternion);
        targetPos.add(carGroup.position);
        camera.position.lerp(targetPos, 5 * delta);
        camera.lookAt(carGroup.position.x, carGroup.position.y + 1.5, carGroup.position.z);
    } else {
        const targetPos = new THREE.Vector3(0, 1.5, 0.5);
        targetPos.applyQuaternion(carGroup.quaternion);
        targetPos.add(carGroup.position);
        camera.position.copy(targetPos);
        
        const lookAt = new THREE.Vector3(0, 1.5, 10);
        lookAt.applyQuaternion(carGroup.quaternion);
        lookAt.add(carGroup.position);
        camera.lookAt(lookAt);
    }
}

function updateMinimap() {
    ctx.clearRect(0, 0, 150, 150);
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(0, 0, 150, 150);
    
    // رسم الطرق
    ctx.fillStyle = '#555';
    ctx.fillRect(70, 0, 10, 150); // طريق عمودي
    ctx.fillRect(0, 70, 150, 10); // طريق أفقي

    // رسم موقع السيارة
    const scale = 150 / citySize;
    const carX = 75 + (carGroup.position.x * scale);
    const carY = 75 + (carGroup.position.z * scale);

    ctx.save();
    ctx.translate(carX, carY);
    ctx.rotate(-carGroup.rotation.y);
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(4, 4);
    ctx.lineTo(-4, 4);
    ctx.closePath();
    ctx.fillStyle = '#ff6600';
    ctx.fill();
    ctx.restore();
}

function animate() {
    requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.1);

    updatePhysics(delta);
    updatePedestrians(delta);
    updateCamera(delta);
    updateMinimap();

    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

setTimeout(() => {
    document.getElementById('loading-screen').style.opacity = '0';
    setTimeout(() => document.getElementById('loading-screen').style.display = 'none', 1000);
    animate();
}, 2000);
