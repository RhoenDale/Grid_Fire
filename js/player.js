import { gameState, canvas, entities } from './state.js';
import { soundManager } from './sound-manager.js';
import { createUltimatePopup, createScorePopup, createCoinPopup } from './ui.js';
import { dropLoot } from './items.js'; // Will create this
import { checkWaveComplete } from './main.js'; // Will create this

export const player = {
    x: canvas.width / 2, 
    y: canvas.height / 2,
    r: 18, 
    speed: 220, 
    acceleration: 2000, 
    friction: 8, 
    vx: 0, 
    vy: 0, 
    health: 100, 
    maxHealth: 100, 
    ultimateReady: true, 
    ultimateCooldown: 0, 
    ultimateMaxCooldown: 30000, 
    swinging: false, 
    swingProgress: 0, 
    swingDuration: 0.2, 
    swingAngle: 0, 
    dashCooldown: 0, 
    dashMaxCooldown: 3000, 
    dashing: false, 
    dashTime: 0, 
    dashDuration: 0.15, 
    dashSpeed: 800 
};

/**
 * Activates the player's ultimate ability (Shock Wave).
 * Checks cooldowns and game state before triggering.
 */
export function activateShockWave() {
    if (!player.ultimateReady || gameState.shopOpen || !gameState.running) return;
    
    player.ultimateReady = false;
    player.ultimateCooldown = player.ultimateMaxCooldown;
    
    soundManager.playSound('shockwave');
    
    entities.shockWaves.push({
        x: player.x,
        y: player.y,
        radius: 0,
        maxRadius: 300,
        speed: 10,
        damage: 50,
        active: true
    });
    
    createUltimatePopup(player.x, player.y);
}

/**
 * Adds experience points (XP) to the global state.
 * Handles leveling up logic, playing sounds, and showing notifications.
 * @param {number} amount - The amount of XP to add.
 */
export function addXP(amount) {
    gameState.xp += amount;
    if (gameState.xp >= gameState.xpToNextLevel) {
        gameState.level++;
        gameState.xp -= gameState.xpToNextLevel;
        gameState.xpToNextLevel = Math.floor(gameState.xpToNextLevel * 1.2);
        
        soundManager.playSound('level_up');
        
        const notification = document.getElementById("levelUpNotification");
        if(notification) {
            notification.querySelector('.level-up-desc').textContent = `REACHED LEVEL ${gameState.level}`;
            notification.classList.remove('hidden');
            setTimeout(() => {
                notification.classList.add('hidden');
            }, 3000);
        }
        
        createScorePopup(player.x, player.y - 50, "LEVEL UP!");
    }
}
