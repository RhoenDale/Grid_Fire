import { gameState } from './state.js';
import { updateHotbarUI, updateUI, showWeaponSwitchIndicator } from './ui.js'; 
import { attack, reloadWeapon } from './weapons.js';
import { activateShockWave } from './player.js'; // We will create this
import { togglePause } from './main.js'; // We will create this

export const keys = {};
export const mouse = { x: 0, y: 0, down: false };

/**
 * Sets up global event listeners for keyboard and mouse input.
 * Handles movement keys, weapon switching, shooting, and UI interactions.
 * @param {HTMLCanvasElement} canvas - The game canvas.
 * @param {HTMLElement} startScreen - The start screen element.
 * @param {HTMLElement} gameOverEl - The game over screen element.
 */
export function setupInputs(canvas, startScreen, gameOverEl) {
    window.addEventListener("keydown", (e) => {
        keys[e.key.toLowerCase()] = true;

        // Hotbar switching 1–8
        if (e.key >= "1" && e.key <= "8") {
            gameState.selectedSlot = Number(e.key) - 1;
            updateHotbarUI();
            showWeaponSwitchIndicator();
            updateUI();
        }

        // Shoot (space)
        if (e.code === "Space") {
            e.preventDefault();
            attack();
        }

        // Reload
        if (e.key.toLowerCase() === "r") reloadWeapon();
        
        // Shock Wave Ultimate (Q)
        if (e.key.toLowerCase() === "q") {
            activateShockWave();
        }
        
        // Pause (Escape)
        if (e.code === "Escape" && gameState.running && !gameState.shopOpen && startScreen.classList.contains("hidden") && gameOverEl.classList.contains("hidden")) {
            togglePause();
        }
    });

    window.addEventListener("keyup", (e) => {
        keys[e.key.toLowerCase()] = false;
    });

    canvas.addEventListener("mousemove", (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = (e.clientX - rect.left) * (canvas.width / rect.width);
        mouse.y = (e.clientY - rect.top) * (canvas.height / rect.height);
    });
    
    canvas.addEventListener("mousedown", (e) => {
        // Only register mouse down if not clicking on UI elements
        if (e.target === canvas) {
            mouse.down = true; 
            attack();
        }
    });
    
    window.addEventListener("mouseup", () => { 
        mouse.down = false; 
    });
    
    // Mouse wheel weapon switching
    canvas.addEventListener("wheel", (e) => {
        e.preventDefault();
        
        if (gameState.shopOpen) return;
        
        // Determine direction (negative deltaY = scroll up, positive = scroll down)
        const direction = e.deltaY > 0 ? 1 : -1;
        
        // Find the next slot with a weapon
        let newSlot = gameState.selectedSlot;
        let attempts = 0;
        
        do {
            newSlot = (newSlot + direction + 8) % 8;
            attempts++;
        } while (gameState.inventory[newSlot] === null && attempts < 8);
        
        // If we found a weapon, switch to it
        if (gameState.inventory[newSlot] !== null) {
            gameState.selectedSlot = newSlot;
            updateHotbarUI();
            showWeaponSwitchIndicator();
            updateUI();
        }
    });
}
