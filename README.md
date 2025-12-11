# Grid Fire Final

## 🎮 Game Mechanics
Welcome to **Grid Fire Final**, a top-down shooter game. Survival is your goal.

### Controls to Play
- **W, A, S, D**: Move Player
- **Mouse**: Aim
- **Left Click**: Shoot / Attack
- **Space**: Shoot (Alternative)
- **Shift**: Dash
- **R**: Reload Weapon
- **Q**: Ultimate Ability (Shock Wave)
- **1 - 8**: Switch Weapons (or use Mouse Wheel)
- **Esc**: Pause Game

### Features
1.  **Waves**: Survive endless waves of enemies. Difficulty increases with each wave.
2.  **Shop**: Visit the shop between waves to upgrade Damage, Fire Rate, and Magazine Size using collected coins.
3.  **Loot**: Enemies drop weapons, health packs, and coins.
4.  **Leveling**: Collect XP to level up.
5.  **Classes of Enemies**: 
    - *Standard*: Basic chasers.
    - *Ranged*: Shoots back at you.
    - *Tank*: Slow but high health.
    - *Exploder*: Explodes on proximity.

---

## 🛠 Developer & Debugging Guide

Use this keyword map to quickly find the function or file you need when debugging or modifying the game.

### 📂 File Structure Overview
- `js/main.js`: **Entry point**. Game Loop (`loop`), Initialization (`startGame`), and orchestration.
- `js/state.js`: **Data**. `gameState` (score, flags) and `entities` (enemies arrays, bullets).
- `js/input.js`: **Controls**. Event listeners for Keyboard/Mouse.
- `js/ui.js`: **Interface**. HUD updates, Shop logic, Popups.

### 🔑 Keyword Function Map

| Keyword / Feature | Function Name | File | Description |
| :--- | :--- | :--- | :--- |
| **Start / Restart** | `startGame`, `restartGame` | `js/main.js` | Initializes state and starts `requestAnimationFrame`. |
| **Game Loop** | `loop`, `update`, `draw` | `js/main.js` | The core heart of the game. Runs every frame. |
| **Spawning** | `spawnEnemy` | `js/enemies.js` | Logic for creating new enemies and choosing types. |
| **Attack / Shoot** | `attack` | `js/weapons.js` | Logic for firing guns or swinging melee. Handles cooldowns and ammo depletion. |
| **Reload** | `reloadWeapon` | `js/weapons.js` | Refills ammo from reserve to magazine after a delay. |
| **Weapon Creation** | `createGun` | `js/weapons.js` | Factory function to create gun objects with ammo, damage, fire rate, automatic flag. |
| **Ammo Management** | `applyUpgradesToWeapon` | `js/items.js` | Applies damage/fire rate/magazine upgrades to weapons with max caps. |
| **Collision (Player)** | `update` (movement) | `js/main.js` | Player-obstacle collision and boundary clamping. |
| **Collision (Enemy)** | `updateEnemies` | `js/enemies.js` | Enemy movement, behavior, and player contact damage. |
| **Collision (Bullet)**| `updateProjectiles` | `js/projectiles.js` | Bullet-enemy hits, bullet-obstacle hits, enemy bullet-player hits. |
| **Loot Drop** | `dropLoot` | `js/items.js` | Spawns weapons/coins/health on ground when enemies die. |
| **Pickup** | `pickupNearbyLoot` | `js/items.js` | Auto-pickup loot within range; adds ammo/weapons to inventory. |
| **Robot Graphics** | `drawRobot` | `js/utils.js` | Renders all robot entities (player & enemies) with body, arms, hands, head, turret. |
| **Color Shading** | `shadeColor` | `js/utils.js` | Utility to lighten/darken hex colors for robot body shading. |
| **Laser Sight** | `drawLaserSight` | `js/laser.js` | Draws bright red aiming laser from player to mouse when sniper equipped. |
| **Wave Logic** | `checkWaveComplete`, `startNextWave` | `js/main.js` | Detects wave completion and transitions to shop/next wave. |
| **Shop / Upgrade** | `purchaseUpgrade`, `openUpgradeShop` | `js/main.js`, `js/ui.js` | Coin deduction and scaling upgrades (damage, fire rate, magazine size up to 400). |
| **Sound** | `playSound`, `playWeaponSound` | `js/sound-manager.js`| Central handler for all audio triggering. |
| **Ultimate** | `activateShockWave`, `updateShockWaves`, `drawShockWaves` | `js/player.js`, `js/projectiles.js` | Trigger, expand, and render the shock wave 'Q' ability. |
| **Player Movement** | Movement in `update` | `js/main.js` | WASD acceleration, friction, velocity capping, dashing with cooldown. |
| **UI Updates** | `updateUI`, `updateHotbarUI` | `js/ui.js` | Refreshes HUD (ammo, health, score, wave, hotbar slots). |
| **Popups** | `createScorePopup`, `createAmmoPopup`, `createHealthPopup`, `createUltimatePopup` | `js/ui.js` | Floating text notifications for pickups and events. |
| **Input Handling** | `setupInputs` | `js/input.js` | Registers keyboard/mouse event listeners for controls. |

---

## 🎯 Weapon System & Ammo Mechanics

### Weapon Types
1. **Knife (Melee)**
   - Infinite ammo (∞)
   - Short range (~80px)
   - Swing animation on attack
   - Cooldown: 350ms

2. **Pistol (Gun)**
   - Starting ammo: 12 / 48
   - Damage: 15
   - Fire rate: 400ms
   - Single shot per trigger

3. **SMG (Submachine Gun)**
   - Starting ammo: 50 / 200
   - Magazine size up to 400 (with upgrades)
   - Damage: 8
   - Fire rate: 70ms (fast automatic fire)
   - **Automatic**: Hold mouse to spray bullets

4. **Shotgun**
   - Starting ammo: 6 / 24
   - Damage: 10
   - Fire rate: 800ms
   - **Spread shot**: 5 projectiles per trigger
   - Spread angle: 0.3 radians

5. **Sniper Rifle**
   - Starting ammo: 5 / 15
   - Damage: 80 (highest damage)
   - Fire rate: 1500ms (slowest)
   - **Laser sight**: Red aiming line when equipped
   - Single precise shot

### Ammo System
- **Magazine (Current Ammo)**: Rounds in the current mag (depletes when firing)
- **Reserve**: Total ammo stored (replenished from ground loot)
- **Reload (R key)**: Transfer reserve ammo to fill magazine
- **Auto-Reload**: Automatic reload triggered if magazine empty and reserve available (when firing)
- **Loot Pickup**: Dropped weapons add their reserve ammo to your current weapon's reserve

### Magazine Upgrade
- **Cost**: 60 coins (increases 1.5x per level)
- **Effect**: Increases magazine size and reserve by 1.5x per level
- **Caps**: 
  - SMG: Magazine max 400, Reserve max 1600
  - Pistol: Magazine max 96, Reserve max 384
  - Shotgun: Magazine max 48, Reserve max 192
  - Sniper: Magazine max 40, Reserve max 120

---

## 🤖 Graphics & Visuals

### Robot Drawing System
All entities (player and enemies) use the `drawRobot()` function:
- **Body**: Rounded rectangle with color based on entity type
- **Arms**: Left (static) and Right (carries weapon)
- **Hands**: Skin-tone circles at arm ends
- **Head**: Circular sensor with optional glow
- **Turret**: Gun base mounted on body
- **Treads**: Bottom armor plates
- **Player glow**: Cyan cockpit indicator when player

### Sniper Laser Sight
- **Red laser line**: 3px bright red from player to mouse
- **Glow effect**: 12px soft red halo around laser
- **Endpoint dot**: 5px red circle at mouse, 10px outer glow
- **Auto-draw**: Shows when Sniper rifle equipped, hides for other weapons

### Enemy Types (Visual Differences)
- **Standard**: Pink/red color (#ff0055)
- **Tank**: Orange color (#d97706), larger radius
- **Exploder**: Purple color (#9333ea), smallest size
- **Ranged**: Green color (#10b981), triangle shape indicator

---

### 🐛 Common Debugging Tips
- **Console Errors?** Check `index.html` script order (modules usually handle this, but watch for Circular Dependencies).
- **"Undefined" Enemy?** Remember `enemies` are in `entities.enemies` (imported from `state.js`), NOT `gameState.enemies`.
- **Input not working?** Check `js/input.js`. Ensure the canvas has focus or event listeners are attached to `window`.
- **Ammo not depleting?** Verify `weapon.ammo--` is being called in `attack()` and `updateUI()` is refreshing after fire.
- **Laser not showing?** Check that current weapon name is exactly "Sniper" (case-sensitive) in `js/laser.js` conditional.
- **Hotbar empty?** Ensure `updateHotbarUI()` is called after `reset()` in `startGame()` and `restartGame()`.
