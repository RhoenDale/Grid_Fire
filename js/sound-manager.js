export class SoundManager {
    constructor() {
        this.initialized = false;
        this.sounds = {};
        this.lastPlayed = {};
        this.throttleLimit = 50; // ms
        
        // Define sound mappings
        this.soundFiles = {
            'shoot_pistol': 'https://assets.mixkit.co/active_storage/sfx/2120/2120-preview.mp3',
            'shoot_smg': 'https://assets.mixkit.co/active_storage/sfx/2120/2120-preview.mp3', // Reusing for now
            'shoot_shotgun': 'https://assets.mixkit.co/active_storage/sfx/2120/2120-preview.mp3',
            'shoot_sniper': 'https://assets.mixkit.co/active_storage/sfx/2120/2120-preview.mp3',
            'reload_start': 'https://assets.mixkit.co/active_storage/sfx/2120/2120-preview.mp3', // Placeholder
            'empty_click': 'https://assets.mixkit.co/active_storage/sfx/2120/2120-preview.mp3',
            'enemy_hit': 'https://assets.mixkit.co/active_storage/sfx/2120/2120-preview.mp3',
            'enemy_death': 'https://assets.mixkit.co/active_storage/sfx/2120/2120-preview.mp3',
            'player_hit': 'https://assets.mixkit.co/active_storage/sfx/2120/2120-preview.mp3',
            'level_up': 'https://assets.mixkit.co/active_storage/sfx/2120/2120-preview.mp3',
            'pickup_coin': 'https://assets.mixkit.co/active_storage/sfx/2120/2120-preview.mp3',
            'pickup_health': 'https://assets.mixkit.co/active_storage/sfx/2120/2120-preview.mp3',
            'pickup_ammo': 'https://assets.mixkit.co/active_storage/sfx/2120/2120-preview.mp3',
            'pickup_weapon': 'https://assets.mixkit.co/active_storage/sfx/2120/2120-preview.mp3',
            'button_click': 'https://assets.mixkit.co/active_storage/sfx/2120/2120-preview.mp3',
            'game_over': 'https://assets.mixkit.co/active_storage/sfx/2120/2120-preview.mp3',
            'wave_start': 'https://assets.mixkit.co/active_storage/sfx/2120/2120-preview.mp3',
            'shockwave': 'https://assets.mixkit.co/active_storage/sfx/2120/2120-preview.mp3',
            'dash': 'https://assets.mixkit.co/active_storage/sfx/2120/2120-preview.mp3',
            'melee_swing': 'https://assets.mixkit.co/active_storage/sfx/2120/2120-preview.mp3',
            'shop_open': 'https://assets.mixkit.co/active_storage/sfx/2120/2120-preview.mp3',
            'upgrade_purchase': 'https://assets.mixkit.co/active_storage/sfx/2120/2120-preview.mp3',
            'ultimate_ready': 'https://assets.mixkit.co/active_storage/sfx/2120/2120-preview.mp3'
        };
    }

    /**
     * Initializes the Tone.js context.
     * Must be called after user interaction to unlock audio context.
     */
    async init() {
        if (this.initialized) return;

        await Tone.start();
        
        // Initialize synths and players
        // For this demo, we'll use simple synths for some sounds to avoid loading too many external files
        this.synth = new Tone.PolySynth(Tone.Synth).toDestination();
        this.noise = new Tone.NoiseSynth().toDestination();
        
        console.log("Audio initialized");
        this.initialized = true;
    }

    /**
     * Plays a sound effect by name.
     * Includes a throttling mechanism to prevent spamming sounds.
     * @param {string} name - The key name of the sound to play.
     */
    playSound(name) {
        if (!this.initialized) return;

        const now = Date.now();
        if (this.lastPlayed[name] && now - this.lastPlayed[name] < this.throttleLimit) {
            return;
        }
        this.lastPlayed[name] = now;

        // Simple synthesis fallback for all sounds to ensure they work without external files
        try {
            switch(name) {
                case 'shoot_pistol':
                    this.synth.triggerAttackRelease("C4", "8n");
                    break;
                case 'shoot_smg':
                    this.synth.triggerAttackRelease("C5", "16n");
                    break;
                case 'shoot_shotgun':
                    this.noise.triggerAttackRelease("8n");
                    break;
                case 'enemy_hit':
                    this.synth.triggerAttackRelease("A2", "32n");
                    break;
                case 'button_click':
                    this.synth.triggerAttackRelease("G4", "32n");
                    break;
                // Add more cases or generic fallbacks
                default:
                    this.synth.triggerAttackRelease("C3", "32n");
            }
        } catch(e) {
            // minimal error handling
        }
    }
    
    /**
     * Helper to play weapon-specific sounds.
     * @param {string} weaponName - The name of the weapon (e.g., 'Pistol').
     */
    playWeaponSound(weaponName) {
        this.playSound(`shoot_${weaponName.toLowerCase()}`);
    }
}

export const soundManager = new SoundManager();
