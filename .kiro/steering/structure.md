# Project Structure

## Directory Layout

```
/
├── .kiro/                    # Kiro configuration and steering files
│   └── steering/             # AI assistant guidance documents
├── .vscode/                  # VS Code workspace settings
├── static/                   # Static assets served by Flask
│   ├── game.js              # Main game logic and rendering
│   └── kiro-logo.png        # Player sprite image
├── templates/               # Flask HTML templates
│   └── index.html           # Main game page
├── app.py                   # Flask backend server
└── requirements.txt         # Python dependencies
```

## File Responsibilities

### app.py
- Flask application setup and configuration
- API route handlers for scores and statistics
- In-memory data storage management
- CORS configuration for development

### static/game.js
- Game loop and state management
- Player physics (gravity, jumping, collision)
- Obstacle generation and movement
- Canvas rendering (player, obstacles, UI)
- Input handling (keyboard/mouse)
- API integration for score persistence

### templates/index.html
- Canvas element setup
- Basic page styling (dark theme, purple accents)
- Statistics display UI
- Script loading

### static/kiro-logo.png
- Player character sprite
- Used as the "bird" in the Flappy Bird mechanic

## Architecture Patterns

- **MVC-like separation**: Flask handles data/API (Model/Controller), Canvas handles view
- **Game loop pattern**: requestAnimationFrame for smooth 60 FPS rendering
- **State machine**: Game states (start, playing, gameOver) control behavior
- **RESTful API**: Standard HTTP methods for score operations
