# Implementation Plan

- [ ] 1. Implement ScoreManager with localStorage persistence






  - Create ScoreManager class to handle score persistence using browser localStorage
  - Implement methods: getCurrentScore(), getHighScore(), saveScore(), isNewHighScore(), getScoreHistory()
  - Add localStorage read/write with error handling for unavailable storage
  - Integrate ScoreManager into existing game initialization and game over flow
  - Update UI to display both current score and high score from ScoreManager
  - _Requirements: 1.1, 1.2, 1.3, 1.5_
  - [ ] 1.1 Write property test for score persistence




    - **Property 1: Score persistence with timestamp**
    - **Validates: Requirements 1.1**
  - [ ] 1.2 Write property test for high score update logic


    - **Property 2: High score update correctness**
    - **Validates: Requirements 1.2**
  - [ ] 1.3 Write property test for high score initialization


    - **Property 3: High score initialization**
    - **Validates: Requirements 1.3**
  - [ ] 1.4 Write property test for statistics display


    - **Property 4: Statistics display completeness**
    - **Validates: Requirements 1.5**



- [x] 2. Create ParticleSystem class and core particle management






  - Create ParticleSystem class with particle array and lifecycle management
  - Implement Particle interface/structure with position, velocity, life, size, color, and type
  - Implement update() method to age particles and update positions
  - Implement render() method to draw all active particles on canvas
  - Implement particle cleanup logic to remove expired particles
  - Integrate ParticleSystem into main game loop (update and render calls)
  - _Requirements: 2.1, 2.2, 2.3, 3.3, 3.4, 4.4_
  - [x] 2.1 Write property test for particle lifetime cleanup




    - **Property 7: Particle lifetime cleanup**
    - **Validates: Requirements 2.3, 3.4, 4.4**


- [x] 3. Implement trail particle effects






  - Implement spawnTrail() method in ParticleSystem to create trail particles
  - Configure trail particles: purple colors, 20-30 frame lifetime, slight upward drift
  - Add trail particle spawning in game loop during player movement
  - Implement opacity decay for trail particles over their lifetime
  - _Requirements: 2.1, 2.2, 2.5_


  - [x] 3.1 Write property test for trail particle spawning




    - **Property 5: Trail particle spawning**
    - **Validates: Requirements 2.1**
  - [x] 3.2 Write property test for trail opacity decay




    - **Property 6: Trail particle opacity decay**
    - **Validates: Requirements 2.2**
  - [x] 3.3 Write property test for trail particle colors




    - **Property 8: Trail particle color scheme**
    - **Validates: Requirements 2.5**

- [x] 4. Implement explosion and sparkle particle effects




  - Implement spawnExplosion() method with radial burst pattern (15-25 particles)
  - Configure explosion particles: red/orange colors, outward velocities, gravity affected
  - Trigger explosion effect on collision detection


  - Implement spawnSparkle() method with random trajectories (8-12 particles)
  - Configure sparkle particles: gold/white colors, twinkling opacity effect
  - Trigger sparkle effect when player passes through obstacle gap
  - _Requirements: 3.1, 3.2, 3.3, 3.5, 4.1, 4.2, 4.3, 4.5_
  - [x] 4.1 Write property test for explosion spawning on collision




    - **Property 9: Explosion particle spawning on collision**
    - **Validates: Requirements 3.1**

  - [x] 4.2 Write property test for explosion radial pattern



    - **Property 10: Explosion particle radial pattern**


    - **Validates: Requirements 3.2**

  - [x] 4.3 Write property test for explosion physics

    - **Property 11: Explosion particle physics**
    - **Validates: Requirements 3.3**

  - [x] 4.4 Write property test for explosion colors

    - **Property 12: Explosion particle color scheme**
    - **Validates: Requirements 3.5**

  - [x] 4.5 Write property test for sparkle spawning




    - **Property 13: Sparkle particle spawning on obstacle passage**

    - **Validates: Requirements 4.1**

  - [x] 4.6 Write property test for sparkle pattern

    - **Property 14: Sparkle particle generation pattern**
    - **Validates: Requirements 4.2**

  - [x] 4.7 Write property test for sparkle visual properties


    - **Property 15: Sparkle particle visual properties**
    - **Validates: Requirements 4.3**


  - [x] 4.8 Write property test for sparkle colors


    - **Property 16: Sparkle particle color scheme**
    - **Validates: Requirements 4.5**



- [x] 5. Implement confetti particle effects for new high scores





  - Implement spawnConfetti() method to create screen-wide confetti (50-80 particles)
  - Configure confetti particles: multi-color (purple, gold, white, cyan), gravity, horizontal drift
  - Implement position-based cleanup for confetti (remove when below canvas)
  - Trigger confetti effect when game ends with new high score
  - Integrate confetti trigger with ScoreManager.isNewHighScore() check
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

  - [x] 5.1 Write property test for confetti trigger condition




    - **Property 17: Confetti trigger on new high score**
    - **Validates: Requirements 5.1**
  - [x] 5.2 Write property test for confetti generation pattern




    - **Property 18: Confetti particle generation pattern**
    - **Validates: Requirements 5.2**

  - [x] 5.3 Write property test for confetti physics




    - **Property 19: Confetti particle physics**
    - **Validates: Requirements 5.3**

  - [x] 5.4 Write property test for confetti position cleanup





    - **Property 20: Confetti position-based cleanup**
    - **Validates: Requirements 5.4**


  - [x] 5.5 Write property test for confetti color variety


    - **Property 21: Confetti color variety**
    - **Validates: Requirements 5.5**
