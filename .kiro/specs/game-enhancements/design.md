# Design Document: Game Enhancements

## Overview

This design extends the Flappy Kiro game with two major enhancement categories: persistent score tracking and visual particle effects. The score tracking system will use browser localStorage to maintain player progress across sessions, while the particle system will provide rich visual feedback for game events including flight trails, collisions, successful obstacle passages, and high score achievements.

The implementation will maintain the existing game architecture while adding a particle system manager and localStorage integration. All visual effects will use the Canvas API and integrate seamlessly with the existing 60 FPS game loop.

## Architecture

### High-Level Architecture

The enhancements follow the existing MVC-like pattern:

- **Model Layer (Data)**: 
  - LocalStorage wrapper for persistent score data
  - Particle data structures for effect management
  
- **Controller Layer (Logic)**:
  - ParticleSystem class to manage particle lifecycle
  - ScoreManager class to handle score persistence and high score tracking
  
- **View Layer (Rendering)**:
  - Particle rendering functions integrated into game loop
  - Enhanced UI to display current and high scores

### Component Interaction Flow

```
Game Loop
  ├─> ScoreManager.update() - Check for score changes
  ├─> ParticleSystem.update() - Update all active particles
  ├─> ParticleSystem.render() - Draw all particles
  └─> Game events trigger particle spawning
      ├─> Player movement → Trail particles
      ├─> Collision → Explosion particles
      ├─> Pass obstacle → Sparkle particles
      └─> New high score → Confetti particles
```

## Components and Interfaces

### 1. ScoreManager Class

Manages score persistence and high score tracking using browser localStorage.

```javascript
class ScoreManager {
  constructor()
  getCurrentScore(): number
  getHighScore(): number
  saveScore(score: number): void
  isNewHighScore(score: number): boolean
  getScoreHistory(): Array<{score: number, timestamp: string}>
}
```

**Responsibilities:**
- Read/write to localStorage
- Track current session score
- Maintain high score across sessions
- Store game history with timestamps

### 2. ParticleSystem Class

Manages the lifecycle of all particle effects in the game.

```javascript
class ParticleSystem {
  constructor()
  update(deltaTime: number): void
  render(ctx: CanvasRenderingContext2D): void
  spawnTrail(x: number, y: number): void
  spawnExplosion(x: number, y: number): void
  spawnSparkle(x: number, y: number): void
  spawnConfetti(): void
  clear(): void
}
```

**Responsibilities:**
- Maintain array of active particles
- Update particle positions and properties
- Remove expired particles
- Render all active particles
- Provide spawn methods for different effect types

### 3. Particle Data Structure

```javascript
interface Particle {
  x: number
  y: number
  vx: number  // velocity x
  vy: number  // velocity y
  life: number  // remaining lifetime (0-1)
  maxLife: number  // initial lifetime in frames
  size: number
  color: string
  type: 'trail' | 'explosion' | 'sparkle' | 'confetti'
}
```

## Data Models

### LocalStorage Schema

**Key: `flappyKiroScores`**
```json
{
  "highScore": 42,
  "history": [
    {
      "score": 42,
      "timestamp": "2025-12-04T10:30:00.000Z"
    },
    {
      "score": 35,
      "timestamp": "2025-12-04T10:25:00.000Z"
    }
  ]
}
```

### Particle Effect Specifications

| Effect Type | Count | Lifetime | Colors | Behavior |
|------------|-------|----------|--------|----------|
| Trail | 1-2 per frame | 20-30 frames | Purple (#790ECB, #9d3ef0) | Fade out, slight upward drift |
| Explosion | 15-25 | 30-40 frames | Red/Orange (#ff4444, #ff8844) | Radial burst, gravity affected |
| Sparkle | 8-12 | 25-35 frames | Gold/White (#ffd700, #ffffff) | Random directions, twinkle |
| Confetti | 50-80 | 120-180 frames | Multi-color (purple, gold, white, cyan) | Fall with gravity, horizontal drift |


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Score Management Properties

**Property 1: Score persistence with timestamp**
*For any* game session score, when the session ends, the score should be stored in localStorage with a valid timestamp.
**Validates: Requirements 1.1**

**Property 2: High score update correctness**
*For any* previous high score and new session score, the stored high score should be the maximum of the two values after the session ends.
**Validates: Requirements 1.2**

**Property 3: High score initialization**
*For any* high score value stored in localStorage, when the game initializes, the displayed high score should match the stored value.
**Validates: Requirements 1.3**

**Property 4: Statistics display completeness**
*For any* game state with a current score and high score, the statistics display should contain both values.
**Validates: Requirements 1.5**

### Particle System Properties

**Property 5: Trail particle spawning**
*For any* player position during movement in playing state, trail particles should be generated at or near the player's position.
**Validates: Requirements 2.1**

**Property 6: Trail particle opacity decay**
*For any* trail particle, its opacity should decrease monotonically as its lifetime decreases.
**Validates: Requirements 2.2**

**Property 7: Particle lifetime cleanup**
*For any* particle (trail, explosion, or sparkle), when its remaining lifetime reaches zero, it should be removed from the active particle array.
**Validates: Requirements 2.3, 3.4, 4.4**

**Property 8: Trail particle color scheme**
*For any* trail particle generated, its color should be within the Kiro purple color scheme (#790ECB or #9d3ef0).
**Validates: Requirements 2.5**

**Property 9: Explosion particle spawning on collision**
*For any* collision event between player and obstacle, explosion particles should be spawned at the collision coordinates.
**Validates: Requirements 3.1**

**Property 10: Explosion particle radial pattern**
*For any* explosion effect, multiple particles should be generated with velocity vectors pointing outward from the spawn point.
**Validates: Requirements 3.2**

**Property 11: Explosion particle physics**
*For any* explosion particle, both its velocity magnitude and opacity should decrease over time.
**Validates: Requirements 3.3**

**Property 12: Explosion particle color scheme**
*For any* explosion particle generated, its color should be red or orange (#ff4444 or #ff8844).
**Validates: Requirements 3.5**

**Property 13: Sparkle particle spawning on obstacle passage**
*For any* event where the player passes through an obstacle gap, sparkle particles should be spawned at the player position.
**Validates: Requirements 4.1**

**Property 14: Sparkle particle generation pattern**
*For any* sparkle effect, multiple particles should be generated with varied velocity directions.
**Validates: Requirements 4.2**

**Property 15: Sparkle particle visual properties**
*For any* sparkle particle, it should have bright colors and its opacity should vary over its lifetime to create a twinkling effect.
**Validates: Requirements 4.3**

**Property 16: Sparkle particle color scheme**
*For any* sparkle particle generated, its color should be gold (#ffd700) or white (#ffffff).
**Validates: Requirements 4.5**

**Property 17: Confetti trigger on new high score**
*For any* game session ending, confetti particles should be spawned if and only if the session score exceeds the previous high score.
**Validates: Requirements 5.1**

**Property 18: Confetti particle generation pattern**
*For any* confetti effect, many particles (50+) should be generated with varied colors and horizontal positions across the screen width.
**Validates: Requirements 5.2**

**Property 19: Confetti particle physics**
*For any* confetti particle, it should have positive vertical velocity (falling) and non-zero horizontal velocity (drift).
**Validates: Requirements 5.3**

**Property 20: Confetti position-based cleanup**
*For any* confetti particle, when its y-position exceeds the canvas height, it should be removed from the active particle array.
**Validates: Requirements 5.4**

**Property 21: Confetti color variety**
*For any* confetti effect, the generated particles should include multiple distinct colors including purple, gold, and white.
**Validates: Requirements 5.5**

## Error Handling

### LocalStorage Errors

- **Storage Unavailable**: If localStorage is not available (private browsing, disabled), gracefully degrade to session-only score tracking
- **Quota Exceeded**: Limit score history to most recent 100 entries to prevent storage quota issues
- **Parse Errors**: If stored data is corrupted, reset to default state with empty history

### Particle System Errors

- **Performance Degradation**: Implement particle count limits (max 500 active particles) to prevent performance issues
- **Invalid Particle Data**: Validate particle properties on creation; skip rendering invalid particles
- **Canvas Context Loss**: Handle context loss gracefully by clearing particle system and reinitializing

## Testing Strategy

### Unit Testing

We will use a minimal set of unit tests focused on critical functionality:

**Score Management Tests:**
- Test localStorage read/write operations with mock data
- Test high score comparison logic with edge cases (equal scores, first game)
- Test score history array management (adding, limiting size)

**Particle System Tests:**
- Test particle creation with valid parameters
- Test particle array cleanup (removing expired particles)
- Test particle spawn methods return correct particle types

### Property-Based Testing

We will use **fast-check** (JavaScript property-based testing library) for comprehensive validation of correctness properties.

**Configuration:**
- Each property test MUST run a minimum of 100 iterations
- Each test MUST be tagged with a comment referencing the design document property
- Tag format: `// Feature: game-enhancements, Property {number}: {property_text}`

**Property Test Coverage:**

1. **Score Properties (Properties 1-4)**: Generate random scores, high scores, and localStorage states to verify persistence and display logic
2. **Trail Particle Properties (Properties 5-8)**: Generate random player positions and particle states to verify spawning, aging, and color
3. **Explosion Properties (Properties 9-12)**: Generate random collision events to verify explosion spawning, pattern, physics, and color
4. **Sparkle Properties (Properties 13-16)**: Generate random obstacle passage events to verify sparkle spawning, pattern, and color
5. **Confetti Properties (Properties 17-21)**: Generate random score combinations to verify confetti triggering, generation, physics, and cleanup

**Test Generators:**
- Score generator: integers 0-1000
- Position generator: {x: 0-canvas.width, y: 0-canvas.height}
- Color generator: valid hex color strings
- Particle state generator: valid particle objects with random properties within spec ranges

Each correctness property will be implemented as a single property-based test that validates the universal behavior across many randomly generated inputs.
