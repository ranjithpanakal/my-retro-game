# 🎮 Flappy Kiro - Retro Browser Game

A browser-based Flappy Bird clone featuring the Kiro logo as the player character, built during AWS Re:Invent workshop. Navigate through obstacles with simple one-button controls and compete for the highest score!

![Flappy Kiro](static/kiro-logo.png)

## ✨ Features

- **Simple Controls**: Space bar or mouse click to jump
- **Smooth Gameplay**: 60 FPS canvas rendering with physics-based movement
- **Visual Effects**: 
  - Rainbow trail particles following the player
  - Explosion effects on collision
  - Sparkle effects when passing through obstacles
  - Confetti celebration for new high scores
- **Score Tracking**: 
  - Local high score persistence using localStorage
  - Server-side statistics (total games, average score, highest score)
  - Real-time score display
- **Responsive Design**: Dark theme with Kiro brand purple (#790ECB) accents

## 🚀 Quick Start

### Prerequisites

- Python 3.7+
- pip (Python package manager)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/ranjithpanakal/my-retro-game.git
cd my-retro-game
```

2. Install Python dependencies:
```bash
pip install -r requirements.txt
```

3. Run the game:
```bash
python app.py
```

4. Open your browser and navigate to:
```
http://localhost:5000
```

## 🎯 How to Play

1. Press **SPACE** or **click** to make Kiro jump
2. Avoid the purple obstacles
3. Pass through gaps to score points
4. Try to beat your high score!

## 🛠️ Technology Stack

### Backend
- **Flask 3.0.0** - Python web framework
- **flask-cors 4.0.0** - Cross-origin resource sharing
- **RESTful API** - Score management and statistics

### Frontend
- **HTML5 Canvas** - Game rendering
- **Vanilla JavaScript** - Game logic and physics
- **localStorage** - Client-side score persistence

## 📁 Project Structure

```
/
├── static/
│   ├── game.js              # Main game logic, physics, and particle effects
│   ├── game.test.js         # Jest tests for game logic
│   └── kiro-logo.png        # Player sprite
├── templates/
│   └── index.html           # Game HTML page
├── app.py                   # Flask backend server
├── requirements.txt         # Python dependencies
├── package.json             # Node.js dependencies (for testing)
└── jest.config.js           # Jest configuration
```

## 🎨 Game Features

### Particle System
- **Trail Particles**: Rainbow-colored particles follow the player
- **Explosion Effects**: Red/orange burst on collision
- **Sparkle Effects**: Gold/white sparkles when scoring
- **Confetti**: Multi-colored celebration for new high scores

### Score Management
- **Local Storage**: Persistent high scores across sessions
- **Server API**: Centralized statistics tracking
- **History**: Maintains last 100 game scores

### Physics
- Gravity-based movement
- Smooth jumping mechanics
- Collision detection with obstacles
- Player rotation based on velocity

## 🔌 API Endpoints

- `GET /` - Serves the game HTML
- `GET /api/scores` - Returns top 10 high scores
- `POST /api/scores` - Saves a new score
- `GET /api/stats` - Returns game statistics

## 🧪 Testing

Run the Jest tests:
```bash
npm test
```

## 🎨 Customization

The game uses Kiro brand colors defined in the styling:
- **Primary Purple**: `#790ECB`
- **Light Purple**: `#9d3ef0`
- **Dark Background**: `#1a1a1a`

Modify these in `static/game.js` and `templates/index.html` to customize the look.

## 📝 License

Built as part of AWS Re:Invent workshop. Feel free to use and modify!

## 🙏 Acknowledgments

- Built with Kiro AI assistant
- Inspired by the classic Flappy Bird game
- Created during AWS Re:Invent workshop

---

**Enjoy the game and happy coding! 🚀**
