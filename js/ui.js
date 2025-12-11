import { gameState, entities } from './state.js';
import { soundManager } from './sound-manager.js';
import { callbacks } from './state.js';
import { player } from './player.js'; // Will create this

// DOM Elements
export const uiElements = {
    startScreen: document.getElementById("startScreen"),
    startBtn: document.getElementById("startBtn"),
    gameOverEl: document.getElementById("gameOver"),
    finalScoreEl: document.getElementById("finalScore"),
    finalCoinsEl: document.getElementById("finalCoins"),
    restartBtn: document.getElementById("restartBtn"),
    restartBtn2: document.getElementById("restartBtn2"),
    pauseBtn: document.getElementById("pauseBtn"),
    pauseMenu: document.getElementById("pauseMenu"),
    resumeBtn: document.getElementById("resumeBtn"),
    restartBtnPause: document.getElementById("restartBtnPause"),
    scoreValueEl: document.querySelector("#score .hud-value"),
    coinsValueEl: document.querySelector("#coins .hud-value"),
    healthTextEl: document.getElementById("healthText"),
    ultimateTextEl: document.getElementById("ultimateText"),
    ammoValueEl: document.getElementById("ammoValue"),
    hotbarEl: document.getElementById("hotbar"),
    healthBar: document.getElementById("healthBar"),
    ultimateBar: document.getElementById("ultimateBar"),
    levelUpNotification: document.getElementById("levelUpNotification"),
    waveNumEl: document.getElementById("waveNum"),
    enemyCountEl: document.getElementById("enemyCount"),
    waveIndicator: document.getElementById("waveIndicator"),
    upgradeShop: document.getElementById("upgradeShop"),
    closeShopBtn: document.getElementById("closeShop"),
    upgradeButtons: document.querySelectorAll('.upgrade-btn'),
    weaponSwitchIndicator: document.getElementById("weaponSwitchIndicator"),
    ultimateReadyIndicator: document.getElementById("ultimateReadyIndicator"),
    uiContainer: document.getElementById("ui")
};

// UI State Cache
const uiState = {
    score: -1,
    coins: -1,
    health: -1,
    maxHealth: -1,
    ultimateReady: null,
    ultimateCooldown: -1,
    ammo: "",
    wave: -1,
    enemyCount: -1,
    xp: -1,
    level: -1
};

/**
 * Initializes UI event listeners.
 * Sets up shop buttons and hotbar interaction.
 */
export function initializeUI() {
    // Hotbar init
    initializeHotbar();
    
    // Upgrade Shop Events
    uiElements.closeShopBtn.addEventListener("click", () => {
        soundManager.playSound('button_click');
        callbacks.closeUpgradeShop ? callbacks.closeUpgradeShop() : closeUpgradeShop();
    });
    
    uiElements.upgradeButtons.forEach(button => {
        button.addEventListener("click", () => {
            soundManager.playSound('button_click');
            callbacks.purchaseUpgrade(button.dataset.upgrade);
        });
    });
}

/**
 * Creates the hotbar slots in the DOM.
 * Assigns event listeners for clicking slots.
 */
export function initializeHotbar() {
    uiElements.hotbarEl.innerHTML = "";
    for (let i = 0; i < 8; i++) {
        const slot = document.createElement("div");
        slot.className = "slot";
        slot.dataset.index = i;
        slot.addEventListener('mousedown', handleSlotClick);
        slot.addEventListener('click', handleSlotClick);
        uiElements.hotbarEl.appendChild(slot);
    }
    updateHotbarUI();
}

function handleSlotClick(e) {
    e.preventDefault();
    e.stopPropagation();
    
    const index = parseInt(e.currentTarget.dataset.index);
    if (gameState.inventory[index]) {
        gameState.selectedSlot = index;
        updateHotbarUI();
        showWeaponSwitchIndicator();
        updateUI();
    }
}

/**
 * Updates the visual state of the hotbar.
 * Reflects selected slot, weapon names, ammo counts, and levels.
 */
export function updateHotbarUI() {
    const slots = document.querySelectorAll('.slot');
    
    for (let i = 0; i < 8; i++) {
        const slot = slots[i];
        
        slot.className = "slot";
        if (i === gameState.selectedSlot) slot.classList.add("selected");
        if (!gameState.inventory[i]) slot.classList.add("empty");
        
        if (gameState.inventory[i]) {
            slot.innerHTML = "";
            
            const nameSpan = document.createElement("span");
            nameSpan.className = "slot-name";
            nameSpan.textContent = gameState.inventory[i].name;
            
            const ammoSpan = document.createElement("span");
            ammoSpan.className = "slot-ammo";
            if (gameState.inventory[i].type === "melee") {
                ammoSpan.textContent = "MELEE";
            } else {
                ammoSpan.textContent = `${gameState.inventory[i].ammo}/${gameState.inventory[i].reserve}`;
            }
            
            const levelSpan = document.createElement("span");
            levelSpan.className = "slot-level";
            levelSpan.textContent = `Lv${gameState.inventory[i].level}`;
            
            slot.appendChild(nameSpan);
            slot.appendChild(ammoSpan);
            slot.appendChild(levelSpan);
        } else {
            slot.textContent = "-";
        }
    }
}

/**
 * Updates all HUD elements (score, blocks, health, ammo, wave).
 * Uses a caching mechanism (uiState) to minimize unnecessary DOM manipulations.
 */
export function updateUI() {
    if (uiState.score !== gameState.score) {
        uiElements.scoreValueEl.textContent = gameState.score;
        uiState.score = gameState.score;
    }
    
    if (uiState.coins !== gameState.coins) {
        uiElements.coinsValueEl.textContent = gameState.coins;
        uiState.coins = gameState.coins;
    }
    
    if (uiState.health !== player.health || uiState.maxHealth !== player.maxHealth) {
        const healthPct = Math.max(0, (player.health / player.maxHealth) * 100);
        uiElements.healthBar.style.width = `${healthPct}%`;
        
        if (healthPct < 50) {
            uiElements.healthBar.classList.add('health-critical');
        } else {
            uiElements.healthBar.classList.remove('health-critical');
        }
        uiElements.healthTextEl.textContent = `${Math.ceil(player.health)}/${player.maxHealth}`;
        
        uiState.health = player.health;
        uiState.maxHealth = player.maxHealth;
    }
    
    // Ultimate
    if (uiState.ultimateReady !== player.ultimateReady || (!player.ultimateReady && Math.abs(uiState.ultimateCooldown - player.ultimateCooldown) > 100)) {
        if (player.ultimateReady) {
            uiElements.ultimateBar.style.width = "100%";
            uiElements.ultimateTextEl.textContent = "READY";
            uiElements.ultimateTextEl.style.color = "var(--secondary-color)";
        } else {
            const cooldownPct = 100 - (player.ultimateCooldown / player.ultimateMaxCooldown * 100);
            uiElements.ultimateBar.style.width = `${cooldownPct}%`;
            uiElements.ultimateTextEl.textContent = `${Math.ceil(player.ultimateCooldown / 1000)}s`;
            uiElements.ultimateTextEl.style.color = "#888"; 
        }
        uiState.ultimateReady = player.ultimateReady;
        uiState.ultimateCooldown = player.ultimateCooldown;
    }
    
    // Ammo
    const weapon = gameState.inventory[gameState.selectedSlot];
    let ammoText = "-";
    if (weapon) {
        if (weapon.type === "melee") {
            ammoText = "∞";
        } else {
            ammoText = `${weapon.ammo} / ${weapon.reserve}`;
            if (weapon.reloading) {
                ammoText = "RELOADING...";
            }
        }
    }
    
    if (uiState.ammo !== ammoText) {
        uiElements.ammoValueEl.textContent = ammoText;
        uiState.ammo = ammoText;
    }
    
    // Stats
    if (uiState.wave !== gameState.wave) {
        uiElements.waveNumEl.textContent = gameState.wave;
        uiState.wave = gameState.wave;
    }
    
    if (uiState.enemyCount !== entities.enemies.length) {
        uiElements.enemyCountEl.textContent = entities.enemies.length;
        uiState.enemyCount = entities.enemies.length;
    }
}

/**
 * Opens the upgrade shop UI and pauses the game logic implicitly via shopOpen state.
 */
export function openUpgradeShop() {
    if (gameState.shopOpen) return;
    gameState.shopOpen = true;
    uiElements.upgradeShop.classList.remove("hidden");
    updateUpgradeButtons();
    soundManager.playSound('shop_open');
}

/**
 * Closes the upgrade shop and triggers the start of the next wave.
 */
export function closeUpgradeShop() {
    gameState.shopOpen = false;
    uiElements.upgradeShop.classList.add("hidden");
    callbacks.startNextWave();
}

/**
 * Updates the state of upgrade buttons in the shop.
 * Disables buttons if the player lacks funds.
 */
export function updateUpgradeButtons() {
    uiElements.upgradeButtons.forEach(button => {
        const upgradeType = button.dataset.upgrade;
        const upgrade = gameState.upgrades[upgradeType];
        const cost = Math.floor(upgrade.cost * Math.pow(1.5, upgrade.level - 1));
        
        const cardBody = button.closest('.card-body');
        if (cardBody) {
            cardBody.querySelector('.upgrade-cost').textContent = cost;
            cardBody.querySelector('.upgrade-level').textContent = `Level: ${upgrade.level}`;
        }
        
        if (gameState.coins < cost) {
            button.disabled = true;
        } else {
            button.disabled = false;
        }
    });
}

// Popups and Indicators
/**
 * Creates a floating popup for score gains.
 * @param {number} x - Screen X position.
 * @param {number} y - Screen Y position.
 * @param {number|string} value - The score value to display.
 */
export function createScorePopup(x, y, value) {
    const popup = document.createElement("div");
    popup.className = "score-popup";
    popup.textContent = `+${value}`;
    popup.style.left = `${x}px`;
    popup.style.top = `${y}px`;
    uiElements.uiContainer.appendChild(popup);
    setTimeout(() => popup.remove(), 1000);
}

export function createCoinPopup(x, y, value) {
    const popup = document.createElement("div");
    popup.className = "coin-popup";
    popup.textContent = `+${value}🪙`;
    popup.style.left = `${x}px`;
    popup.style.top = `${y}px`;
    uiElements.uiContainer.appendChild(popup);
    setTimeout(() => popup.remove(), 1000);
}

export function createAmmoPopup(x, y, weaponName, amount) {
    const popup = document.createElement("div");
    popup.className = "ammo-popup";
    popup.textContent = `+${amount} ${weaponName} Ammo`;
    popup.style.left = `${x}px`;
    popup.style.top = `${y}px`;
    uiElements.uiContainer.appendChild(popup);
    setTimeout(() => popup.remove(), 1500);
}

export function createHealthPopup(x, y, amount) {
    const popup = document.createElement("div");
    popup.className = "health-popup";
    popup.textContent = `+${amount} Health`;
    popup.style.left = `${x}px`;
    popup.style.top = `${y}px`;
    uiElements.uiContainer.appendChild(popup);
    setTimeout(() => popup.remove(), 1500);
}

export function createUltimatePopup(x, y) {
    const popup = document.createElement("div");
    popup.className = "ultimate-popup";
    popup.textContent = `SHOCK WAVE!`;
    popup.style.left = `${x}px`;
    popup.style.top = `${y}px`;
    uiElements.uiContainer.appendChild(popup);
    setTimeout(() => popup.remove(), 1500);
}

export function createHitEffect(x, y) {
    const effect = document.createElement("div");
    effect.className = "enemy-hit";
    effect.style.left = `${x - 10}px`;
    effect.style.top = `${y - 10}px`;
    uiElements.uiContainer.appendChild(effect);
    setTimeout(() => effect.remove(), 300);
}

export function showWeaponSwitchIndicator() {
    const weapon = gameState.inventory[gameState.selectedSlot];
    if (weapon) {
        uiElements.weaponSwitchIndicator.textContent = `EQUIPPED: ${weapon.name.toUpperCase()}`;
        uiElements.weaponSwitchIndicator.classList.add('show');
        setTimeout(() => {
            uiElements.weaponSwitchIndicator.classList.remove('show');
        }, 1500);
    }
}

export function showAmmoAdded(slotIndex, amount) {
    const slots = document.querySelectorAll('.slot');
    if (slots[slotIndex]) {
        slots[slotIndex].classList.add('ammo-added');
        setTimeout(() => {
            slots[slotIndex].classList.remove('ammo-added');
        }, 500);
    }
}
