export const ENEMY_TYPES = {
    STANDARD: { color: "#ff0055", hp: 20, speed: 80, r: 15, score: 10 }, // Basic enemy
    TANK: { color: "#d97706", hp: 60, speed: 40, r: 25, score: 30 }, // High HP, slow enemy
    EXPLODER: { color: "#9333ea", hp: 10, speed: 110, r: 12, score: 20, range: 60 }, // Fast, explodes near player
    RANGED: { color: "#10b981", hp: 30, speed: 70, r: 15, score: 25, range: 250, cooldown: 2500 } // Ranged shooting enemy
};

export const UPGRADES_CONFIG = {
    damage: { level: 1, cost: 50, multiplier: 1.2 }, // Damage upgrade stats
    fireRate: { level: 1, cost: 40, multiplier: 0.8 }, // Fire rate upgrade stats
    magazine: { level: 1, cost: 60, multiplier: 1.5 } // Magazine size upgrade stats
};
