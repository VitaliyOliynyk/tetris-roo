import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameService } from '../game.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-game-board',
  imports: [CommonModule],
  templateUrl: './game-board.component.html',
  styleUrl: './game-board.component.scss'
})
export class GameBoardComponent implements OnInit, OnDestroy {
  board: number[][] = [];
  gameOver = false;
  score = 0;
  level = 1;
  private subscriptions: Subscription[] = [];

  constructor(public gameService: GameService) { }

  ngOnInit(): void {
    this.subscriptions.push(
      this.gameService.board$.subscribe(board => {
        this.board = board;
      })
    );

    this.subscriptions.push(
      this.gameService.gameOver$.subscribe(gameOver => {
        this.gameOver = gameOver;
      })
    );

    this.subscriptions.push(
      this.gameService.score$.subscribe(score => {
        this.score = score;
      })
    );

    this.subscriptions.push(
      this.gameService.level$.subscribe(level => {
        this.level = level;
      })
    );

    this.gameService.startGame();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  getCellClass(value: number): string {
    switch (value) {
      case 1: return 'cell-i';
      case 2: return 'cell-o';
      case 3: return 'cell-t';
      case 4: return 'cell-s';
      case 5: return 'cell-z';
      case 6: return 'cell-j';
      case 7: return 'cell-l';
      default: return 'cell-empty';
    }
  }
}
