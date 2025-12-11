import { gameState, entities, ctx } from './state.js';
import { dist, rand } from './utils.js';
import { player, addXP } from './player.js';
import { uiElements, updateUI, createAmmoPopup, createHealthPopup, createCoinPopup, showAmmoAdded, updateHotbarUI, showWeaponSwitchIndicator } from './ui.js';
import { soundManager } from './sound-manager.js';
import { createGun } from './weapons.js';

/**
 * Drops randomized loot at the specified coordinates.
 * Includes weapons, health packs, and coins with varying drop rates.
 * @param {number} x - X coordinate for loot.
 * @param {number} y - Y coordinate for loot.
 */
export function dropLoot(x, y) {
    // Chance to drop weapon
    if (Math.random() < 0.3) {
        const randWeapon = Math.random();
        let weaponType;
        
        if (randWeapon < 0.4) weaponType = createGun("Pistol", 15, 400, 12, 48);
        else if (randWeapon < 0.7) weaponType = createGun("SMG", 8, 70, 50, 200, 1, 0, true); 
        else if (randWeapon < 0.9) weaponType = createGun("Shotgun", 10, 800, 6, 24, 5, 0.3); 
        else weaponType = createGun("Sniper", 80, 1500, 5, 15);
        
        entities.groundLoot.push({ x, y, weapon: weaponType });
    }
    
    // Chance to drop health
    if (Math.random() < 0.2) {
        entities.healthItems.push({ x: x + rand(-20, 20), y: y + rand(-20, 20), value: 25 });
    }
    
    // Always drop coins? or chance
    if (Math.random() < 0.5) {
        entities.coinsList.push({ x: x + rand(-10, 10), y: y + rand(-10, 10), value: rand(1, 5) | 0 });
    }
}

/**
 * Checks for collision between player and loot items to pick them up.
 * Handles adding weapons, ammo, health, or coins to player inventory/state.
 */
export function pickupNearbyLoot() {
    // Weapons
    for (let i = entities.groundLoot.length - 1; i >= 0; i--) {
        const item = entities.groundLoot[i];
        if (dist(player, item) < 40) {
            const hasIt = gameState.inventory.some(weapon => weapon && weapon.name === item.weapon.name);
            
            if (hasIt) {
                const existingSlot = gameState.inventory.findIndex(weapon => weapon && weapon.name === item.weapon.name);
                const existingWeapon = gameState.inventory[existingSlot];
                
                if (existingWeapon.type === "gun") {
                    const ammoToAdd = item.weapon.reserve;
                    existingWeapon.reserve += ammoToAdd;
                    
                    showAmmoAdded(existingSlot, ammoToAdd);
                    createAmmoPopup(player.x, player.y - 30, existingWeapon.name, ammoToAdd);
                    soundManager.playSound('pickup_ammo');
                    
                    entities.groundLoot.splice(i, 1);
                }
            } else {
                const emptySlot = gameState.inventory.findIndex(s => s === null);
                if (emptySlot !== -1) {
                    gameState.inventory[emptySlot] = {
                        ...item.weapon,
                        ammo: item.weapon.magSize,
                        reserve: item.weapon.reserve,
                        level: 1
                    };
                    
                    // Apply upgrades
                    applyUpgradesToWeapon(gameState.inventory[emptySlot]);
                    
                    soundManager.playSound('pickup_weapon');
                    createAmmoPopup(player.x, player.y - 30, item.weapon.name, "Equipped");
                    entities.groundLoot.splice(i, 1);
                    updateHotbarUI();
                }
            }
        }
    }
    
    // Health
    for (let i = entities.healthItems.length - 1; i >= 0; i--) {
        const item = entities.healthItems[i];
        if (dist(player, item) < 30) {
            if (player.health < player.maxHealth) {
                player.health = Math.min(player.health + item.value, player.maxHealth);
                createHealthPopup(player.x, player.y, item.value);
                soundManager.playSound('pickup_health');
                entities.healthItems.splice(i, 1);
                updateUI();
            }
        }
    }
    
    // Coins
    for (let i = entities.coinsList.length - 1; i >= 0; i--) {
        const coin = entities.coinsList[i];
        if (dist(player, coin) < 30) {
            gameState.coins += coin.value;
            createCoinPopup(player.x, player.y, coin.value);
            soundManager.playSound('pickup_coin');
            entities.coinsList.splice(i, 1);
            updateUI();
        }
    }
}

/**
 * Applies current upgrade modifiers (damage, fire rate, mag size) to a weapon.
 * @param {Object} weapon - The weapon object to upgrade.
 */
function applyUpgradesToWeapon(weapon) {
    if (weapon.type === 'gun') {
        const originalMagSize = weapon.name === 'SMG' ? 50 : (weapon.name === 'Pistol' ? 12 : (weapon.name === 'Shotgun' ? 6 : 5));
        weapon.magSize = Math.floor(weapon.magSize * Math.pow(gameState.upgrades.magazine.multiplier, gameState.upgrades.magazine.level - 1));
        
        // Cap magazine size (SMG max 400, others proportionally)
        const maxMagSize = weapon.name === 'SMG' ? 400 : (originalMagSize * 8);
        weapon.magSize = Math.min(weapon.magSize, maxMagSize);
        
        // Upgrade reserve ammo proportionally
        const originalReserve = weapon.name === 'SMG' ? 200 : (weapon.name === 'Pistol' ? 48 : (weapon.name === 'Shotgun' ? 24 : 15));
        weapon.reserve = Math.floor(weapon.reserve * Math.pow(gameState.upgrades.magazine.multiplier, gameState.upgrades.magazine.level - 1));
        
        // Cap reserve to proportional max
        const maxReserve = originalReserve * 8;
        weapon.reserve = Math.min(weapon.reserve, maxReserve);
        
        weapon.speed = weapon.speed * Math.pow(gameState.upgrades.fireRate.multiplier, gameState.upgrades.fireRate.level - 1);
    }
    weapon.dmg = Math.floor(weapon.dmg * Math.pow(gameState.upgrades.damage.multiplier, gameState.upgrades.damage.level - 1));
    weapon.level = Math.max(gameState.upgrades.damage.level, gameState.upgrades.fireRate.level, gameState.upgrades.magazine.level);
}

/**
 * Renders all ground loot items (weapons, health, coins) to the canvas.
 */
export function drawItems() {
    entities.groundLoot.forEach(item => {
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.arc(item.x, item.y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "white";
        ctx.font = "10px Arial";
        ctx.fillText("?", item.x - 3, item.y + 3);
    });
    
    entities.healthItems.forEach(item => {
        ctx.fillStyle = "#2dd4bf";
        ctx.beginPath();
        ctx.arc(item.x, item.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "white";
        ctx.font = "10px Arial";
        ctx.fillText("+", item.x - 3, item.y + 3);
    });
    
    entities.coinsList.forEach(item => {
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath();
        ctx.arc(item.x, item.y, 5, 0, Math.PI * 2);
        ctx.fill();
    });
}
