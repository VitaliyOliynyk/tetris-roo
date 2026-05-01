import { Injectable } from '@angular/core';
import { BehaviorSubject, interval, Subscription } from 'rxjs';

export interface Tetromino {
  shape: number[][];
  type: string;
  color: string;
}

export interface Position {
  row: number;
  col: number;
}

@Injectable({
  providedIn: 'root'
})
export class GameService {
  private readonly BOARD_WIDTH = 10;
  private readonly BOARD_HEIGHT = 20;
  private readonly TICK_INTERVAL_BASE = 1000; // ms
  private readonly LINES_PER_LEVEL = 10;

  private board: number[][] = [];
  private currentTetromino: Tetromino | null = null;
  private currentPosition: Position = { row: 0, col: 0 };
  private nextTetromino: Tetromino | null = null;
  private gameOver = false;
  private paused = false;
  private score = 0;
  private level = 1;
  private linesCleared = 0;

  private tickSubscription: Subscription | null = null;

  private boardState = new BehaviorSubject<number[][]>(this.emptyBoard());
  private scoreState = new BehaviorSubject<number>(this.score);
  private levelState = new BehaviorSubject<number>(this.level);
  private linesClearedState = new BehaviorSubject<number>(this.linesCleared);
  private gameOverState = new BehaviorSubject<boolean>(this.gameOver);
  private pausedState = new BehaviorSubject<boolean>(this.paused);
  private nextTetrominoState = new BehaviorSubject<Tetromino | null>(this.nextTetromino);

  readonly board$ = this.boardState.asObservable();
  readonly score$ = this.scoreState.asObservable();
  readonly level$ = this.levelState.asObservable();
  readonly linesCleared$ = this.linesClearedState.asObservable();
  readonly gameOver$ = this.gameOverState.asObservable();
  readonly paused$ = this.pausedState.asObservable();
  readonly nextTetromino$ = this.nextTetrominoState.asObservable();

  private readonly TETROMINOES: Record<string, Tetromino> = {
    I: {
      shape: [
        [0, 0, 0, 0],
        [1, 1, 1, 1],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
      ],
      type: 'I',
      color: '#00ffff' // cyan
    },
    O: {
      shape: [
        [2, 2],
        [2, 2]
      ],
      type: 'O',
      color: '#ffff00' // yellow
    },
    T: {
      shape: [
        [0, 3, 0],
        [3, 3, 3],
        [0, 0, 0]
      ],
      type: 'T',
      color: '#800080' // purple
    },
    S: {
      shape: [
        [0, 4, 4],
        [4, 4, 0],
        [0, 0, 0]
      ],
      type: 'S',
      color: '#008000' // green
    },
    Z: {
      shape: [
        [5, 5, 0],
        [0, 5, 5],
        [0, 0, 0]
      ],
      type: 'Z',
      color: '#ff0000' // red
    },
    J: {
      shape: [
        [6, 0, 0],
        [6, 6, 6],
        [0, 0, 0]
      ],
      type: 'J',
      color: '#0000ff' // blue
    },
    L: {
      shape: [
        [0, 0, 7],
        [7, 7, 7],
        [0, 0, 0]
      ],
      type: 'L',
      color: '#ffa500' // orange
    }
  };

  constructor() {
    this.initBoard();
    this.spawnNextTetromino();
    this.spawnTetromino();
  }

  private initBoard(): void {
    this.board = this.emptyBoard();
  }

  private emptyBoard(): number[][] {
    return Array.from({ length: this.BOARD_HEIGHT }, () =>
      Array(this.BOARD_WIDTH).fill(0)
    );
  }

  private spawnNextTetromino(): void {
    const types = Object.keys(this.TETROMINOES);
    const randomType = types[Math.floor(Math.random() * types.length)];
    this.nextTetromino = { ...this.TETROMINOES[randomType] };
    this.nextTetrominoState.next(this.nextTetromino);
  }

  private spawnTetromino(): void {
    if (this.nextTetromino) {
      this.currentTetromino = { ...this.nextTetromino };
      // Adjust shape for I and O which have different sizes
      this.currentPosition = { row: 0, col: Math.floor((this.BOARD_WIDTH - this.currentTetromino.shape[0].length) / 2) };
      this.spawnNextTetromino();
    } else {
      this.spawnNextTetromino();
      this.spawnTetromino();
    }

    // Check if the spawn position is already occupied (game over)
    if (this.checkCollision(this.currentTetromino, this.currentPosition)) {
      this.gameOver = true;
      this.gameOverState.next(this.gameOver);
      this.stopTick();
    }
  }

  private checkCollision(tetromino: Tetromino | null, pos: Position): boolean {
    if (!tetromino) return false;
    const shape = tetromino.shape;
    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col] !== 0) {
          const boardRow = pos.row + row;
          const boardCol = pos.col + col;
          // Check bounds
          if (
            boardRow < 0 ||
            boardRow >= this.BOARD_HEIGHT ||
            boardCol < 0 ||
            boardCol >= this.BOARD_WIDTH ||
            this.board[boardRow][boardCol] !== 0
          ) {
            return true;
          }
        }
      }
    }
    return false;
  }

  private lockTetromino(): void {
    if (!this.currentTetromino) return;
    const shape = this.currentTetromino.shape;
    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col] !== 0) {
          const boardRow = this.currentPosition.row + row;
          const boardCol = this.currentPosition.col + col;
          if (boardRow >= 0 && boardRow < this.BOARD_HEIGHT && boardCol >= 0 && boardCol < this.BOARD_WIDTH) {
            this.board[boardRow][boardCol] = shape[row][col];
          }
        }
      }
    }
    this.clearLines();
    this.spawnTetromino();
  }

  private clearLines(): void {
    let linesClearedThisTurn = 0;
    for (let row = this.BOARD_HEIGHT - 1; row >= 0; row--) {
      if (this.board[row].every(cell => cell !== 0)) {
        // Remove the line
        this.board.splice(row, 1);
        // Add a new empty line at the top
        this.board.unshift(Array(this.BOARD_WIDTH).fill(0));
        linesClearedThisTurn++;
        row++; // Check the same row again because we shifted down
      }
    }
    if (linesClearedThisTurn > 0) {
      this.linesCleared += linesClearedThisTurn;
      this.linesClearedState.next(this.linesCleared);
      // Update score: 40 * (level + 1) for 1 line, 100 * (level + 1) for 2, 300 * (level + 1) for 3, 1200 * (level + 1) for 4
      const lineScores = [0, 40, 100, 300, 1200];
      this.score += lineScores[linesClearedThisTurn] * this.level;
      this.scoreState.next(this.score);
      // Update level every LINES_PER_LEVEL lines
      const newLevel = Math.floor(this.linesCleared / this.LINES_PER_LEVEL) + 1;
      if (newLevel > this.level) {
        this.level = newLevel;
        this.levelState.next(this.level);
        // Adjust tick interval
        this.updateTickInterval();
      }
    }
  }

  private updateTickInterval(): void {
    // Speed up as level increases: interval = base * (0.9 ^ (level-1))
    const intervalMs = Math.max(100, this.TICK_INTERVAL_BASE * Math.pow(0.9, this.level - 1));
    if (this.tickSubscription) {
      this.tickSubscription.unsubscribe();
      this.startTick(intervalMs);
    }
  }

  startTick(intervalMs: number = this.TICK_INTERVAL_BASE): void {
    this.stopTick();
    this.tickSubscription = interval(intervalMs).subscribe(() => {
      this.moveDown();
    });
  }

  private stopTick(): void {
    if (this.tickSubscription) {
      this.tickSubscription.unsubscribe();
      this.tickSubscription = null;
    }
  }

  moveDown(): void {
    if (this.gameOver || this.paused) return;
    const newPos = { row: this.currentPosition.row + 1, col: this.currentPosition.col };
    if (!this.checkCollision(this.currentTetromino, newPos)) {
      this.currentPosition = newPos;
      this.updateBoardState();
    } else {
      this.lockTetromino();
      this.updateBoardState();
    }
  }

  moveLeft(): void {
    if (this.gameOver || this.paused) return;
    const newPos = { row: this.currentPosition.row, col: this.currentPosition.col - 1 };
    if (!this.checkCollision(this.currentTetromino, newPos)) {
      this.currentPosition = newPos;
      this.updateBoardState();
    }
  }

  moveRight(): void {
    if (this.gameOver || this.paused) return;
    const newPos = { row: this.currentPosition.row, col: this.currentPosition.col + 1 };
    if (!this.checkCollision(this.currentTetromino, newPos)) {
      this.currentPosition = newPos;
      this.updateBoardState();
    }
  }

  rotate(): void {
    if (this.gameOver || this.paused || !this.currentTetromino) return;
    // Create a rotated shape (transpose then reverse rows)
    const shape = this.currentTetromino.shape;
    const rotated = shape[0].map((_, colIndex) =>
      shape.map(row => row[colIndex]).reverse()
    );
    const rotatedTetromino: Tetromino = {
      ...this.currentTetromino,
      shape: rotated
    };
    // Check if rotation is valid, if not try to adjust position (simple wall kick)
    if (!this.checkCollision(rotatedTetromino, this.currentPosition)) {
      this.currentTetromino.shape = rotated;
      this.updateBoardState();
    } else {
      // Try to kick left
      const kickLeftPos = { row: this.currentPosition.row, col: this.currentPosition.col - 1 };
      if (!this.checkCollision(rotatedTetromino, kickLeftPos)) {
        this.currentTetromino.shape = rotated;
        this.currentPosition = kickLeftPos;
        this.updateBoardState();
        return;
      }
      // Try to kick right
      const kickRightPos = { row: this.currentPosition.row, col: this.currentPosition.col + 1 };
      if (!this.checkCollision(rotatedTetromino, kickRightPos)) {
        this.currentTetromino.shape = rotated;
        this.currentPosition = kickRightPos;
        this.updateBoardState();
        return;
      }
      // Try to kick up (for I piece)
      const kickUpPos = { row: this.currentPosition.row - 1, col: this.currentPosition.col };
      if (!this.checkCollision(rotatedTetromino, kickUpPos)) {
        this.currentTetromino.shape = rotated;
        this.currentPosition = kickUpPos;
        this.updateBoardState();
        return;
      }
      // Try to kick down
      const kickDownPos = { row: this.currentPosition.row + 1, col: this.currentPosition.col };
      if (!this.checkCollision(rotatedTetromino, kickDownPos)) {
        this.currentTetromino.shape = rotated;
        this.currentPosition = kickDownPos;
        this.updateBoardState();
        return;
      }
      // If none work, rotation is not allowed
    }
  }

  hardDrop(): void {
    if (this.gameOver || this.paused) return;
    let dropDistance = 0;
    while (!this.checkCollision(this.currentTetromino, {
      row: this.currentPosition.row + dropDistance + 1,
      col: this.currentPosition.col
    })) {
      dropDistance++;
    }
    this.currentPosition.row += dropDistance;
    this.lockTetromino();
    this.updateBoardState();
    // Score for hard drop: 2 points per cell dropped
    this.score += dropDistance * 2;
    this.scoreState.next(this.score);
  }

  private updateBoardState(): void {
    // Create a copy of the board with the current tetromino drawn on it
    const boardWithTetromino = this.board.map(row => [...row]);
    if (this.currentTetromino) {
      const shape = this.currentTetromino.shape;
      for (let row = 0; row < shape.length; row++) {
        for (let col = 0; col < shape[row].length; col++) {
          if (shape[row][col] !== 0) {
            const boardRow = this.currentPosition.row + row;
            const boardCol = this.currentPosition.col + col;
            if (boardRow >= 0 && boardRow < this.BOARD_HEIGHT && boardCol >= 0 && boardCol < this.BOARD_WIDTH) {
              boardWithTetromino[boardRow][boardCol] = this.currentTetromino.shape[row][col];
            }
          }
        }
      }
    }
    this.boardState.next(boardWithTetromino);
  }

  startGame(): void {
    this.initBoard();
    this.score = 0;
    this.level = 1;
    this.linesCleared = 0;
    this.gameOver = false;
    this.paused = false;
    this.scoreState.next(this.score);
    this.levelState.next(this.level);
    this.linesClearedState.next(this.linesCleared);
    this.gameOverState.next(this.gameOver);
    this.pausedState.next(this.paused);
    this.spawnNextTetromino();
    this.spawnTetromino();
    this.updateBoardState();
    this.startTick();
  }

  pauseGame(): void {
    this.paused = true;
    this.pausedState.next(true);
    this.stopTick();
  }

  resumeGame(): void {
    if (!this.gameOver) {
      this.paused = false;
      this.pausedState.next(false);
      this.startTick();
    }
  }

  toggle(): void {
    if (this.gameOver) return;
    if (this.paused) {
      this.resumeGame();
    } else {
      this.pauseGame();
    }
  }

  restart(): void {
    if (this.gameOver) {
      this.startGame();
    }
  }
}
