// ==================== FPS ARENA - GitHub Pages Static Version ====================
// Single Player Only (No Server Required)

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160/examples/jsm/loaders/DRACOLoader.js';

// ==================== Game State ====================
const GameState = {
  currentScreen: 'menu',
  gameMode: null,
  kills: 0,
  deaths: 0,
  isCrouching: false,
  isSprinting: false,
  isJumping: false,
  verticalVelocity: 0,
  onGround: true,
  score: 0
};

// Constants
const PLAYER_HEIGHT = 1.6;
const PLAYER_SPEED = 0.15;
const SPRINT_MULTIPLIER = 1.8;
const CROUCH_HEIGHT = 1.0;
const JUMP_FORCE = 0.3;
const GRAVITY = 0.015;
const MOUSE_SENSITIVITY = 0.002;

// ==================== Initialize ====================
console.log('🎮 FPS ARENA - Static Version');
console.log('ℹ️ GitHub Pages Mode: Single Player Only');

// ==================== UI Manager ====================
class UIManager {
  constructor() {
    this.initializeUI();
  }

  initializeUI() {
    this.setupMenuScreen();
    this.setupInfoScreen();
    this.setupGameUI();
  }

  setupMenuScreen() {
    const menuHTML = `
      <div id="menu-screen" class="screen active">
        <div class="top-bar">
          <button id="info-btn" class="top-btn">ℹ️ 情報</button>
        </div>
        
        <div class="menu-container">
          <h1 class="game-title">FPS ARENA</h1>
          <p class="game-subtitle">Static Edition - GitHub Pages</p>
          
          <div class="mode-selection">
            <h2>🎮 AIボット対戦</h2>
            <p style="color: rgba(255,255,255,0.6); margin-bottom: 20px;">
              ※ GitHub Pages版はシングルプレイヤーのみ対応
            </p>
            
            <div class="mode-category">
              <button class="mode-btn" data-mode="ai-easy">
                <span class="mode-icon">🟢</span>
                <div>
                  <div class="mode-title">Easy</div>
                  <div class="mode-desc">初心者向け - 5体の敵</div>
                </div>
              </button>
              <button class="mode-btn" data-mode="ai-medium">
                <span class="mode-icon">🟡</span>
                <div>
                  <div class="mode-title">Medium</div>
                  <div class="mode-desc">中級者向け - 8体の敵</div>
                </div>
              </button>
              <button class="mode-btn" data-mode="ai-hard">
                <span class="mode-icon">🔴</span>
                <div>
                  <div class="mode-title">Hard</div>
                  <div class="mode-desc">上級者向け - 12体の敵</div>
                </div>
              </button>
            </div>
            
            <div class="info-box" style="margin-top: 30px;">
              <h3>💡 マルチプレイヤー版について</h3>
              <p>マルチプレイヤー対応版は、サーバーが必要です。</p>
              <p>Render、Heroku、Glitchなどにデプロイしてください。</p>
              <a href="https://github.com/yourusername/fps-arena" target="_blank" class="github-link">
                📦 GitHub リポジトリ
              </a>
            </div>
          </div>
        </div>
      </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', menuHTML);
    
    document.getElementById('info-btn').addEventListener('click', () => this.showInfo());
    
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const mode = e.currentTarget.dataset.mode;
        this.selectGameMode(mode);
      });
    });
  }

  setupInfoScreen() {
    const infoHTML = `
      <div id="info-screen" class="screen">
        <div class="info-container">
          <h1>📖 ゲーム情報</h1>
          
          <div class="info-section">
            <h2>🎮 操作方法</h2>
            <div class="controls-grid">
              <div class="control-item"><strong>WASD</strong><span>移動</span></div>
              <div class="control-item"><strong>Shift</strong><span>スプリント</span></div>
              <div class="control-item"><strong>Ctrl</strong><span>しゃがみ</span></div>
              <div class="control-item"><strong>Space</strong><span>ジャンプ</span></div>
              <div class="control-item"><strong>マウス</strong><span>視点移動</span></div>
              <div class="control-item"><strong>左クリック</strong><span>射撃</span></div>
              <div class="control-item"><strong>右クリック</strong><span>エイム</span></div>
              <div class="control-item"><strong>R</strong><span>リロード</span></div>
              <div class="control-item"><strong>1/2/3</strong><span>武器切替</span></div>
              <div class="control-item"><strong>ESC</strong><span>メニュー</span></div>
            </div>
          </div>
          
          <div class="info-section">
            <h2>🔫 武器</h2>
            <div class="weapon-info">
              <div class="weapon-card">
                <h3>🔫 Rifle</h3>
                <p>弾薬: 30発</p>
                <p>ダメージ: 20</p>
                <p>特徴: バランス型</p>
              </div>
              <div class="weapon-card">
                <h3>💥 Shotgun</h3>
                <p>弾薬: 8発</p>
                <p>ダメージ: 12×6</p>
                <p>特徴: 近距離最強</p>
              </div>
              <div class="weapon-card">
                <h3>🎯 Sniper</h3>
                <p>弾薬: 5発</p>
                <p>ダメージ: 80</p>
                <p>特徴: 一撃必殺</p>
              </div>
            </div>
          </div>
          
          <button id="back-from-info" class="back-btn">⬅️ 戻る</button>
        </div>
      </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', infoHTML);
    
    document.getElementById('back-from-info').addEventListener('click', () => {
      this.showScreen('menu');
    });
  }

  setupGameUI() {
    const gameHTML = `
      <div id="game-screen" class="screen">
        <div id="damage-indicator"></div>
        
        <div id="hud">
          <div class="hud-item">
            <span class="hud-label">🔫</span>
            <span id="weapon-name">Rifle</span>
          </div>
          <div class="hud-item">
            <span class="hud-label">📦</span>
            <span id="ammo">30/30</span>
          </div>
          <div class="hud-item">
            <span class="hud-label">❤️</span>
            <div id="health-bar">
              <div id="health-fill"></div>
            </div>
            <span id="health-value">100</span>
          </div>
          <div class="hud-item" id="status-indicators">
            <span id="sprint-indicator" style="display:none;">🏃 SPRINT</span>
            <span id="crouch-indicator" style="display:none;">⬇️ CROUCH</span>
          </div>
        </div>
        
        <div id="crosshair">
          <div class="crosshair-dot"></div>
          <div class="crosshair-line crosshair-top"></div>
          <div class="crosshair-line crosshair-bottom"></div>
          <div class="crosshair-line crosshair-left"></div>
          <div class="crosshair-line crosshair-right"></div>
        </div>
        
        <div id="scoreboard">
          <div class="score-item">
            <span>💀 キル:</span>
            <span id="kills">0</span>
          </div>
          <div class="score-item">
            <span>☠️ デス:</span>
            <span id="deaths">0</span>
          </div>
          <div class="score-item">
            <span>📊 K/D:</span>
            <span id="kd-ratio">0.00</span>
          </div>
          <div class="score-item">
            <span>🎯 スコア:</span>
            <span id="score">0</span>
          </div>
        </div>
        
        <div id="minimap">
          <canvas id="minimap-canvas" width="150" height="150"></canvas>
        </div>
        
        <div id="kill-feed"></div>
      </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', gameHTML);
  }

  showScreen(screenName) {
    document.querySelectorAll('.screen').forEach(screen => {
      screen.classList.remove('active');
    });
    
    const targetScreen = document.getElementById(`${screenName}-screen`);
    if (targetScreen) {
      targetScreen.classList.add('active');
      GameState.currentScreen = screenName;
    }
  }

  showInfo() {
    this.showScreen('info');
  }

  selectGameMode(mode) {
    GameState.gameMode = mode;
    this.showScreen('game');
    initGame(mode);
  }
}

const uiManager = new UIManager();

// ==================== Game Variables ====================
let scene, camera, renderer;
let gun, gunModel;
let playerHealth = 100;
let shooting = false;
let aiming = false;
let keys = {};
let aiEnemies = [];
let clock = new THREE.Clock();

// ==================== Game Init ====================
function initGame(mode) {
  console.log('🎮 Starting game:', mode);
  
  // Scene
  scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x87ceeb, 50, 300);
  scene.background = new THREE.Color(0x87ceeb);
  
  // Camera
  camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, PLAYER_HEIGHT, 0);
  
  // Renderer
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  document.getElementById('game-screen').appendChild(renderer.domElement);
  
  // Lighting
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.6);
  scene.add(hemiLight);
  
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
  dirLight.position.set(50, 100, 50);
  dirLight.castShadow = true;
  scene.add(dirLight);
  
  // Map
  generateMap();
  
  // Gun
  gun = new Gun();
  createFallbackGun();
  
  // AI Enemies
  spawnAIEnemies(mode);
  
  // Controls
  setupControls();
  
  // Start
  animate();
}

function generateMap() {
  // Ground
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(300, 300),
    new THREE.MeshStandardMaterial({ color: 0x3a6b35, roughness: 0.8 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  
  // Buildings
  for (let i = 0; i < 30; i++) {
    const building = new THREE.Mesh(
      new THREE.BoxGeometry(
        Math.random() * 10 + 5,
        Math.random() * 20 + 10,
        Math.random() * 10 + 5
      ),
      new THREE.MeshStandardMaterial({ color: 0x8b8b8b })
    );
    building.position.set(
      Math.random() * 260 - 130,
      building.geometry.parameters.height / 2,
      Math.random() * 260 - 130
    );
    building.castShadow = true;
    building.receiveShadow = true;
    scene.add(building);
  }
  
  // Boundaries
  const boundaries = [
    { x: 0, z: -150, w: 300, h: 15, d: 2 },
    { x: 0, z: 150, w: 300, h: 15, d: 2 },
    { x: -150, z: 0, w: 2, h: 15, d: 300 },
    { x: 150, z: 0, w: 2, h: 15, d: 300 }
  ];
  
  boundaries.forEach(b => {
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(b.w, b.h, b.d),
      new THREE.MeshStandardMaterial({ color: 0x2c2c2c })
    );
    wall.position.set(b.x, 7.5, b.z);
    wall.castShadow = true;
    scene.add(wall);
  });
}

function createFallbackGun() {
  const gunGroup = new THREE.Group();
  
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.4, 8),
    new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.8 })
  );
  barrel.rotation.z = Math.PI / 2;
  barrel.position.set(0.2, 0, 0);
  gunGroup.add(barrel);
  
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.1, 0.3),
    new THREE.MeshStandardMaterial({ color: 0x1a1a1a })
  );
  gunGroup.add(body);
  
  gunGroup.position.set(0.3, -0.2, -0.5);
  camera.add(gunGroup);
  scene.add(camera);
  gunModel = gunGroup;
}

// ==================== AI Enemies ====================
function spawnAIEnemies(mode) {
  const config = {
    'ai-easy': { count: 5, speed: 0.01, accuracy: 0.3 },
    'ai-medium': { count: 8, speed: 0.02, accuracy: 0.5 },
    'ai-hard': { count: 12, speed: 0.03, accuracy: 0.7 }
  };
  
  const settings = config[mode];
  
  for (let i = 0; i < settings.count; i++) {
    const enemy = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.4, 1.2, 4, 8),
      new THREE.MeshStandardMaterial({ color: 0xff0000 })
    );
    
    enemy.position.set(
      Math.random() * 200 - 100,
      0.9,
      Math.random() * 200 - 100
    );
    
    enemy.castShadow = true;
    scene.add(enemy);
    
    aiEnemies.push({
      mesh: enemy,
      hp: 100,
      maxHp: 100,
      speed: settings.speed,
      accuracy: settings.accuracy,
      lastShot: 0
    });
  }
}

function updateAIEnemies() {
  aiEnemies.forEach((enemy, index) => {
    if (enemy.hp <= 0) {
      enemy.mesh.visible = false;
      return;
    }
    
    // Move towards player
    const direction = new THREE.Vector3()
      .subVectors(camera.position, enemy.mesh.position)
      .normalize();
    
    enemy.mesh.position.add(direction.multiplyScalar(enemy.speed));
    enemy.mesh.lookAt(camera.position);
    
    // Shoot at player
    const distance = enemy.mesh.position.distanceTo(camera.position);
    if (distance < 30 && Date.now() - enemy.lastShot > 1000) {
      enemy.lastShot = Date.now();
      
      if (Math.random() < enemy.accuracy * 0.1) {
        takeDamage(10);
      }
    }
  });
}

// ==================== Gun Class ====================
class Gun {
  constructor() {
    this.weapons = {
      rifle: { rate: 90, mag: 30, dmg: 20, spread: 0.02, name: 'Rifle' },
      shotgun: { rate: 600, mag: 8, dmg: 12, spread: 0.15, bullets: 6, name: 'Shotgun' },
      sniper: { rate: 1200, mag: 5, dmg: 80, spread: 0, name: 'Sniper' }
    };
    
    this.currentWeapon = 'rifle';
    this.ammo = 30;
    this.lastShot = 0;
    this.reloading = false;
    
    this.updateUI();
  }
  
  shoot() {
    const weapon = this.weapons[this.currentWeapon];
    
    if (Date.now() - this.lastShot < weapon.rate || this.reloading) return;
    if (this.ammo <= 0) return this.reload();
    
    this.lastShot = Date.now();
    this.ammo--;
    this.updateUI();
    
    const bulletCount = weapon.bullets || 1;
    for (let i = 0; i < bulletCount; i++) {
      this.spawnBullet(weapon);
    }
    
    // Gun animation
    if (gunModel) {
      gunModel.position.z += 0.1;
      setTimeout(() => { if (gunModel) gunModel.position.z -= 0.1; }, 100);
    }
  }
  
  spawnBullet(weapon) {
    const bullet = new THREE.Mesh(
      new THREE.SphereGeometry(0.05),
      new THREE.MeshBasicMaterial({ color: 0xffff00 })
    );
    
    const direction = new THREE.Vector3();
    camera.getWorldDirection(direction);
    
    const spread = aiming ? weapon.spread * 0.3 : weapon.spread;
    direction.x += (Math.random() - 0.5) * spread;
    direction.y += (Math.random() - 0.5) * spread;
    direction.z += (Math.random() - 0.5) * spread;
    direction.normalize();
    
    bullet.position.copy(camera.position).add(direction.multiplyScalar(0.5));
    scene.add(bullet);
    
    const velocity = direction.multiplyScalar(4);
    let distance = 0;
    
    const updateBullet = () => {
      bullet.position.add(velocity);
      distance += velocity.length();
      
      let hit = false;
      
      aiEnemies.forEach((enemy, index) => {
        if (enemy.hp > 0 && bullet.position.distanceTo(enemy.mesh.position) < 1.5) {
          enemy.hp -= weapon.dmg;
          
          if (enemy.hp <= 0) {
            enemy.mesh.visible = false;
            GameState.kills++;
            GameState.score += 100;
            document.getElementById('kills').textContent = GameState.kills;
            document.getElementById('score').textContent = GameState.score;
            updateKDRatio();
            addKillFeed('You', `AI Enemy ${index + 1}`);
            
            // Respawn after 5 seconds
            setTimeout(() => {
              enemy.hp = 100;
              enemy.mesh.visible = true;
              enemy.mesh.position.set(
                Math.random() * 200 - 100,
                0.9,
                Math.random() * 200 - 100
              );
            }, 5000);
          }
          
          hit = true;
        }
      });
      
      if (hit || distance > 500 || bullet.position.y < 0) {
        scene.remove(bullet);
        return;
      }
      
      requestAnimationFrame(updateBullet);
    };
    
    updateBullet();
  }
  
  reload() {
    if (this.reloading) return;
    
    this.reloading = true;
    document.getElementById('ammo').textContent = 'リロード中...';
    
    setTimeout(() => {
      this.ammo = this.weapons[this.currentWeapon].mag;
      this.reloading = false;
      this.updateUI();
    }, 1500);
  }
  
  switchWeapon(weaponName) {
    if (this.weapons[weaponName] && !this.reloading) {
      this.currentWeapon = weaponName;
      this.ammo = this.weapons[weaponName].mag;
      this.updateUI();
    }
  }
  
  updateUI() {
    const weapon = this.weapons[this.currentWeapon];
    document.getElementById('weapon-name').textContent = weapon.name;
    document.getElementById('ammo').textContent = `${this.ammo}/${weapon.mag}`;
  }
}

function takeDamage(damage) {
  playerHealth -= damage;
  playerHealth = Math.max(0, playerHealth);
  
  document.getElementById('health-value').textContent = playerHealth;
  document.getElementById('health-fill').style.width = playerHealth + '%';
  
  const indicator = document.getElementById('damage-indicator');
  indicator.classList.add('show');
  setTimeout(() => indicator.classList.remove('show'), 200);
  
  if (playerHealth <= 0) {
    respawnPlayer();
  }
}

function respawnPlayer() {
  playerHealth = 100;
  GameState.deaths++;
  GameState.verticalVelocity = 0;
  
  document.getElementById('health-value').textContent = playerHealth;
  document.getElementById('health-fill').style.width = '100%';
  document.getElementById('deaths').textContent = GameState.deaths;
  
  updateKDRatio();
  
  camera.position.set(0, PLAYER_HEIGHT, 0);
}

function updateKDRatio() {
  const ratio = GameState.deaths > 0 ? (GameState.kills / GameState.deaths).toFixed(2) : GameState.kills.toFixed(2);
  document.getElementById('kd-ratio').textContent = ratio;
}

function addKillFeed(killer, victim) {
  const feed = document.getElementById('kill-feed');
  const message = document.createElement('div');
  message.className = 'kill-message';
  message.innerHTML = `<span class="killer">${killer}</span> 💀 <span class="victim">${victim}</span>`;
  feed.appendChild(message);
  
  setTimeout(() => message.remove(), 4000);
}

// ==================== Controls ====================
function setupControls() {
  renderer.domElement.addEventListener('click', () => {
    renderer.domElement.requestPointerLock();
  });
  
  let yaw = 0, pitch = 0;
  
  document.addEventListener('mousemove', (e) => {
    if (document.pointerLockElement === renderer.domElement) {
      yaw -= e.movementX * MOUSE_SENSITIVITY;
      pitch -= e.movementY * MOUSE_SENSITIVITY;
      pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, pitch));
      camera.rotation.set(pitch, yaw, 0, 'YXZ');
    }
  });
  
  document.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
    
    if (e.key === 'r' || e.key === 'R') gun.reload();
    if (e.key === '1') gun.switchWeapon('rifle');
    if (e.key === '2') gun.switchWeapon('shotgun');
    if (e.key === '3') gun.switchWeapon('sniper');
    
    if (e.key === 'Shift') {
      GameState.isSprinting = true;
      document.getElementById('sprint-indicator').style.display = 'block';
    }
    
    if (e.key === 'Control') {
      GameState.isCrouching = true;
      camera.position.y = CROUCH_HEIGHT;
      document.getElementById('crouch-indicator').style.display = 'block';
    }
    
    if (e.key === ' ' && GameState.onGround) {
      GameState.verticalVelocity = JUMP_FORCE;
      GameState.isJumping = true;
      GameState.onGround = false;
    }
    
    if (e.key === 'Escape') {
      if (confirm('メニューに戻りますか？')) {
        exitGame();
      }
    }
  });
  
  document.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
    
    if (e.key === 'Shift') {
      GameState.isSprinting = false;
      document.getElementById('sprint-indicator').style.display = 'none';
    }
    
    if (e.key === 'Control') {
      GameState.isCrouching = false;
      camera.position.y = PLAYER_HEIGHT;
      document.getElementById('crouch-indicator').style.display = 'none';
    }
  });
  
  document.addEventListener('mousedown', (e) => {
    if (e.button === 0) shooting = true;
    if (e.button === 2) aiming = true;
  });
  
  document.addEventListener('mouseup', (e) => {
    if (e.button === 0) shooting = false;
    if (e.button === 2) aiming = false;
  });
  
  document.addEventListener('contextmenu', (e) => e.preventDefault());
}

function exitGame() {
  uiManager.showScreen('menu');
  
  if (renderer && renderer.domElement.parentNode) {
    renderer.domElement.parentNode.removeChild(renderer.domElement);
  }
  
  GameState.kills = 0;
  GameState.deaths = 0;
  GameState.score = 0;
  aiEnemies = [];
}

function movePlayer() {
  const speed = GameState.isSprinting ? PLAYER_SPEED * SPRINT_MULTIPLIER : PLAYER_SPEED;
  const direction = new THREE.Vector3();
  camera.getWorldDirection(direction);
  direction.y = 0;
  direction.normalize();
  
  const right = new THREE.Vector3().crossVectors(direction, new THREE.Vector3(0, 1, 0));
  
  if (keys['w']) camera.position.add(direction.clone().multiplyScalar(speed));
  if (keys['s']) camera.position.add(direction.clone().multiplyScalar(-speed));
  if (keys['a']) camera.position.add(right.clone().multiplyScalar(speed));
  if (keys['d']) camera.position.add(right.clone().multiplyScalar(-speed));
  
  // Gravity
  if (!GameState.onGround) {
    GameState.verticalVelocity -= GRAVITY;
    camera.position.y += GameState.verticalVelocity;
    
    const targetHeight = GameState.isCrouching ? CROUCH_HEIGHT : PLAYER_HEIGHT;
    if (camera.position.y <= targetHeight) {
      camera.position.y = targetHeight;
      GameState.verticalVelocity = 0;
      GameState.onGround = true;
    }
  }
  
  // Boundaries
  camera.position.x = Math.max(-145, Math.min(145, camera.position.x));
  camera.position.z = Math.max(-145, Math.min(145, camera.position.z));
  
  // Update minimap
  updateMinimap();
}

function updateMinimap() {
  const canvas = document.getElementById('minimap-canvas');
  if (!canvas) return;
  
  const ctx = canvas.getContext('2d');
  const size = 150;
  const scale = 0.5;
  
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(0, 0, size, size);
  
  const centerX = size / 2;
  const centerY = size / 2;
  
  // Player
  ctx.fillStyle = '#00ff00';
  ctx.beginPath();
  ctx.arc(centerX, centerY, 3, 0, Math.PI * 2);
  ctx.fill();
  
  // Direction
  ctx.strokeStyle = '#00ff00';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(centerX, centerY);
  const angle = camera.rotation.y;
  ctx.lineTo(centerX + Math.sin(angle) * 10, centerY + Math.cos(angle) * 10);
  ctx.stroke();
  
  // AI Enemies
  aiEnemies.forEach((enemy) => {
    if (!enemy.mesh.visible) return;
    
    const dx = (enemy.mesh.position.x - camera.position.x) * scale;
    const dz = (enemy.mesh.position.z - camera.position.z) * scale;
    
    const x = centerX + dx;
    const y = centerY + dz;
    
    if (x >= 0 && x <= size && y >= 0 && y <= size) {
      ctx.fillStyle = '#ff0000';
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

// ==================== Animation Loop ====================
function animate() {
  requestAnimationFrame(animate);
  
  if (GameState.currentScreen !== 'game' || !renderer) return;
  
  const delta = clock.getDelta();
  
  if (shooting) gun.shoot();
  
  movePlayer();
  updateAIEnemies();
  
  renderer.render(scene, camera);
}

// ==================== Window Resize ====================
window.addEventListener('resize', () => {
  if (camera && renderer) {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
});
