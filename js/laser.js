/**
 * Draws a laser sight (red line) from the player to the mouse position.
 * Used when the sniper rifle is equipped for precise aiming.
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {Object} player - Player object with x, y properties
 * @param {Object} mouse - Mouse object with x, y properties
 */
export function drawLaserSight(ctx, player, mouse) {
    // Draw laser line from player to mouse position
    ctx.beginPath();
    ctx.moveTo(player.x, player.y);
    ctx.lineTo(mouse.x, mouse.y);
    ctx.strokeStyle = "rgba(255, 0, 0, 0.8)";
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // Draw laser glow effect (thicker, more transparent)
    ctx.beginPath();
    ctx.moveTo(player.x, player.y);
    ctx.lineTo(mouse.x, mouse.y);
    ctx.strokeStyle = "rgba(255, 0, 0, 0.2)";
    ctx.lineWidth = 12;
    ctx.stroke();
    
    // Draw red dot at mouse position (laser endpoint)
    ctx.fillStyle = "rgba(255, 0, 0, 0.9)";
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, 5, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw outer glow for endpoint
    ctx.fillStyle = "rgba(255, 0, 0, 0.3)";
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, 10, 0, Math.PI * 2);
    ctx.fill();
}
