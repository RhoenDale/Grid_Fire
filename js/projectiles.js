import { gameState, entities, ctx, canvas } from './state.js';
import { dist, circleRectCollide, rectIntersect } from './utils.js';
import { createHitEffect, createScorePopup, createCoinPopup, updateUI } from './ui.js';
import { soundManager } from './sound-manager.js';
import { player, addXP } from './player.js';
import { dropLoot } from './items.js';
import { callbacks } from './state.js';

/**
 * Updates all projectile-related entities.
 * Includes shockwaves, player bullets, enemy bullets, and muzzle flashes.
 * @param {number} delta - The time elapsed since the last frame in seconds.
 */
export function updateProjectiles(delta) {
    updateShockWaves(delta);
    updatePlayerBullets(delta);
    updateEnemyBullets(delta);
    updateMuzzleFlashes(delta);
}

/**
 * Updates player fired bullets.
 * Handles movement, collision with walls/obstacles, and hitting enemies.
 * @param {number} delta - The time elapsed since the last frame.
 */
export function updatePlayerBullets(delta) {
    for (let i = entities.bullets.length - 1; i >= 0; i--) {
        const b = entities.bullets[i];
        b.x += b.vx * delta;
        b.y += b.vy * delta;
        b.life -= delta * 1000;

        let hitWall = false;
        for (const obs of entities.obstacles) {
            if (circleRectCollide(b.x, b.y, b.r, obs.x, obs.y, obs.w, obs.h)) {
                hitWall = true;
                break;
            }
        }
        if (hitWall) {
            entities.bullets.splice(i, 1);
            continue;
        }

        if (b.life <= 0 || b.x < 0 || b.x > gameState.width || b.y < 0 || b.y > gameState.height) {
            entities.bullets.splice(i, 1);
            continue;
        }

        for (let j = entities.enemies.length - 1; j >= 0; j--) {
            const e = entities.enemies[j];
            if (dist(b, e) < b.r + e.r) {
                e.hp -= b.dmg;
                createHitEffect(e.x, e.y);
                
                soundManager.playSound('enemy_hit');
                
                if (e.hp <= 0) {
                    gameState.score += 10;
                    gameState.coins += 5;
                    createScorePopup(e.x, e.y, 10);
                    createCoinPopup(e.x, e.y, 5);
                    dropLoot(e.x, e.y);
                    
                    soundManager.playSound('enemy_death');
                    
                    entities.enemies.splice(j, 1);
                    gameState.enemiesDefeated++;
                    addXP(e.score || 10);
                    callbacks.checkWaveComplete();
                }
                entities.bullets.splice(i, 1);
                break;
            }
        }
    }
}

/**
 * Updates bullets fired by enemies.
 * Handles movement, wall collisions, and hitting the player.
 * @param {number} delta - The time elapsed since the last frame.
 */
export function updateEnemyBullets(delta) {
    for (let i = entities.enemyBullets.length - 1; i >= 0; i--) {
        const b = entities.enemyBullets[i];
        b.x += b.vx * delta;
        b.y += b.vy * delta;
        b.life -= delta * 1000;

        let hitWall = false;
        for (const obs of entities.obstacles) {
            if (circleRectCollide(b.x, b.y, b.r, obs.x, obs.y, obs.w, obs.h)) {
                hitWall = true;
                break;
            }
        }
        if (hitWall) {
            entities.enemyBullets.splice(i, 1);
            continue;
        }

        if (b.life <= 0 || b.x < 0 || b.x > gameState.width || b.y < 0 || b.y > gameState.height) {
            entities.enemyBullets.splice(i, 1);
            continue;
        }

        if (dist(b, player) < b.r + player.r) {
            player.health -= b.dmg;
            createHitEffect(player.x, player.y);
            
            soundManager.playSound('player_hit');
            
            if (player.health <= 0) callbacks.gameOver();
            updateUI();
            entities.enemyBullets.splice(i, 1);
        }
    }
}

/**
 * Updates shockwave effects (Player Ultimate).
 * Expands the wave, damaging and pushing enemies within range.
 * @param {number} delta - The time elapsed since the last frame.
 */
export function updateShockWaves(delta) {
    for (let i = entities.shockWaves.length - 1; i >= 0; i--) {
        const wave = entities.shockWaves[i];
        
        wave.radius += wave.speed;
        
        for (let j = entities.enemies.length - 1; j >= 0; j--) {
            const enemy = entities.enemies[j];
            const distance = dist(wave, enemy);
            
            if (distance < wave.radius + enemy.r) {
                enemy.hp -= wave.damage;
                createHitEffect(enemy.x, enemy.y);
                
                const angle = Math.atan2(enemy.y - wave.y, enemy.x - wave.x);
                const pushForce = 15;
                enemy.x += Math.cos(angle) * pushForce;
                enemy.y += Math.sin(angle) * pushForce;
                
                if (enemy.hp <= 0) {
                    gameState.score += 10;
                    gameState.coins += 5;
                    createScorePopup(enemy.x, enemy.y, 10);
                    createCoinPopup(enemy.x, enemy.y, 5);
                    dropLoot(enemy.x, enemy.y);
                    entities.enemies.splice(j, 1);
                    gameState.enemiesDefeated++;
                    addXP(enemy.score || 10);
                    callbacks.checkWaveComplete();
                }
            }
        }
        
        if (wave.radius >= wave.maxRadius) {
            entities.shockWaves.splice(i, 1);
        }
    }
    
    // Update ultimate cooldown
    if (!player.ultimateReady) {
        player.ultimateCooldown -= delta * 1000;
        
        if (player.ultimateCooldown <= 0) {
            player.ultimateReady = true;
            player.ultimateCooldown = 0;
            
            soundManager.playSound('ultimate_ready');
            
            const indicator = document.getElementById('ultimateReadyIndicator');
            if(indicator) {
                indicator.classList.add('show');
                setTimeout(() => {
                    indicator.classList.remove('show');
                }, 3000);
            }
        }
    }
}

/**
 * Updates muzzle flash effects.
 * Reduces their lifespan until they disappear.
 * @param {number} delta - The time elapsed since the last frame.
 */
export function updateMuzzleFlashes(delta) {
    for (let i = entities.muzzleFlashes.length - 1; i >= 0; i--) {
        entities.muzzleFlashes[i].life -= delta;
        if (entities.muzzleFlashes[i].life <= 0) {
            entities.muzzleFlashes.splice(i, 1);
        }
    }
}

/**
 * Renders shockwave effects to the canvas.
 * Draws multiple concentric circles with fading opacity.
 */
export function drawShockWaves() {
    for (const wave of entities.shockWaves) {
        ctx.beginPath();
        ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(236, 72, 153, ${0.7 - (wave.radius / wave.maxRadius) * 0.6})`;
        ctx.lineWidth = 8;
        ctx.stroke();
        
        ctx.beginPath();
        ctx.arc(wave.x, wave.y, wave.radius - 4, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.5 - (wave.radius / wave.maxRadius) * 0.4})`;
        ctx.lineWidth = 3;
        ctx.stroke();
        
        ctx.beginPath();
        ctx.arc(wave.x, wave.y, wave.radius + 4, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 105, 180, ${0.3 - (wave.radius / wave.maxRadius) * 0.2})`;
        ctx.lineWidth = 3;
        ctx.stroke();
    }
}
