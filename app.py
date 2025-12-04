from flask import Flask, render_template, jsonify, request
from flask_cors import CORS
import json
from datetime import datetime

app = Flask(__name__)
CORS(app)

# In-memory storage for high scores
high_scores = []

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/scores', methods=['GET'])
def get_scores():
    """Get top 10 high scores"""
    sorted_scores = sorted(high_scores, key=lambda x: x['score'], reverse=True)[:10]
    return jsonify(sorted_scores)

@app.route('/api/scores', methods=['POST'])
def save_score():
    """Save a new score"""
    data = request.json
    score_entry = {
        'score': data.get('score', 0),
        'timestamp': datetime.now().isoformat()
    }
    high_scores.append(score_entry)
    return jsonify({'success': True, 'score': score_entry})

@app.route('/api/stats', methods=['GET'])
def get_stats():
    """Get game statistics"""
    if not high_scores:
        return jsonify({
            'total_games': 0,
            'average_score': 0,
            'highest_score': 0
        })
    
    scores = [s['score'] for s in high_scores]
    return jsonify({
        'total_games': len(high_scores),
        'average_score': sum(scores) / len(scores),
        'highest_score': max(scores)
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)
