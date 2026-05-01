import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameBoardComponent } from '../game-board/game-board.component';
import { ScorePanelComponent } from '../score-panel/score-panel.component';
import { GameService } from '../game.service';
import { Subscription } from 'rxjs';

/**
 * Root game layout container.
 *
 * Holds the board and the sidebar panel. Also renders the pause overlay
 * when the game is paused.
 *
 * Usage:
 *   <app-game-container></app-game-container>
 */
@Component({
  selector: 'app-game-container',
  imports: [CommonModule, GameBoardComponent, ScorePanelComponent],
  templateUrl: './game-container.component.html',
  styleUrl: './game-container.component.scss'
})
export class GameContainerComponent implements OnInit, OnDestroy {
  paused = false;
  private sub: Subscription | null = null;

  constructor(private gameService: GameService) {}

  ngOnInit(): void {
    this.sub = this.gameService.paused$.subscribe(p => {
      this.paused = p;
    });
  }

  ngOnDestroy(): void {
    if (this.sub) {
      this.sub.unsubscribe();
    }
  }
}
