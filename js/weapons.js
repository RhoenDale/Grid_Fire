import { gameState, entities } from './state.js';
import { mouse } from './input.js';
import { soundManager } from './sound-manager.js';
import { createHitEffect, createScorePopup, createCoinPopup, updateUI } from './ui.js';
import { dist, rand } from './utils.js';
import { player, addXP } from './player.js'; // Will create this
import { dropLoot } from './items.js'; // Will create this
import { callbacks } from './state.js';

// Default melee weapon
export const meleeWeapon = {
    name: "Knife",
    type: "melee",
    dmg: 25,
    range: 80,
    cooldown: 350,
    lastAttack: 0,
    ammo: Infinity,
    reserve: Infinity,
    level: 1
};

/**
 * Factory function to create a new gun object.
 * @param {string} name - The display name of the gun.
 * @param {number} dmg - Damage per bullet.
 * @param {number} speed - Fire delay in milliseconds.
 * @param {number} magSize - Rounds per magazine.
 * @param {number} reserveAmmo - Total reserve ammo.
 * @param {number} projectileCount - Number of bullets per shot (e.g. shotgun).
 * @param {number} spread - Spread angle for projectiles.
 * @param {boolean} automatic - Whether the gun fires automatically when holding mouse.
 * @returns {Object} The constructed gun object.
 */
export function createGun(name, dmg, speed, magSize, reserveAmmo, projectileCount = 1, spread = 0, automatic = false) {
    return {
        name,
        type: "gun",
        dmg,
        speed,
        bulletSpeed: 1200,
        magSize,
        ammo: magSize,
        reserve: reserveAmmo,
        reloadTime: 900,
        reloading: false,
        level: 1,
        projectileCount,
        spread,
        lastAttack: 0,
        automatic
    };
}

/**
 * Handles the player's attack action.
 * Differentiates between melee swings and gun firing logic.
 * Manages cooldowns, ammo usage, raycasting/projectiles, and sound effects.
 */
export function attack() {
    if (!gameState.running || gameState.shopOpen) return;

    const weapon = gameState.inventory[gameState.selectedSlot];
    if (!weapon) return;

    // --- MELEE ---
    if (weapon.type === "melee") {
        const now = performance.now();
        if (now - weapon.lastAttack < weapon.cooldown) return;
        weapon.lastAttack = now;
        
        soundManager.playSound('melee_swing');
        
        player.swinging = true;
        player.swingProgress = 0;

        for (let i = entities.enemies.length - 1; i >= 0; i--) {
            if (dist(player, entities.enemies[i]) <= weapon.range) {
                entities.enemies[i].hp -= weapon.dmg;
                createHitEffect(entities.enemies[i].x, entities.enemies[i].y);
                
                soundManager.playSound('enemy_hit');
                
                if (entities.enemies[i].hp <= 0) {
                    gameState.score += 10;
                    gameState.coins += 5;
                    createScorePopup(entities.enemies[i].x, entities.enemies[i].y, 10);
                    createCoinPopup(entities.enemies[i].x, entities.enemies[i].y, 5);
                    dropLoot(entities.enemies[i].x, entities.enemies[i].y);
                    
                    soundManager.playSound('enemy_death');
                    
                    const scoreReward = entities.enemies[i].score || 10;
                    entities.enemies.splice(i, 1);
                    gameState.enemiesDefeated++;
                    addXP(scoreReward);
                    callbacks.checkWaveComplete();
                }
            }
        }
        return;
    }

    // --- GUN ---
    if (weapon.type === "gun") {
        const now = performance.now();
        if (now - (weapon.lastAttack || 0) < weapon.speed) return;

        if (weapon.reloading) return;
        
        if (weapon.ammo <= 0) {
            if (weapon.reserve > 0) {
                reloadWeapon();
            }
            return;
        }

        weapon.ammo--;
        weapon.lastAttack = now;
        
        soundManager.playWeaponSound(weapon.name);

        const baseAngle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
        
        entities.muzzleFlashes.push({
            x: player.x + Math.cos(baseAngle) * (player.r + 20),
            y: player.y + Math.sin(baseAngle) * (player.r + 20),
            life: 0.05
        });

        const count = weapon.projectileCount || 1;
        const spread = weapon.spread || 0;
        
        for (let i = 0; i < count; i++) {
            const angle = baseAngle + (Math.random() - 0.5) * spread;

            entities.bullets.push({
                x: player.x + Math.cos(angle) * (player.r + 6),
                y: player.y + Math.sin(angle) * (player.r + 6),
                vx: Math.cos(angle) * weapon.bulletSpeed,
                vy: Math.sin(angle) * weapon.bulletSpeed,
                r: 5,
                dmg: weapon.dmg,
                life: 1200
            });
        }
    }
}

/**
 * Initiates the weapon reload process.
 * Checks for ammo/reserve conditions and starts a timeout.
 * Updates UI upon completion.
 */
export function reloadWeapon() {
    const w = gameState.inventory[gameState.selectedSlot];
    if (!w || w.type !== "gun") return;
    if (w.ammo === w.magSize) return;
    if (w.reserve <= 0) return;
    
    soundManager.playSound('reload_start');

    w.reloading = true;

    setTimeout(() => {
        const needed = w.magSize - w.ammo;
        const take = Math.min(needed, w.reserve);
        w.ammo += take;
        w.reserve -= take;
        w.reloading = false;
        updateUI(); // Ensure UI reflects the reload finish
    }, w.reloadTime);
}
