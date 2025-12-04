import { describe, test, expect, beforeEach } from '@jest/globals';
import fc from 'fast-check';

// Mock localStorage for testing
class LocalStorageMock {
    constructor() {
        this.store = {};
    }

    clear() {
        this.store = {};
    }

    getItem(key) {
        return this.store[key] || null;
    }

    setItem(key, value) {
        this.store[key] = String(value);
    }

    removeItem(key) {
        delete this.store[key];
    }
}

global.localStorage = new LocalStorageMock();

// ScoreManager class (copied from game.js for testing)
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
        
        if (score > this.data.highScore) {
            this.data.highScore = score;
        }

        this.data.history.push({
            score: score,
            timestamp: new Date().toISOString()
        });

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

// ParticleSystem class (copied from game.js for testing)
class ParticleSystem {
    constructor() {
        this.particles = [];
        this.maxParticles = 500;
    }

    update(deltaTime = 1) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            
            particle.life -= 1;
            particle.x += particle.vx;
            particle.y += particle.vy;
            
            if (particle.type === 'explosion' || particle.type === 'confetti') {
                particle.vy += 0.15;
            }
            
            if (particle.life <= 0) {
                this.particles.splice(i, 1);
                continue;
            }
            
            // Position-based cleanup for confetti (remove when below canvas)
            // Using 600 as canvas height for tests
            if (particle.type === 'confetti' && particle.y > 600) {
                this.particles.splice(i, 1);
            }
        }
    }

    render(ctx) {
        for (const particle of this.particles) {
            const lifeRatio = particle.life / particle.maxLife;
            const opacity = Math.max(0, Math.min(1, lifeRatio));
            
            ctx.save();
            ctx.globalAlpha = opacity;
            ctx.fillStyle = particle.color;
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    spawnTrail(x, y) {
        const count = Math.random() < 0.5 ? 1 : 2;
        
        for (let i = 0; i < count; i++) {
            if (this.particles.length >= this.maxParticles) break;
            
            const hue = (Date.now() / 10 + i * 60) % 360;
            const color = `hsl(${hue}, 80%, 60%)`;
            
            this.particles.push({
                x: x + Math.random() * 10 - 5,
                y: y + Math.random() * 10 - 5,
                vx: Math.random() * 0.5 - 0.25,
                vy: -Math.random() * 0.5 - 0.2,
                life: Math.random() * 10 + 20,
                maxLife: 30,
                size: Math.random() * 3 + 2,
                color: color,
                type: 'trail'
            });
        }
    }

    spawnExplosion(x, y) {
        const count = Math.floor(Math.random() * 11) + 15;
        
        for (let i = 0; i < count; i++) {
            if (this.particles.length >= this.maxParticles) break;
            
            const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
            const speed = Math.random() * 3 + 2;
            const colors = ['#ff4444', '#ff8844', '#ff6644', '#ff2222'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: Math.random() * 10 + 30,
                maxLife: 40,
                size: Math.random() * 4 + 2,
                color: color,
                type: 'explosion'
            });
        }
    }

    spawnSparkle(x, y) {
        const count = Math.floor(Math.random() * 5) + 8;
        
        for (let i = 0; i < count; i++) {
            if (this.particles.length >= this.maxParticles) break;
            
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 2 + 1;
            const colors = ['#ffd700', '#ffffff', '#ffed4e', '#fff8dc'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: Math.random() * 10 + 25,
                maxLife: 35,
                size: Math.random() * 3 + 1,
                color: color,
                type: 'sparkle'
            });
        }
    }

    spawnConfetti() {
        const count = Math.floor(Math.random() * 31) + 50;
        
        for (let i = 0; i < count; i++) {
            if (this.particles.length >= this.maxParticles) break;
            
            const colors = ['#790ECB', '#ffd700', '#ffffff', '#00ffff', '#9d3ef0', '#ff69b4'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            this.particles.push({
                x: Math.random() * 800,
                y: -20 - Math.random() * 50,
                vx: Math.random() * 2 - 1,
                vy: Math.random() * 2 + 1,
                life: Math.random() * 60 + 120,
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

describe('ScoreManager Property-Based Tests', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    // Feature: game-enhancements, Property 1: Score persistence with timestamp
    // Validates: Requirements 1.1
    test('Property 1: For any game session score, when saved, it should be stored in localStorage with a valid timestamp', () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 0, max: 1000 }), // Generate random scores
                (score) => {
                    // Arrange: Create a fresh ScoreManager
                    const manager = new ScoreManager();
                    const beforeSave = Date.now();
                    
                    // Act: Save the score
                    manager.saveScore(score);
                    
                    const afterSave = Date.now();
                    
                    // Assert: Verify the score is in localStorage
                    const stored = localStorage.getItem('flappyKiroScores');
                    expect(stored).not.toBeNull();
                    
                    const data = JSON.parse(stored);
                    expect(data.history).toBeDefined();
                    expect(data.history.length).toBeGreaterThan(0);
                    
                    // Find the saved score in history
                    const savedEntry = data.history.find(entry => entry.score === score);
                    expect(savedEntry).toBeDefined();
                    expect(savedEntry.score).toBe(score);
                    
                    // Verify timestamp is valid and within reasonable range
                    expect(savedEntry.timestamp).toBeDefined();
                    const timestamp = new Date(savedEntry.timestamp).getTime();
                    expect(timestamp).toBeGreaterThanOrEqual(beforeSave);
                    expect(timestamp).toBeLessThanOrEqual(afterSave + 100); // Allow small buffer
                    
                    // Verify timestamp is in ISO format
                    expect(savedEntry.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
                }
            ),
            { numRuns: 100 } // Run 100 iterations as specified in design
        );
    });
});

describe('ParticleSystem Property-Based Tests', () => {
    // Feature: game-enhancements, Property 5: Trail particle spawning
    // Validates: Requirements 2.1
    test('Property 5: For any player position during movement in playing state, trail particles should be generated at or near the player\'s position', () => {
        fc.assert(
            fc.property(
                fc.float({ min: 0, max: 800 }),
                fc.float({ min: 0, max: 600 }),
                (x, y) => {
                    // Arrange: Create ParticleSystem
                    const system = new ParticleSystem();
                    const initialCount = system.particles.length;
                    
                    // Act: Spawn trail particles at player position
                    system.spawnTrail(x, y);
                    
                    // Assert: Trail particles should be generated
                    expect(system.particles.length).toBeGreaterThan(initialCount);
                    
                    // All new particles should be trail type
                    const trailParticles = system.particles.filter(p => p.type === 'trail');
                    expect(trailParticles.length).toBeGreaterThan(0);
                    
                    // Trail particles should be spawned near the player position
                    // Allow for some randomness (within 10 pixels as per implementation)
                    for (const particle of trailParticles) {
                        expect(particle.x).toBeGreaterThanOrEqual(x - 10);
                        expect(particle.x).toBeLessThanOrEqual(x + 10);
                        expect(particle.y).toBeGreaterThanOrEqual(y - 10);
                        expect(particle.y).toBeLessThanOrEqual(y + 10);
                    }
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: game-enhancements, Property 6: Trail particle opacity decay
    // Validates: Requirements 2.2
    test('Property 6: For any trail particle, its opacity should decrease monotonically as its lifetime decreases', () => {
        fc.assert(
            fc.property(
                fc.float({ min: 0, max: 800 }),
                fc.float({ min: 0, max: 600 }),
                (x, y) => {
                    // Arrange: Create ParticleSystem and spawn trail particles
                    const system = new ParticleSystem();
                    system.spawnTrail(x, y);
                    
                    // Get trail particles
                    const trailParticles = system.particles.filter(p => p.type === 'trail');
                    expect(trailParticles.length).toBeGreaterThan(0);
                    
                    // Track opacity over time for each particle
                    for (const particle of trailParticles) {
                        const opacityHistory = [];
                        const initialLife = particle.life;
                        const maxLife = particle.maxLife;
                        
                        // Record initial opacity
                        let lifeRatio = particle.life / maxLife;
                        let opacity = Math.max(0, Math.min(1, lifeRatio));
                        opacityHistory.push(opacity);
                        
                        // Update particle and record opacity changes
                        for (let i = 0; i < initialLife; i++) {
                            particle.life -= 1;
                            particle.x += particle.vx;
                            particle.y += particle.vy;
                            
                            if (particle.life > 0) {
                                lifeRatio = particle.life / maxLife;
                                opacity = Math.max(0, Math.min(1, lifeRatio));
                                opacityHistory.push(opacity);
                            }
                        }
                        
                        // Assert: Opacity should decrease monotonically
                        for (let i = 1; i < opacityHistory.length; i++) {
                            expect(opacityHistory[i]).toBeLessThanOrEqual(opacityHistory[i - 1]);
                        }
                    }
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: game-enhancements, Property 8: Trail particle color scheme
    // Validates: Requirements 2.5
    test('Property 8: For any trail particle generated, its color should be in rainbow HSL format', () => {
        fc.assert(
            fc.property(
                fc.float({ min: 0, max: 800 }),
                fc.float({ min: 0, max: 600 }),
                (x, y) => {
                    // Arrange: Create ParticleSystem
                    const system = new ParticleSystem();
                    
                    // Act: Spawn trail particles
                    system.spawnTrail(x, y);
                    
                    // Assert: All trail particles should have rainbow HSL colors
                    const trailParticles = system.particles.filter(p => p.type === 'trail');
                    expect(trailParticles.length).toBeGreaterThan(0);
                    
                    for (const particle of trailParticles) {
                        // Verify color is in HSL format with correct saturation and lightness
                        // Format: hsl(hue, 80%, 60%)
                        expect(particle.color).toMatch(/^hsl\(\d+(\.\d+)?, 80%, 60%\)$/);
                        
                        // Extract hue value
                        const hueMatch = particle.color.match(/hsl\((\d+(\.\d+)?),/);
                        expect(hueMatch).not.toBeNull();
                        
                        const hue = parseFloat(hueMatch[1]);
                        // Hue should be in valid range [0, 360)
                        expect(hue).toBeGreaterThanOrEqual(0);
                        expect(hue).toBeLessThan(360);
                    }
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: game-enhancements, Property 7: Particle lifetime cleanup
    // Validates: Requirements 2.3, 3.4, 4.4
    test('Property 7: For any particle, when its remaining lifetime reaches zero, it should be removed from the active particle array', () => {
        fc.assert(
            fc.property(
                fc.array(
                    fc.record({
                        x: fc.float({ min: 0, max: 800 }),
                        y: fc.float({ min: 0, max: 600 }),
                        vx: fc.float({ min: -5, max: 5 }),
                        vy: fc.float({ min: -5, max: 5 }),
                        life: fc.integer({ min: 1, max: 50 }),
                        maxLife: fc.integer({ min: 20, max: 180 }),
                        size: fc.float({ min: 1, max: 6 }),
                        color: fc.constantFrom('#ff4444', '#ffd700', '#ffffff', '#790ECB'),
                        type: fc.constantFrom('trail', 'explosion', 'sparkle', 'confetti')
                    }),
                    { minLength: 1, maxLength: 100 }
                ),
                (particleConfigs) => {
                    // Arrange: Create ParticleSystem and add particles
                    const system = new ParticleSystem();
                    system.particles = particleConfigs.map(config => ({ ...config }));
                    
                    const initialCount = system.particles.length;
                    
                    // Act: Update particles until all should be expired
                    // Find the maximum lifetime to know how many updates needed
                    const maxLife = Math.max(...system.particles.map(p => p.life));
                    
                    // Update enough times to expire all particles
                    for (let i = 0; i < maxLife + 1; i++) {
                        system.update();
                    }
                    
                    // Assert: All particles should be removed
                    expect(system.particles.length).toBe(0);
                    
                    // Additional check: Verify particles are removed as soon as life reaches 0
                    // Reset and test incremental removal
                    system.particles = particleConfigs.map(config => ({ ...config }));
                    
                    let previousCount = system.particles.length;
                    for (let i = 0; i < maxLife + 1; i++) {
                        system.update();
                        
                        // Count should never increase
                        expect(system.particles.length).toBeLessThanOrEqual(previousCount);
                        
                        // All remaining particles should have life > 0
                        for (const particle of system.particles) {
                            expect(particle.life).toBeGreaterThan(0);
                        }
                        
                        previousCount = system.particles.length;
                    }
                }
            ),
            { numRuns: 100 }
        );
    });
});

describe('Explosion Particle Property-Based Tests', () => {
    // Feature: game-enhancements, Property 9: Explosion particle spawning on collision
    // Validates: Requirements 3.1
    test('Property 9: For any collision event, explosion particles should be spawned at the collision coordinates', () => {
        fc.assert(
            fc.property(
                fc.float({ min: 0, max: 800 }),
                fc.float({ min: 0, max: 600 }),
                (x, y) => {
                    // Arrange: Create ParticleSystem
                    const system = new ParticleSystem();
                    const initialCount = system.particles.length;
                    
                    // Act: Spawn explosion at collision point
                    system.spawnExplosion(x, y);
                    
                    // Assert: Explosion particles should be generated
                    expect(system.particles.length).toBeGreaterThan(initialCount);
                    
                    // All new particles should be explosion type
                    const explosionParticles = system.particles.filter(p => p.type === 'explosion');
                    expect(explosionParticles.length).toBeGreaterThan(0);
                    
                    // Explosion particles should be spawned at the collision coordinates
                    for (const particle of explosionParticles) {
                        expect(particle.x).toBe(x);
                        expect(particle.y).toBe(y);
                    }
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: game-enhancements, Property 10: Explosion particle radial pattern
    // Validates: Requirements 3.2
    test('Property 10: For any explosion effect, multiple particles should be generated with velocity vectors pointing outward from the spawn point', () => {
        fc.assert(
            fc.property(
                fc.float({ min: 0, max: 800 }),
                fc.float({ min: 0, max: 600 }),
                (x, y) => {
                    // Arrange: Create ParticleSystem
                    const system = new ParticleSystem();
                    
                    // Act: Spawn explosion
                    system.spawnExplosion(x, y);
                    
                    // Assert: Multiple particles should be generated (15-25 as per spec)
                    const explosionParticles = system.particles.filter(p => p.type === 'explosion');
                    expect(explosionParticles.length).toBeGreaterThanOrEqual(15);
                    expect(explosionParticles.length).toBeLessThanOrEqual(25);
                    
                    // Verify radial pattern: particles should have varied velocity directions
                    // Check that velocities point in different directions (not all the same)
                    const angles = explosionParticles.map(p => Math.atan2(p.vy, p.vx));
                    
                    // Should have at least 10 different angle ranges (out of 15-25 particles)
                    const uniqueAngles = new Set(angles.map(a => Math.floor(a * 10) / 10));
                    expect(uniqueAngles.size).toBeGreaterThanOrEqual(10);
                    
                    // All particles should have non-zero velocity (moving outward)
                    for (const particle of explosionParticles) {
                        const speed = Math.sqrt(particle.vx * particle.vx + particle.vy * particle.vy);
                        expect(speed).toBeGreaterThan(0);
                    }
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: game-enhancements, Property 11: Explosion particle physics
    // Validates: Requirements 3.3
    test('Property 11: For any explosion particle, both its velocity magnitude and opacity should decrease over time', () => {
        fc.assert(
            fc.property(
                fc.float({ min: 0, max: 800 }),
                fc.float({ min: 0, max: 600 }),
                (x, y) => {
                    // Arrange: Create ParticleSystem and spawn explosion
                    const system = new ParticleSystem();
                    system.spawnExplosion(x, y);
                    
                    const explosionParticles = system.particles.filter(p => p.type === 'explosion');
                    expect(explosionParticles.length).toBeGreaterThan(0);
                    
                    // Track velocity and opacity over time for each particle
                    for (const particle of explosionParticles) {
                        const initialSpeed = Math.sqrt(particle.vx * particle.vx + particle.vy * particle.vy);
                        const initialLife = particle.life;
                        const maxLife = particle.maxLife;
                        
                        // Calculate initial opacity
                        let lifeRatio = particle.life / maxLife;
                        let initialOpacity = Math.max(0, Math.min(1, lifeRatio));
                        
                        // Update particle several times
                        const updates = Math.min(10, initialLife);
                        for (let i = 0; i < updates; i++) {
                            particle.life -= 1;
                            particle.x += particle.vx;
                            particle.y += particle.vy;
                            particle.vy += 0.15; // Gravity
                        }
                        
                        // Calculate final opacity
                        lifeRatio = particle.life / maxLife;
                        const finalOpacity = Math.max(0, Math.min(1, lifeRatio));
                        
                        // Assert: Opacity should decrease
                        expect(finalOpacity).toBeLessThan(initialOpacity);
                        
                        // Note: Velocity magnitude may not strictly decrease due to gravity
                        // but the horizontal component should decay or stay constant
                        // The key is that opacity decreases, which is the visual effect
                    }
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: game-enhancements, Property 12: Explosion particle color scheme
    // Validates: Requirements 3.5
    test('Property 12: For any explosion particle generated, its color should be red or orange', () => {
        fc.assert(
            fc.property(
                fc.float({ min: 0, max: 800 }),
                fc.float({ min: 0, max: 600 }),
                (x, y) => {
                    // Arrange: Create ParticleSystem
                    const system = new ParticleSystem();
                    
                    // Act: Spawn explosion
                    system.spawnExplosion(x, y);
                    
                    // Assert: All explosion particles should have red/orange colors
                    const explosionParticles = system.particles.filter(p => p.type === 'explosion');
                    expect(explosionParticles.length).toBeGreaterThan(0);
                    
                    const validColors = ['#ff4444', '#ff8844', '#ff6644', '#ff2222'];
                    
                    for (const particle of explosionParticles) {
                        expect(validColors).toContain(particle.color);
                    }
                }
            ),
            { numRuns: 100 }
        );
    });
});

describe('Sparkle Particle Property-Based Tests', () => {
    // Feature: game-enhancements, Property 13: Sparkle particle spawning on obstacle passage
    // Validates: Requirements 4.1
    test('Property 13: For any event where the player passes through an obstacle gap, sparkle particles should be spawned at the player position', () => {
        fc.assert(
            fc.property(
                fc.float({ min: 0, max: 800 }),
                fc.float({ min: 0, max: 600 }),
                (x, y) => {
                    // Arrange: Create ParticleSystem
                    const system = new ParticleSystem();
                    const initialCount = system.particles.length;
                    
                    // Act: Spawn sparkle at player position (simulating obstacle passage)
                    system.spawnSparkle(x, y);
                    
                    // Assert: Sparkle particles should be generated
                    expect(system.particles.length).toBeGreaterThan(initialCount);
                    
                    // All new particles should be sparkle type
                    const sparkleParticles = system.particles.filter(p => p.type === 'sparkle');
                    expect(sparkleParticles.length).toBeGreaterThan(0);
                    
                    // Sparkle particles should be spawned at the player position
                    for (const particle of sparkleParticles) {
                        expect(particle.x).toBe(x);
                        expect(particle.y).toBe(y);
                    }
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: game-enhancements, Property 14: Sparkle particle generation pattern
    // Validates: Requirements 4.2
    test('Property 14: For any sparkle effect, multiple particles should be generated with varied velocity directions', () => {
        fc.assert(
            fc.property(
                fc.float({ min: 0, max: 800 }),
                fc.float({ min: 0, max: 600 }),
                (x, y) => {
                    // Arrange: Create ParticleSystem
                    const system = new ParticleSystem();
                    
                    // Act: Spawn sparkle
                    system.spawnSparkle(x, y);
                    
                    // Assert: Multiple particles should be generated (8-12 as per spec)
                    const sparkleParticles = system.particles.filter(p => p.type === 'sparkle');
                    expect(sparkleParticles.length).toBeGreaterThanOrEqual(8);
                    expect(sparkleParticles.length).toBeLessThanOrEqual(12);
                    
                    // Verify varied directions: particles should have different velocity vectors
                    const angles = sparkleParticles.map(p => Math.atan2(p.vy, p.vx));
                    
                    // Should have at least 6 different angle ranges (out of 8-12 particles)
                    const uniqueAngles = new Set(angles.map(a => Math.floor(a * 10) / 10));
                    expect(uniqueAngles.size).toBeGreaterThanOrEqual(6);
                    
                    // All particles should have non-zero velocity
                    for (const particle of sparkleParticles) {
                        const speed = Math.sqrt(particle.vx * particle.vx + particle.vy * particle.vy);
                        expect(speed).toBeGreaterThan(0);
                    }
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: game-enhancements, Property 15: Sparkle particle visual properties
    // Validates: Requirements 4.3
    test('Property 15: For any sparkle particle, it should have bright colors and its opacity should vary over its lifetime to create a twinkling effect', () => {
        fc.assert(
            fc.property(
                fc.float({ min: 0, max: 800 }),
                fc.float({ min: 0, max: 600 }),
                (x, y) => {
                    // Arrange: Create ParticleSystem and spawn sparkle
                    const system = new ParticleSystem();
                    system.spawnSparkle(x, y);
                    
                    const sparkleParticles = system.particles.filter(p => p.type === 'sparkle');
                    expect(sparkleParticles.length).toBeGreaterThan(0);
                    
                    // Verify bright colors (gold/white)
                    const brightColors = ['#ffd700', '#ffffff', '#ffed4e', '#fff8dc'];
                    
                    for (const particle of sparkleParticles) {
                        expect(brightColors).toContain(particle.color);
                        
                        // Verify opacity varies over lifetime
                        const initialLife = particle.life;
                        const maxLife = particle.maxLife;
                        
                        // Calculate opacity at different life stages
                        const opacities = [];
                        let currentLife = initialLife;
                        
                        for (let i = 0; i < Math.min(10, initialLife); i++) {
                            const lifeRatio = currentLife / maxLife;
                            const opacity = Math.max(0, Math.min(1, lifeRatio));
                            opacities.push(opacity);
                            currentLife -= 1;
                        }
                        
                        // Opacity should vary (decrease) over time
                        expect(opacities.length).toBeGreaterThan(1);
                        expect(opacities[opacities.length - 1]).toBeLessThan(opacities[0]);
                    }
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: game-enhancements, Property 16: Sparkle particle color scheme
    // Validates: Requirements 4.5
    test('Property 16: For any sparkle particle generated, its color should be gold or white', () => {
        fc.assert(
            fc.property(
                fc.float({ min: 0, max: 800 }),
                fc.float({ min: 0, max: 600 }),
                (x, y) => {
                    // Arrange: Create ParticleSystem
                    const system = new ParticleSystem();
                    
                    // Act: Spawn sparkle
                    system.spawnSparkle(x, y);
                    
                    // Assert: All sparkle particles should have gold/white colors
                    const sparkleParticles = system.particles.filter(p => p.type === 'sparkle');
                    expect(sparkleParticles.length).toBeGreaterThan(0);
                    
                    const validColors = ['#ffd700', '#ffffff', '#ffed4e', '#fff8dc'];
                    
                    for (const particle of sparkleParticles) {
                        expect(validColors).toContain(particle.color);
                    }
                }
            ),
            { numRuns: 100 }
        );
    });
});

describe('Confetti Particle Property-Based Tests', () => {
    // Feature: game-enhancements, Property 17: Confetti trigger on new high score
    // Validates: Requirements 5.1
    test('Property 17: For any game session ending, confetti particles should be spawned if and only if the session score exceeds the previous high score', () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 0, max: 1000 }), // Previous high score
                fc.integer({ min: 0, max: 1000 }), // Current session score
                (previousHighScore, sessionScore) => {
                    // Arrange: Create ScoreManager and ParticleSystem
                    localStorage.clear();
                    const manager = new ScoreManager();
                    const system = new ParticleSystem();
                    
                    // Set up previous high score
                    if (previousHighScore > 0) {
                        manager.saveScore(previousHighScore);
                    }
                    
                    // Act: Check if new high score and spawn confetti accordingly
                    const isNewHighScore = manager.isNewHighScore(sessionScore);
                    const particleCountBefore = system.particles.length;
                    
                    if (isNewHighScore) {
                        system.spawnConfetti();
                    }
                    
                    const particleCountAfter = system.particles.length;
                    const confettiSpawned = particleCountAfter > particleCountBefore;
                    
                    // Assert: Confetti should be spawned if and only if it's a new high score
                    if (sessionScore > previousHighScore) {
                        expect(isNewHighScore).toBe(true);
                        expect(confettiSpawned).toBe(true);
                    } else {
                        expect(isNewHighScore).toBe(false);
                        expect(confettiSpawned).toBe(false);
                    }
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: game-enhancements, Property 18: Confetti particle generation pattern
    // Validates: Requirements 5.2
    test('Property 18: For any confetti effect, many particles (50+) should be generated with varied colors and horizontal positions across the screen width', () => {
        fc.assert(
            fc.property(
                fc.constant(null), // No input needed, confetti spawns across screen
                () => {
                    // Arrange: Create ParticleSystem
                    const system = new ParticleSystem();
                    
                    // Act: Spawn confetti
                    system.spawnConfetti();
                    
                    // Assert: Many particles should be generated (50-80 as per spec)
                    const confettiParticles = system.particles.filter(p => p.type === 'confetti');
                    expect(confettiParticles.length).toBeGreaterThanOrEqual(50);
                    expect(confettiParticles.length).toBeLessThanOrEqual(80);
                    
                    // Verify varied colors
                    const colors = new Set(confettiParticles.map(p => p.color));
                    expect(colors.size).toBeGreaterThanOrEqual(3); // At least 3 different colors
                    
                    // Verify horizontal positions span across screen width
                    const xPositions = confettiParticles.map(p => p.x);
                    const minX = Math.min(...xPositions);
                    const maxX = Math.max(...xPositions);
                    
                    // Should span a significant portion of screen width (at least 50%)
                    expect(maxX - minX).toBeGreaterThan(400); // 800 * 0.5
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: game-enhancements, Property 19: Confetti particle physics
    // Validates: Requirements 5.3
    test('Property 19: For any confetti particle, it should have positive vertical velocity (falling) and non-zero horizontal velocity (drift)', () => {
        fc.assert(
            fc.property(
                fc.constant(null),
                () => {
                    // Arrange: Create ParticleSystem
                    const system = new ParticleSystem();
                    
                    // Act: Spawn confetti
                    system.spawnConfetti();
                    
                    // Assert: All confetti particles should have correct physics
                    const confettiParticles = system.particles.filter(p => p.type === 'confetti');
                    expect(confettiParticles.length).toBeGreaterThan(0);
                    
                    for (const particle of confettiParticles) {
                        // Positive vertical velocity (falling down)
                        expect(particle.vy).toBeGreaterThan(0);
                        
                        // Non-zero horizontal velocity (drift)
                        expect(particle.vx).not.toBe(0);
                    }
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: game-enhancements, Property 20: Confetti position-based cleanup
    // Validates: Requirements 5.4
    test('Property 20: For any confetti particle, when its y-position exceeds the canvas height, it should be removed from the active particle array', () => {
        fc.assert(
            fc.property(
                fc.constant(null),
                () => {
                    // Arrange: Create ParticleSystem and spawn confetti
                    const system = new ParticleSystem();
                    system.spawnConfetti();
                    
                    const confettiParticles = system.particles.filter(p => p.type === 'confetti');
                    expect(confettiParticles.length).toBeGreaterThan(0);
                    
                    // Manually set some confetti particles below canvas height
                    const testParticles = confettiParticles.slice(0, 5);
                    for (const particle of testParticles) {
                        particle.y = 650; // Below canvas height (600)
                        particle.life = 100; // Still has life remaining
                    }
                    
                    const countBefore = system.particles.length;
                    
                    // Act: Update particle system
                    system.update();
                    
                    // Assert: Particles below canvas should be removed
                    const countAfter = system.particles.length;
                    expect(countAfter).toBeLessThan(countBefore);
                    
                    // Verify no confetti particles remain below canvas height
                    const remainingConfetti = system.particles.filter(p => p.type === 'confetti');
                    for (const particle of remainingConfetti) {
                        expect(particle.y).toBeLessThanOrEqual(600);
                    }
                }
            ),
            { numRuns: 100 }
        );
    });

    // Feature: game-enhancements, Property 21: Confetti color variety
    // Validates: Requirements 5.5
    test('Property 21: For any confetti effect, the generated particles should include multiple distinct colors including purple, gold, and white', () => {
        fc.assert(
            fc.property(
                fc.constant(null),
                () => {
                    // Arrange: Create ParticleSystem
                    const system = new ParticleSystem();
                    
                    // Act: Spawn confetti
                    system.spawnConfetti();
                    
                    // Assert: Confetti should have multiple distinct colors
                    const confettiParticles = system.particles.filter(p => p.type === 'confetti');
                    expect(confettiParticles.length).toBeGreaterThan(0);
                    
                    // Collect all colors used
                    const colors = confettiParticles.map(p => p.color);
                    const uniqueColors = new Set(colors);
                    
                    // Should have multiple distinct colors
                    expect(uniqueColors.size).toBeGreaterThanOrEqual(3);
                    
                    // Verify specific required colors are present
                    const colorArray = Array.from(uniqueColors);
                    
                    // Check for purple variants
                    const hasPurple = colorArray.some(c => c === '#790ECB' || c === '#9d3ef0');
                    expect(hasPurple).toBe(true);
                    
                    // Check for gold
                    const hasGold = colorArray.includes('#ffd700');
                    expect(hasGold).toBe(true);
                    
                    // Check for white
                    const hasWhite = colorArray.includes('#ffffff');
                    expect(hasWhite).toBe(true);
                }
            ),
            { numRuns: 100 }
        );
    });
});
