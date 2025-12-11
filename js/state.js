import { UPGRADES_CONFIG } from './constants.js';

export const canvas = document.getElementById("gameCanvas");
export const ctx = canvas.getContext("2d");

export const gameState = {
    running: false,
    paused: false,
    width: canvas.width,
    height: canvas.height,
    lastTime: 0,
    spawnTimer: 0,
    spawnInterval: 1000,
    score: 0,
    coins: 0,
    wave: 1,
    enemiesInWave: 5,
    enemiesSpawnedInCurrentWave: 0,
    enemiesDefeated: 0,
    waveFadeTimeout: null,
    shopOpen: false,
    xp: 0,
    level: 1,
    xpToNextLevel: 100,
    inventory: new Array(8).fill(null),
    selectedSlot: 0,
    upgrades: {
        damage: { ...UPGRADES_CONFIG.damage },
        fireRate: { ...UPGRADES_CONFIG.fireRate },
        magazine: { ...UPGRADES_CONFIG.magazine }
    }
};

export const entities = {
    bullets: [],
    enemyBullets: [],
    enemies: [],
    groundLoot: [],
    healthItems: [],
    coinsList: [],
    effects: [],
    shockWaves: [],
    muzzleFlashes: [],
    obstacles: [] // Map obstacles
};

export const callbacks = {
    checkWaveComplete: () => {},
    gameOver: () => {},
    startNextWave: () => {},
    purchaseUpgrade: () => {},
    togglePause: () => {},
    startGame: () => {},
    restartGame: () => {}
};
