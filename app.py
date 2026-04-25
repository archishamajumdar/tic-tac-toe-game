from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import random

app = FastAPI()

# Enable CORS for frontend interaction
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class GameState(BaseModel):
    board: List[str]
    player: Optional[str] = None
    position: Optional[int] = None

class GameResponse(BaseModel):
    board: List[str]
    status: str
    winner: Optional[str] = None

WINNING_COMBINATIONS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], # Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], # Cols
    [0, 4, 8], [2, 4, 6]             # Diagonals
]

def check_winner(board: List[str]):
    for combo in WINNING_COMBINATIONS:
        if board[combo[0]] != "" and board[combo[0]] == board[combo[1]] == board[combo[2]]:
            return board[combo[0]]
    if "" not in board:
        return "draw"
    return None

def minimax(board, depth, is_maximizing):
    winner = check_winner(board)
    if winner == "O": return 10 - depth
    if winner == "X": return depth - 10
    if winner == "draw": return 0

    if is_maximizing:
        best_score = -float('inf')
        for i in range(9):
            if board[i] == "":
                board[i] = "O"
                score = minimax(board, depth + 1, False)
                board[i] = ""
                best_score = max(score, best_score)
        return best_score
    else:
        best_score = float('inf')
        for i in range(9):
            if board[i] == "":
                board[i] = "X"
                score = minimax(board, depth + 1, True)
                board[i] = ""
                best_score = min(score, best_score)
        return best_score

@app.post("/start", response_model=GameResponse)
async def start_game():
    return {
        "board": [""] * 9,
        "status": "continue",
        "winner": None
    }

@app.post("/move", response_model=GameResponse)
async def make_move(state: GameState):
    board = state.board
    player = state.player
    pos = state.position

    if pos is None or pos < 0 or pos > 8 or board[pos] != "":
        raise HTTPException(status_code=400, detail="Invalid move")

    board[pos] = player
    winner = check_winner(board)
    
    status = "continue"
    if winner == "draw":
        status = "draw"
    elif winner:
        status = "win"
    
    return {
        "board": board,
        "status": status,
        "winner": winner if status == "win" else None
    }

@app.post("/ai-move", response_model=GameResponse)
async def ai_move(state: GameState):
    board = state.board
    
    best_score = -float('inf')
    best_move = -1
    
    for i in range(9):
        if board[i] == "":
            board[i] = "O"
            score = minimax(board, 0, False)
            board[i] = ""
            if score > best_score:
                best_score = score
                best_move = i
    
    if best_move != -1:
        board[best_move] = "O"
        
    winner = check_winner(board)
    status = "continue"
    if winner == "draw":
        status = "draw"
    elif winner:
        status = "win"

    return {
        "board": board,
        "status": status,
        "winner": winner if status == "win" else None
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
