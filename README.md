# Neo-Toe: Modern Full-Stack Tic Tac Toe

A premium Tic Tac Toe experience built with FastAPI (Python) and modern Vanilla JS/CSS.

## Features
- **Modern UI**: Glassmorphism, neon accents, and smooth animations.
- **Full-Stack Logic**: All game rules and AI calculations handled by a FastAPI backend.
- **Unbeatable AI**: Implements the Minimax algorithm.
- **Interactive**: Sound effects and visual feedback on every move.
- **Responsive**: Works on desktop and mobile.

## How to Run

### 1. Backend (Python)
Ensure you have Python installed. Then, install dependencies and start the server:

```bash
pip install -r requirements.txt
python app.py
```
The server will start at `http://localhost:8000`.

### 2. Frontend
Since it's built with Vanilla HTML/CSS/JS, you can simply open `index.html` in your browser. However, to avoid CORS issues and ensure smooth loading, it's recommended to use a live server (like the VS Code Live Server extension or `python -m http.server 3000`).

## API Endpoints
- `POST /start`: Resets the board.
- `POST /move`: Validates and processes a player move.
- `POST /ai-move`: Calculates and returns the best move for the AI.
