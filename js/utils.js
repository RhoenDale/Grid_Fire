/**
 * Generates a random number between min (inclusive) and max (exclusive).
 */
export function rand(min, max) {
    return Math.random() * (max - min) + min;
}

/**
 * Calculates the Euclidean distance between two points (a and b).
 * Points must have x and y properties.
 */
export function dist(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Checks for intersection between two rectangles.
 */
export function rectIntersect(x1, y1, w1, h1, x2, y2, w2, h2) {
    return x2 < x1 + w1 && x2 + w2 > x1 && y2 < y1 + h1 && y2 + h2 > y1;
}

/**
 * Checks for collision between a circle and a rectangle.
 * @param {number} cx - Circle center X.
 * @param {number} cy - Circle center Y.
 * @param {number} cr - Circle radius.
 * @param {number} rx - Rectangle X.
 * @param {number} ry - Rectangle Y.
 * @param {number} rw - Rectangle width.
 * @param {number} rh - Rectangle height.
 */
export function circleRectCollide(cx, cy, cr, rx, ry, rw, rh) {
    const closestX = Math.max(rx, Math.min(cx, rx + rw));
    const closestY = Math.max(ry, Math.min(cy, ry + rh));
    const distanceX = cx - closestX;
    const distanceY = cy - closestY;
    return (distanceX * distanceX) + (distanceY * distanceY) < (cr * cr);
}

/**
 * Draws a robot with hands and body parts.
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {number} x - Robot center X
 * @param {number} y - Robot center Y
 * @param {number} r - Robot radius
 * @param {number} angle - Robot facing angle (radians)
 * @param {string} color - Robot body color
 * @param {Object} opts - Additional options
 * @param {boolean} opts.isPlayer - Whether this is the player robot
 * @param {string} opts.type - Enemy type ('standard', 'tank', 'ranged', 'exploder')
 */
export function drawRobot(ctx, x, y, r, angle, color, opts = {}) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Body
    const bodyW = r * 1.4;
    const bodyH = r * 1.1;
    ctx.fillStyle = color || '#888';
    
    // Rounded body
    const rad = Math.max(4, r * 0.25);
    ctx.beginPath();
    ctx.moveTo(-bodyW/2 + rad, -bodyH/2);
    ctx.arcTo(bodyW/2, -bodyH/2, bodyW/2, bodyH/2, rad);
    ctx.arcTo(bodyW/2, bodyH/2, -bodyW/2, bodyH/2, rad);
    ctx.arcTo(-bodyW/2, bodyH/2, -bodyW/2, -bodyH/2, rad);
    ctx.arcTo(-bodyW/2, -bodyH/2, bodyW/2, -bodyH/2, rad);
    ctx.closePath();
    ctx.fill();

    // Left arm (static)
    const armLength = r * 0.8;
    const armWidth = r * 0.3;
    ctx.fillStyle = shadeColor(color || '#888', -20);
    
    // Left arm
    ctx.save();
    ctx.translate(-bodyW/2.2, -bodyH*0.15);
    ctx.rotate(-Math.PI / 6);
    ctx.fillRect(-armWidth/2, 0, armWidth, armLength);
    // Left hand
    ctx.fillStyle = '#d4a574';
    ctx.beginPath();
    ctx.arc(0, armLength, armWidth * 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Right arm (carries weapon)
    ctx.save();
    ctx.translate(bodyW/2.2, -bodyH*0.15);
    ctx.rotate(Math.PI / 6);
    ctx.fillStyle = shadeColor(color || '#888', -20);
    ctx.fillRect(-armWidth/2, 0, armWidth, armLength);
    // Right hand
    ctx.fillStyle = '#d4a574';
    ctx.beginPath();
    ctx.arc(0, armLength, armWidth * 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Head
    ctx.fillStyle = shadeColor(color || '#888', -15);
    ctx.beginPath();
    ctx.arc(0, -bodyH*0.45, Math.max(2, r*0.45), 0, Math.PI * 2);
    ctx.fill();

    // Cockpit glow (player only)
    if (opts.isPlayer) {
        ctx.fillStyle = 'rgba(0,255,255,0.9)';
        ctx.beginPath();
        ctx.arc(0, -bodyH*0.45, Math.max(1.5, r*0.2), 0, Math.PI * 2);
        ctx.fill();
    }

    // Turret/gun base
    ctx.fillStyle = '#222';
    const turretH = Math.max(4, r * 0.25);
    ctx.fillRect(bodyW*0.1, -turretH/2, r*0.9, turretH);

    // Treads/legs
    ctx.fillStyle = shadeColor(color || '#888', -30);
    ctx.fillRect(-bodyW/2, bodyH*0.35, bodyW*0.9, Math.max(3, r*0.25));

    ctx.restore();
}

/**
 * Shade a color by adding/subtracting from RGB components.
 * @param {string} col - Color in hex format (#rrggbb)
 * @param {number} amt - Amount to shade (positive = darker, negative = lighter)
 */
export function shadeColor(col, amt) {
    try {
        let usePound = false;
        if (col[0] === '#') { col = col.slice(1); usePound = true; }
        const num = parseInt(col, 16);
        let r = (num >> 16) + amt;
        let g = ((num >> 8) & 0x00FF) + amt;
        let b = (num & 0x0000FF) + amt;
        r = Math.max(Math.min(255, r), 0);
        g = Math.max(Math.min(255, g), 0);
        b = Math.max(Math.min(255, b), 0);
        const res = (r << 16) | (g << 8) | b;
        return (usePound ? '#' : '') + res.toString(16).padStart(6, '0');
    } catch (e) {
        return col;
    }
}
