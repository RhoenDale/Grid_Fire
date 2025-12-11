import { gameState, entities, ctx } from './state.js';
import { ENEMY_TYPES } from './constants.js';
import { dist, circleRectCollide, drawRobot } from './utils.js';
import { createHitEffect, updateUI } from './ui.js';
import { soundManager } from './sound-manager.js';
import { player, addXP } from './player.js';
import { callbacks } from './state.js';

/**
 * Spawns a new enemy at a random position outside the view or safely on the map.
 * Determines enemy type based on wave number and random chance.
 */
export function spawnEnemy() {
    let ex, ey;
    let attempts = 0;
    let validPosition = false;
    
    while (!validPosition && attempts < 10) {
        attempts++;
        if (Math.random() < 0.5) {
            ex = Math.random() < 0.5 ? -20 : gameState.width + 20;
            ey = Math.random() * gameState.height;
        } else {
            ex = Math.random() * gameState.width;
            ey = Math.random() < 0.5 ? -20 : gameState.height + 20;
        }
        
        let hitObstacle = false;
        const checkR = 20; 
        for (const obs of entities.obstacles) {
            if (circleRectCollide(ex, ey, checkR, obs.x, obs.y, obs.w, obs.h)) {
                hitObstacle = true;
                break;
            }
        }
        
        if (!hitObstacle) validPosition = true;
    }
    
    if (!validPosition) {
        ex = -50; ey = -50;
    }

    let type = ENEMY_TYPES.STANDARD;
    const randType = Math.random();

    if (gameState.wave >= 5 && randType < 0.2) {
        type = ENEMY_TYPES.RANGED;
    } else if (gameState.wave >= 3 && randType < 0.4) {
        type = ENEMY_TYPES.TANK;
    } else if (gameState.wave >= 2 && randType < 0.6) {
        type = ENEMY_TYPES.EXPLODER;
    }

    const hpScale = 1 + (gameState.wave * 0.1);
    const speedScale = 1 + (gameState.wave * 0.02);

    entities.enemies.push({
        x: ex,
        y: ey,
        ...type,
        speed: type.speed * speedScale,
        hp: type.hp * hpScale,
        maxHp: type.hp * hpScale,
        type: type === ENEMY_TYPES.RANGED ? 'ranged' : 
              type === ENEMY_TYPES.EXPLODER ? 'exploder' : 
              type === ENEMY_TYPES.TANK ? 'tank' : 'standard',
        lastAttack: 0
    });
}

/**
 * Updates all enemy entities for a single frame.
 * Handles movement, collision avoidance, and behavior logic (attacks, explosions).
 * @param {number} delta - The time elapsed since the last frame in seconds.
 */
export function updateEnemies(delta) {
    for (let i = entities.enemies.length - 1; i >= 0; i--) {
        const e = entities.enemies[i];
        const d = dist(e, player);
        
        // Movement
        let move = true;
        if (e.type === 'ranged' && d < e.range) move = false;

        if (move) {
            const angle = Math.atan2(player.y - e.y, player.x - e.x);
            const vx = Math.cos(angle) * e.speed * delta;
            const vy = Math.sin(angle) * e.speed * delta;

            e.x += vx;
            for (const obs of entities.obstacles) {
                if (circleRectCollide(e.x, e.y, e.r, obs.x, obs.y, obs.w, obs.h)) {
                    e.x -= vx;
                    break;
                }
            }

            e.y += vy;
            for (const obs of entities.obstacles) {
                if (circleRectCollide(e.x, e.y, e.r, obs.x, obs.y, obs.w, obs.h)) {
                    e.y -= vy;
                    break;
                }
            }
        }

        // Behavior
        if (e.type === 'exploder') {
            if (d < e.range) {
                createHitEffect(e.x, e.y);
                if (d < e.range + player.r) {
                    player.health -= 15;
                    if (player.health <= 0) callbacks.gameOver();
                }
                entities.enemies.splice(i, 1);
                gameState.enemiesDefeated++;
                addXP(e.score || 20);
                callbacks.checkWaveComplete();
                continue;
            }
        } else if (e.type === 'ranged') {
            const now = performance.now();
            if (now - e.lastAttack > e.cooldown) {
                e.lastAttack = now;
                const angle = Math.atan2(player.y - e.y, player.x - e.x);
                entities.enemyBullets.push({
                    x: e.x,
                    y: e.y,
                    vx: Math.cos(angle) * 400,
                    vy: Math.sin(angle) * 400,
                    r: 6,
                    dmg: 10,
                    life: 2000,
                    color: e.color
                });
            }
        }

        // Collision with Player
        if (dist(e, player) < e.r + player.r) {
            player.health -= 10 * delta; 
            if (player.health <= 0) {
                callbacks.gameOver();
            }
        }
    }
}

/**
 * Renders all enemies and their health bars to the canvas.
 * Different enemy types are drawn with distinct shapes or colors.
 */
export function drawEnemies() {
    entities.enemies.forEach(e => {
        // Calculate angle to player for robot facing direction
        const angleToPlayer = Math.atan2(player.y - e.y, player.x - e.x);
        const color = e.color || "#ff0055";
        
        // Draw robot for all enemy types
        drawRobot(ctx, e.x, e.y, e.r, angleToPlayer, color, { isPlayer: false, type: e.type });
        
        // HP Bar
        const hpPct = e.hp / e.maxHp;
        ctx.fillStyle = "red";
        ctx.fillRect(e.x - 15, e.y - 25, 30, 4);
        ctx.fillStyle = "#0f0";
        ctx.fillRect(e.x - 15, e.y - 25, 30 * hpPct, 4);
    });
}
