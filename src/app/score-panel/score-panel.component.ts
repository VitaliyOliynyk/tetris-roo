import { Component, OnInit, OnDestroy } from '@angular/core';
import { GameService } from '../game.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-score-panel',
  templateUrl: './score-panel.component.html',
  styleUrl: './score-panel.component.scss'
})
export class ScorePanelComponent implements OnInit, OnDestroy {
  score: number = 0;
  level: number = 1;
  linesCleared: number = 0;
  private subscriptions: Subscription[] = [];

  constructor(private gameService: GameService) { }

  ngOnInit(): void {
    // Subscribe to score
    this.subscriptions.push(
      this.gameService.score$.subscribe(score => {
        this.score = score;
      })
    );

    // Subscribe to level
    this.subscriptions.push(
      this.gameService.level$.subscribe(level => {
        this.level = level;
      })
    );

    // Subscribe to lines cleared
    this.subscriptions.push(
      this.gameService.linesCleared$.subscribe(lines => {
        this.linesCleared = lines;
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }
}
