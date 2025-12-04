const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// ScoreManager class for localStorage persistence
class ScoreManager {
    constructor() {
        this.storageKey = 'flappyKiroScores';
        this.currentScore = 0;
        this.data = this.loadData();
    }

    loadData() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                return JSON.parse(stored);
            }
        } catch (error) {
            console.error('Error loading score data:', error);
        }
        // Return default structure if no data or error
        return {
            highScore: 0,
            history: []
        };
    }

    saveData() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.data));
        } catch (error) {
            console.error('Error saving score data:', error);
        }
    }

    getCurrentScore() {
        return this.currentScore;
    }

    getHighScore() {
        return this.data.highScore;
    }

    saveScore(score) {
        this.currentScore = score;
        
        // Update high score if necessary
        if (score > this.data.highScore) {
            this.data.highScore = score;
        }

        // Add to history with timestamp
        this.data.history.push({
            score: score,
            timestamp: new Date().toISOString()
        });

        // Limit history to 100 entries to prevent quota issues
        if (this.data.history.length > 100) {
            this.data.history = this.data.history.slice(-100);
        }

        this.saveData();
    }

    isNewHighScore(score) {
        return score > this.data.highScore;
    }

    getScoreHistory() {
        return this.data.history;
    }

    resetCurrentScore() {
        this.currentScore = 0;
    }
}

// ParticleSystem class for visual effects
class ParticleSystem {
    constructor() {
        this.particles = [];
        this.maxParticles = 500; // Performance limit
    }

    update(deltaTime = 1) {
        // Update all particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            
            // Age the particle
            particle.life -= 1;
            
            // Update position based on velocity
            particle.x += particle.vx;
            particle.y += particle.vy;
            
            // Apply gravity for certain particle types
            if (particle.type === 'explosion' || particle.type === 'confetti') {
                particle.vy += 0.15; // Gravity effect
            }
            
            // Remove expired particles
            if (particle.life <= 0) {
                this.particles.splice(i, 1);
                continue;
            }
            
            // Position-based cleanup for confetti (remove when below canvas)
            if (particle.type === 'confetti' && particle.y > canvas.height) {
                this.particles.splice(i, 1);
            }
        }
    }

    render(ctx) {
        for (const particle of this.particles) {
            // Calculate opacity based on remaining life
            const lifeRatio = particle.life / particle.maxLife;
            const opacity = Math.max(0, Math.min(1, lifeRatio));
            
            ctx.save();
            ctx.globalAlpha = opacity;
            ctx.fillStyle = particle.color;
            
            // Draw particle as a circle
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
        }
    }

    spawnTrail(x, y) {
        // Spawn 1-2 trail particles
        const count = Math.random() < 0.5 ? 1 : 2;
        
        for (let i = 0; i < count; i++) {
            if (this.particles.length >= this.maxParticles) break;
            
            // Rainbow colors - cycle through spectrum
            const hue = (Date.now() / 10 + i * 60) % 360;
            const color = `hsl(${hue}, 80%, 60%)`;
            
            this.particles.push({
                x: x + Math.random() * 10 - 5,
                y: y + Math.random() * 10 - 5,
                vx: Math.random() * 0.5 - 0.25,
                vy: -Math.random() * 0.5 - 0.2, // Slight upward drift
                life: Math.random() * 10 + 20, // 20-30 frames
                maxLife: 30,
                size: Math.random() * 3 + 2,
                color: color,
                type: 'trail'
            });
        }
    }

    spawnExplosion(x, y) {
        // Spawn 15-25 explosion particles
        const count = Math.floor(Math.random() * 11) + 15;
        
        for (let i = 0; i < count; i++) {
            if (this.particles.length >= this.maxParticles) break;
            
            // Random angle for radial burst
            const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
            const speed = Math.random() * 3 + 2;
            
            // Red/Orange colors
            const colors = ['#ff4444', '#ff8844', '#ff6644', '#ff2222'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: Math.random() * 10 + 30, // 30-40 frames
                maxLife: 40,
                size: Math.random() * 4 + 2,
                color: color,
                type: 'explosion'
            });
        }
    }

    spawnSparkle(x, y) {
        // Spawn 8-12 sparkle particles
        const count = Math.floor(Math.random() * 5) + 8;
        
        for (let i = 0; i < count; i++) {
            if (this.particles.length >= this.maxParticles) break;
            
            // Random trajectories
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 2 + 1;
            
            // Gold/White colors
            const colors = ['#ffd700', '#ffffff', '#ffed4e', '#fff8dc'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: Math.random() * 10 + 25, // 25-35 frames
                maxLife: 35,
                size: Math.random() * 3 + 1,
                color: color,
                type: 'sparkle'
            });
        }
    }

    spawnConfetti() {
        // Spawn 50-80 confetti particles across screen
        const count = Math.floor(Math.random() * 31) + 50;
        
        for (let i = 0; i < count; i++) {
            if (this.particles.length >= this.maxParticles) break;
            
            // Multi-color palette
            const colors = ['#790ECB', '#ffd700', '#ffffff', '#00ffff', '#9d3ef0', '#ff69b4'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            this.particles.push({
                x: Math.random() * canvas.width,
                y: -20 - Math.random() * 50, // Start above screen
                vx: Math.random() * 2 - 1, // Horizontal drift
                vy: Math.random() * 2 + 1, // Falling
                life: Math.random() * 60 + 120, // 120-180 frames
                maxLife: 180,
                size: Math.random() * 4 + 2,
                color: color,
                type: 'confetti'
            });
        }
    }

    clear() {
        this.particles = [];
    }
}

// Initialize ScoreManager and ParticleSystem
const scoreManager = new ScoreManager();
const particleSystem = new ParticleSystem();

// Game constants
const GRAVITY = 0.3;
const JUMP_POWER = -6;
const OBSTACLE_SPEED = 1.5;
const OBSTACLE_SPAWN_INTERVAL = 180;
const OBSTACLE_GAP = 150;
const OBSTACLE_WIDTH = 50;

// Game state
let gameState = 'start'; // 'start', 'playing', 'gameOver'
let score = 0;
let frameCount = 0;

// Player
const player = {
    x: 100,
    y: canvas.height / 2,
    width: 40,
    height: 40,
    velocity: 0,
    image: new Image()
};

player.image.src = '/static/kiro-logo.png';

// Obstacles
let obstacles = [];

// Input handling
function jump() {
    if (gameState === 'start') {
        gameState = 'playing';
        player.velocity = JUMP_POWER;
    } else if (gameState === 'playing') {
        player.velocity = JUMP_POWER;
    } else if (gameState === 'gameOver') {
        restart();
    }
}

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        jump();
    }
});

canvas.addEventListener('click', () => {
    jump();
});

// Game functions
function createObstacle() {
    const minHeight = 50;
    const maxHeight = canvas.height - OBSTACLE_GAP - minHeight;
    const topHeight = Math.random() * (maxHeight - minHeight) + minHeight;
    
    obstacles.push({
        x: canvas.width,
        topHeight: topHeight,
        bottomY: topHeight + OBSTACLE_GAP,
        scored: false
    });
}

function updatePlayer() {
    if (gameState !== 'playing') return;
    
    player.velocity += GRAVITY;
    player.y += player.velocity;
    
    // Ground collision
    if (player.y + player.height > canvas.height) {
        player.y = canvas.height - player.height;
        gameState = 'gameOver';
    }
    
    // Ceiling collision
    if (player.y < 0) {
        player.y = 0;
        player.velocity = 0;
    }
}

function updateObstacles() {
    if (gameState !== 'playing') return;
    
    // Spawn new obstacles
    if (frameCount % OBSTACLE_SPAWN_INTERVAL === 0) {
        createObstacle();
    }
    
    // Update obstacle positions
    for (let i = obstacles.length - 1; i >= 0; i--) {
        obstacles[i].x -= OBSTACLE_SPEED;
        
        // Remove off-screen obstacles
        if (obstacles[i].x + OBSTACLE_WIDTH < 0) {
            obstacles.splice(i, 1);
            continue;
        }
        
        // Score when passing obstacle
        if (!obstacles[i].scored && obstacles[i].x + OBSTACLE_WIDTH < player.x) {
            obstacles[i].scored = true;
            score++;
            // Trigger sparkle effect when passing through obstacle gap
            particleSystem.spawnSparkle(player.x + player.width / 2, player.y + player.height / 2);
        }
        
        // Collision detection
        if (checkCollision(obstacles[i])) {
            // Trigger explosion effect at collision point
            particleSystem.spawnExplosion(player.x + player.width / 2, player.y + player.height / 2);
            gameState = 'gameOver';
        }
    }
}

function checkCollision(obstacle) {
    // Check if player is within obstacle's x range
    if (player.x + player.width > obstacle.x && 
        player.x < obstacle.x + OBSTACLE_WIDTH) {
        // Check if player hits top or bottom obstacle
        if (player.y < obstacle.topHeight || 
            player.y + player.height > obstacle.bottomY) {
            return true;
        }
    }
    return false;
}

function drawPlayer() {
    ctx.save();
    
    // Rotate player based on velocity
    const rotation = Math.min(Math.max(player.velocity * 0.05, -0.5), 0.5);
    ctx.translate(player.x + player.width / 2, player.y + player.height / 2);
    ctx.rotate(rotation);
    
    ctx.drawImage(player.image, -player.width / 2, -player.height / 2, player.width, player.height);
    ctx.restore();
}

function drawObstacles() {
    ctx.fillStyle = '#790ECB';
    
    obstacles.forEach(obstacle => {
        // Top obstacle
        ctx.fillRect(obstacle.x, 0, OBSTACLE_WIDTH, obstacle.topHeight);
        
        // Bottom obstacle
        ctx.fillRect(obstacle.x, obstacle.bottomY, OBSTACLE_WIDTH, canvas.height - obstacle.bottomY);
        
        // Add border effect
        ctx.strokeStyle = '#9d3ef0';
        ctx.lineWidth = 2;
        ctx.strokeRect(obstacle.x, 0, OBSTACLE_WIDTH, obstacle.topHeight);
        ctx.strokeRect(obstacle.x, obstacle.bottomY, OBSTACLE_WIDTH, canvas.height - obstacle.bottomY);
    });
}

function drawScore() {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 32px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(score, canvas.width / 2, 50);
    
    // Display high score
    ctx.font = '16px Arial';
    ctx.fillStyle = '#9d3ef0';
    ctx.fillText(`High Score: ${scoreManager.getHighScore()}`, canvas.width / 2, 80);
}

function drawStartScreen() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#790ECB';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Flappy Kiro', canvas.width / 2, canvas.height / 2 - 50);
    
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px Arial';
    ctx.fillText('Press SPACE or click to start!', canvas.width / 2, canvas.height / 2 + 20);
}

function drawGameOver() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#790ECB';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2 - 80);
    
    ctx.fillStyle = '#ffffff';
    ctx.font = '24px Arial';
    ctx.fillText(`Score: ${score}`, canvas.width / 2, canvas.height / 2 - 20);
    
    // Show high score
    ctx.fillStyle = '#9d3ef0';
    ctx.font = '20px Arial';
    ctx.fillText(`High Score: ${scoreManager.getHighScore()}`, canvas.width / 2, canvas.height / 2 + 15);
    
    // Show if new high score
    if (scoreManager.isNewHighScore(score)) {
        ctx.fillStyle = '#ffd700';
        ctx.font = 'bold 22px Arial';
        ctx.fillText('🎉 NEW HIGH SCORE! 🎉', canvas.width / 2, canvas.height / 2 + 50);
    }
    
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px Arial';
    ctx.fillText('Press SPACE or click to restart', canvas.width / 2, canvas.height / 2 + 90);
}

async function saveScore(finalScore) {
    try {
        await fetch('/api/scores', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ score: finalScore })
        });
        await loadStats();
    } catch (error) {
        console.error('Error saving score:', error);
    }
}

async function loadStats() {
    try {
        const response = await fetch('/api/stats');
        const stats = await response.json();
        document.getElementById('highScore').textContent = Math.round(stats.highest_score);
        document.getElementById('totalGames').textContent = stats.total_games;
        document.getElementById('avgScore').textContent = stats.average_score.toFixed(1);
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

function restart() {
    if (gameState === 'gameOver' && score > 0) {
        // Check if this is a new high score before saving
        const isNewHighScore = scoreManager.isNewHighScore(score);
        
        // Save score to localStorage via ScoreManager
        scoreManager.saveScore(score);
        
        // Trigger confetti effect for new high score
        if (isNewHighScore) {
            particleSystem.spawnConfetti();
        }
        
        // Update UI with new high score
        updateLocalHighScore();
        // Also save to backend API
        saveScore(score);
    }
    gameState = 'start';
    score = 0;
    scoreManager.resetCurrentScore();
    frameCount = 0;
    player.y = canvas.height / 2;
    player.velocity = 0;
    obstacles = [];
}

function update() {
    if (gameState === 'playing') {
        frameCount++;
        updatePlayer();
        updateObstacles();
        
        // Spawn trail particles during player movement
        particleSystem.spawnTrail(player.x + player.width / 2, player.y + player.height / 2);
    }
    
    // Always update particles regardless of game state
    particleSystem.update();
}

function draw() {
    // Clear canvas
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw game elements
    drawObstacles();
    drawPlayer();
    
    // Draw particles (before UI so they appear behind text)
    particleSystem.render(ctx);
    
    drawScore();
    
    // Draw overlays
    if (gameState === 'start') {
        drawStartScreen();
    } else if (gameState === 'gameOver') {
        drawGameOver();
    }
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Update UI with local high score
function updateLocalHighScore() {
    const localHighScoreElement = document.getElementById('localHighScore');
    if (localHighScoreElement) {
        localHighScoreElement.textContent = scoreManager.getHighScore();
    }
}

// Start the game
updateLocalHighScore();
loadStats();
gameLoop();
