# Technology Stack

## Backend

- **Framework**: Flask 3.0.0 (Python web framework)
- **CORS**: flask-cors 4.0.0 for cross-origin requests
- **Data Storage**: In-memory storage (high_scores list) - data resets on server restart
- **API**: RESTful endpoints for score management and statistics

## Frontend

- **Rendering**: HTML5 Canvas API for game graphics
- **JavaScript**: Vanilla JS (no frameworks) for game logic
- **Styling**: Inline CSS with Kiro brand colors

## Common Commands

### Setup
```bash
# Install dependencies
pip install -r requirements.txt
```

### Running the Application
```bash
# Start development server (default port 5000)
python app.py

# Access the game
# Navigate to http://localhost:5000
```

### Development
- Debug mode is enabled by default in app.py
- Server auto-reloads on code changes
- No build step required - static files served directly

## API Endpoints

- `GET /` - Serves the game HTML
- `GET /api/scores` - Returns top 10 high scores
- `POST /api/scores` - Saves a new score (JSON body: `{"score": number}`)
- `GET /api/stats` - Returns game statistics (total games, average score, highest score)
