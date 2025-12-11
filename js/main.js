import { gameState, ctx, canvas, entities } from './state.js';
import { setupInputs, keys, mouse } from './input.js';
import { uiElements, initializeUI, updateUI, openUpgradeShop, closeUpgradeShop, updateUpgradeButtons, createScorePopup, createCoinPopup, updateHotbarUI } from './ui.js';
import { soundManager } from './sound-manager.js';
import { player, addXP } from './player.js';
import { updateEnemies, drawEnemies, spawnEnemy } from './enemies.js';
import { updateProjectiles, drawShockWaves } from './projectiles.js';
import { pickupNearbyLoot, drawItems, dropLoot } from './items.js';
import { createGun, meleeWeapon } from './weapons.js';
import { rand, circleRectCollide, drawRobot } from './utils.js';
import { attack } from './weapons.js';
import { drawLaserSight } from './laser.js';

// --- GAME LOGIC ---

/**
 * Initializes the game state and starts the game loop.
 * Resets all entities, hides the start screen, and ensures audio is ready.
 */
export function startGame() {
    soundManager.init().catch(err => console.warn('Audio init failed:', err));
    
    uiElements.startScreen.classList.add("hidden");
    uiElements.gameOverEl.classList.add("hidden");
    if(uiElements.restartBtn) uiElements.restartBtn.classList.add("hidden");
    
    gameState.running = true;
    gameState.paused = false;
    
    reset();
    gameState.lastTime = performance.now();
    requestAnimationFrame(loop);
}

/**
 * Restarts the game from a running or paused state.
 * Resets the game state, UI, and starts the loop again.
 */
export function restartGame() {
    gameState.running = true;
    gameState.paused = false;
    
    uiElements.startScreen.classList.add("hidden");
    uiElements.gameOverEl.classList.add("hidden");
    uiElements.pauseMenu.classList.add("hidden");
    if(uiElements.restartBtn) uiElements.restartBtn.classList.add("hidden");
    uiElements.upgradeShop.classList.add("hidden");
    uiElements.pauseBtn.innerHTML = "||";
    
    reset();
    gameState.lastTime = performance.now();
    requestAnimationFrame(loop);
}

/**
 * Toggles the pause state of the game.
 * Shows or hides the pause menu and manages the game loop time.
 */
export function togglePause() {
    if (!uiElements.startScreen.classList.contains("hidden") || !uiElements.gameOverEl.classList.contains("hidden")) return;

    gameState.paused = !gameState.paused;
    
    if (gameState.paused) {
        uiElements.pauseMenu.classList.remove("hidden");
        uiElements.pauseBtn.innerHTML = "►"; 
        soundManager.playSound('button_click');
    } else {
        uiElements.pauseMenu.classList.add("hidden");
        uiElements.pauseBtn.innerHTML = "||"; 
        soundManager.playSound('button_click');
        gameState.lastTime = performance.now();
    }
}

/**
 * Resets the global game state to initial values.
 * Clears entities, resets player stats, score, wave info, and inventory.
 */
function reset() {
    entities.bullets.length = 0;
    entities.enemies.length = 0;
    entities.groundLoot.length = 0;
    entities.healthItems.length = 0;
    entities.coinsList.length = 0;
    entities.effects.length = 0;
    entities.shockWaves.length = 0;
    entities.muzzleFlashes.length = 0;
    entities.enemyBullets.length = 0;
    
    generateMap();

    player.x = gameState.width / 2;
    player.y = gameState.height / 2;
    player.health = player.maxHealth;
    player.ultimateReady = true;
    player.ultimateCooldown = 0;
    player.swinging = false;
    player.swingProgress = 0;

    gameState.score = 0;
    gameState.coins = 0;
    gameState.wave = 1;
    gameState.enemiesInWave = 5;
    gameState.enemiesDefeated = 0;
    gameState.enemiesSpawnedInCurrentWave = 0;
    gameState.shopOpen = false;

    // Reset upgrades
    gameState.upgrades.damage.level = 1;
    gameState.upgrades.fireRate.level = 1;
    gameState.upgrades.magazine.level = 1;

    // Reset inventory: start with only the melee Knife in wave 1
    for (let i = 0; i < 8; i++) gameState.inventory[i] = null;
    gameState.inventory[0] = {...meleeWeapon};
    // No starter guns on wave 1 by default; guns must be picked up as loot

    gameState.selectedSlot = 0;
    // Refresh hotbar UI to reflect new inventory
    updateHotbarUI();

    gameState.spawnTimer = 0;
    gameState.spawnInterval = 1000;

    uiElements.waveIndicator.textContent = `WAVE ${gameState.wave}`;
    uiElements.waveIndicator.style.opacity = 1;
    if (gameState.waveFadeTimeout) clearTimeout(gameState.waveFadeTimeout);
    gameState.waveFadeTimeout = setTimeout(() => { uiElements.waveIndicator.style.opacity = 0; }, 3000);

    updateUI();
}

/**
 * Generates the game map/obstacles.
 * Currently clears obstacles for an open arena.
 */
function generateMap() {
    entities.obstacles.length = 0;
}

/**
 * Handles the game over state.
 * Stops the game loop, plays sound, and displays the game over screen.
 */
export function gameOver() {
    gameState.running = false;
    soundManager.playSound('game_over');
    uiElements.gameOverEl.classList.remove("hidden");
    uiElements.finalScoreEl.textContent = gameState.score;
    uiElements.finalCoinsEl.textContent = gameState.coins;
}

/**
 * Checks if the current wave is complete.
 * If all enemies are defeated and spawned, opens the upgrade shop.
 */
export function checkWaveComplete() {
    if ((gameState.enemiesDefeated >= gameState.enemiesInWave && entities.enemies.length === 0) || 
        (gameState.enemiesSpawnedInCurrentWave >= gameState.enemiesInWave && entities.enemies.length === 0)) {
        openUpgradeShop();
    }
}

/**
 * Starts the next wave of enemies.
 * Increments wave count, adjusts difficulty, and resets spawn counters.
 */
export function startNextWave() {
    gameState.wave++;
    gameState.enemiesInWave = 5 + Math.floor(gameState.wave * 2.5);
    gameState.enemiesDefeated = 0;
    gameState.enemiesSpawnedInCurrentWave = 0;
    gameState.spawnInterval = Math.max(200, 1000 - gameState.wave * 30);
    
    uiElements.waveIndicator.textContent = `WAVE ${gameState.wave}`;
    uiElements.waveIndicator.style.opacity = 1;
    if (gameState.waveFadeTimeout) clearTimeout(gameState.waveFadeTimeout);
    gameState.waveFadeTimeout = setTimeout(() => { uiElements.waveIndicator.style.opacity = 0; }, 3000); 
    
    soundManager.playSound('wave_start');
}

/**
 * Handles the purchase of an upgrade from the shop.
 * @param {string} type - The type of upgrade ('damage', 'fireRate', 'magazine').
 */
export function purchaseUpgrade(type) {
    const upgrade = gameState.upgrades[type];
    const cost = Math.floor(upgrade.cost * Math.pow(1.5, upgrade.level - 1));
    
    if (gameState.coins >= cost) {
        gameState.coins -= cost;
        upgrade.level++;
        
        gameState.inventory.forEach(weapon => {
            if (weapon) {
                switch(type) {
                    case 'damage':
                        weapon.dmg = Math.floor(weapon.dmg * upgrade.multiplier);
                        break;
                    case 'fireRate':
                        if (weapon.type === 'melee') {
                            weapon.cooldown = Math.floor(weapon.cooldown * upgrade.multiplier);
                        } else {
                            weapon.speed = weapon.speed * upgrade.multiplier;
                        }
                        break;
                    case 'magazine':
                        if (weapon.type === 'gun') {
                            // Store original mag size for comparison
                            const originalMagSize = weapon.originalMagSize || (weapon.name === 'SMG' ? 50 : (weapon.name === 'Pistol' ? 12 : (weapon.name === 'Shotgun' ? 6 : 5)));
                            
                            weapon.magSize = Math.floor(weapon.magSize * upgrade.multiplier);
                            
                            // Set max magazine size (SMG max 400, others proportionally)
                            const maxMagSize = weapon.name === 'SMG' ? 400 : (originalMagSize * 8);
                            weapon.magSize = Math.min(weapon.magSize, maxMagSize);
                            
                            // Store original for future reference
                            weapon.originalMagSize = originalMagSize;
                            
                            // Increase reserve ammo proportionally
                            const reserveMultiplier = weapon.magSize / originalMagSize;
                            const baseReserve = weapon.name === 'SMG' ? 200 : (weapon.name === 'Pistol' ? 48 : (weapon.name === 'Shotgun' ? 24 : 15));
                            weapon.reserve = Math.floor(baseReserve * reserveMultiplier);
                        }
                        break;
                }
                weapon.level = Math.max(weapon.level, upgrade.level);
            }
        });
        
        updateUI();
        updateUpgradeButtons();
        soundManager.playSound('upgrade_purchase');
    }
}

// --- MAIN LOOP ---

/**
 * Updates the game state for a single frame.
 * Handles player movement, physics, entity updates, and spawning logic.
 * @param {number} delta - The time elapsed since the last frame in seconds.
 */
function update(delta) {
    // Player movement
    let dx = 0;
    let dy = 0;
    if (keys["w"]) dy = -1;
    if (keys["s"]) dy = 1;
    if (keys["a"]) dx = -1;
    if (keys["d"]) dx = 1;

    if (dx !== 0 || dy !== 0) {
        const len = Math.hypot(dx, dy);
        dx /= len;
        dy /= len;
        
        player.vx += dx * player.acceleration * delta;
        player.vy += dy * player.acceleration * delta;
    }

    player.vx -= player.vx * player.friction * delta;
    player.vy -= player.vy * player.friction * delta;

    const currentSpeed = Math.hypot(player.vx, player.vy);
    if (!player.dashing && currentSpeed > player.speed) {
        const scale = player.speed / currentSpeed;
        player.vx *= scale;
        player.vy *= scale;
    }

    if (Math.abs(player.vx) < 5) player.vx = 0;
    if (Math.abs(player.vy) < 5) player.vy = 0;

    player.x += player.vx * delta;
    for (const obs of entities.obstacles) {
        if (circleRectCollide(player.x, player.y, player.r, obs.x, obs.y, obs.w, obs.h)) {
            player.x -= player.vx * delta;
            player.vx = 0;
            break;
        }
    }

    player.y += player.vy * delta;
    for (const obs of entities.obstacles) {
        if (circleRectCollide(player.x, player.y, player.r, obs.x, obs.y, obs.w, obs.h)) {
            player.y -= player.vy * delta;
            player.vy = 0;
            break;
        }
    }

    player.x = Math.max(player.r, Math.min(gameState.width - player.r, player.x));
    player.y = Math.max(player.r, Math.min(gameState.height - player.r, player.y));
    
    // Dash Logic
    if (player.dashing) {
        player.dashTime -= delta;
        if (player.dashTime <= 0) {
            player.dashing = false;
            player.vx = 0;
            player.vy = 0;
        }
    } else if (player.dashCooldown > 0) {
        player.dashCooldown -= delta * 1000;
    }
    
    if (keys['shift'] && player.dashCooldown <= 0 && !player.dashing && (dx !== 0 || dy !== 0)) {
        player.dashing = true;
        player.dashTime = player.dashDuration;
        player.dashCooldown = player.dashMaxCooldown;
        soundManager.playSound('dash');
        player.vx = dx * player.dashSpeed;
        player.vy = dy * player.dashSpeed;
    }
    
    // Swing Animation
    if (player.swinging) {
        player.swingProgress += delta / player.swingDuration;
        if (player.swingProgress >= 1) {
            player.swinging = false;
            player.swingProgress = 0;
        }
    }

    // Entities Updates
    updateProjectiles(delta);
    updateEnemies(delta);

    // Spawning
    gameState.spawnTimer += delta * 1000;
    if (gameState.spawnTimer > gameState.spawnInterval && gameState.enemiesSpawnedInCurrentWave < gameState.enemiesInWave) {
        gameState.spawnTimer = 0;
        spawnEnemy();
        gameState.enemiesSpawnedInCurrentWave++;
    }
    
    if (gameState.enemiesSpawnedInCurrentWave >= gameState.enemiesInWave && entities.enemies.length === 0 && !gameState.shopOpen) {
        checkWaveComplete();
    }
    
    pickupNearbyLoot();
    
    // Handle automatic fire BEFORE updating UI
    if (mouse.down) {
        const weapon = gameState.inventory[gameState.selectedSlot];
        if (weapon && weapon.automatic) {
            attack();
        }
    }
    
    updateUI();
}

/**
 * Renders the game state to the canvas.
 * Draws the grid, player, enemies, projectiles, and effects.
 */
function draw() {
    ctx.clearRect(0, 0, gameState.width, gameState.height);

    // Obstacles
    entities.obstacles.forEach(obs => {
        ctx.fillStyle = obs.color;
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
        ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);
    });

    // Grid
    ctx.strokeStyle = "rgba(0, 243, 255, 0.05)";
    ctx.lineWidth = 1;
    for(let x=0; x<gameState.width; x+=50) {
        ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,gameState.height); ctx.stroke();
    }
    for(let y=0; y<gameState.height; y+=50) {
        ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(gameState.width,y); ctx.stroke();
    }

    drawItems();

    // Player Robot with weapon in right hand
    const angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
    drawRobot(ctx, player.x, player.y, player.r, angle, '#00f3ff', { isPlayer: true });
    
    // Draw weapon in right hand
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(angle);
    
    const weapon = gameState.inventory[gameState.selectedSlot];
    const bodyW = player.r * 1.4;
    const bodyH = player.r * 1.1;
    const armLength = player.r * 0.8;
    
    // Position weapon at right hand
    const rightHandX = bodyW / 2.2 + armLength * Math.sin(Math.PI / 6);
    const rightHandY = -bodyH * 0.15 + armLength * Math.cos(Math.PI / 6);
    
    if (weapon && weapon.type === "melee") {
        ctx.save();
        ctx.translate(rightHandX, rightHandY);
        let swingOffset = 0;
        if (player.swinging) {
            const swingArc = Math.PI / 2;
            swingOffset = -swingArc / 2 + player.swingProgress * swingArc;
        }
        ctx.rotate(swingOffset);
        
        ctx.fillStyle = "#e2e8f0";
        ctx.beginPath();
        ctx.moveTo(5, -2);
        ctx.lineTo(35, -2);
        ctx.lineTo(40, 0);
        ctx.lineTo(35, 2);
        ctx.lineTo(5, 2);
        ctx.fill();
        
        ctx.fillStyle = "#4a5568";
        ctx.fillRect(0, -3, 8, 6);
        
        if (player.swinging) {
            ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, 40, -0.2, 0.2);
            ctx.stroke();
        }
        
        ctx.restore();
    } else if (weapon && weapon.type === "gun") {
        ctx.save();
        ctx.translate(rightHandX, rightHandY);
        ctx.fillStyle = "#333";
        ctx.fillRect(0, -5, 25, 10);
        ctx.fillStyle = "#666";
        ctx.fillRect(4, -5, 5, 10);
        ctx.restore();
    }
    
    ctx.restore();
    
    entities.muzzleFlashes.forEach(flash => {
        ctx.beginPath();
        ctx.arc(flash.x, flash.y, rand(5, 12), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 0, ${rand(0.5, 1)})`;
        ctx.fill();
    });
    
    drawShockWaves();

    entities.enemyBullets.forEach(b => {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = b.color || "#fff";
        ctx.fill();
    });

    drawEnemies();

    // Draw Sniper Laser Sight when sniper is equipped
    const currentWeapon = gameState.inventory[gameState.selectedSlot];
    if (currentWeapon && currentWeapon.name === "Sniper") {
        drawLaserSight(ctx, player, mouse);
    }

    entities.bullets.forEach(b => {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = "#fff";
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x - b.vx * 0.05, b.y - b.vy * 0.05);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
        ctx.lineWidth = 2;
        ctx.stroke();
    });
}

/**
 * The main game loop.
 * Calculates delta time, updates game logic, and draws the scene.
 * Repeats using requestAnimationFrame.
 */
function loop() {
    if (!gameState.running) return;
    const now = performance.now();
    let delta = (now - gameState.lastTime) / 1000;
    gameState.lastTime = now;

    delta = Math.min(delta, 0.016); 

    if (gameState.paused) {
        requestAnimationFrame(loop);
        return;
    }

    try {
        update(delta);
        draw();
    } catch (error) {
        console.error('Game loop error:', error);
        gameState.running = false; 
        alert('Game encountered an error and stopped. Check console for details.');
        return;
    }

    requestAnimationFrame(loop);
}

console.log("Main module loading...");

// Init
setupInputs(canvas, uiElements.startScreen, uiElements.gameOverEl);
initializeUI();

// Assign callbacks for other modules to use
import { callbacks } from './state.js';
callbacks.checkWaveComplete = checkWaveComplete;
callbacks.gameOver = gameOver;
callbacks.startNextWave = startNextWave;
callbacks.purchaseUpgrade = purchaseUpgrade;

uiElements.startBtn.addEventListener("click", () => {
    soundManager.playSound('button_click');
    startGame();
});

if(uiElements.pauseBtn) uiElements.pauseBtn.addEventListener("click", togglePause);
if(uiElements.resumeBtn) uiElements.resumeBtn.addEventListener("click", togglePause);

if(uiElements.restartBtnPause) uiElements.restartBtnPause.addEventListener("click", () => {
    soundManager.playSound('button_click');
    if(gameState.paused) togglePause();
    restartGame();
});

if(uiElements.restartBtn) uiElements.restartBtn.addEventListener("click", () => {
    soundManager.playSound('button_click');
    restartGame();
});
uiElements.restartBtn2.addEventListener("click", () => {
    soundManager.playSound('button_click');
    restartGame();
});
