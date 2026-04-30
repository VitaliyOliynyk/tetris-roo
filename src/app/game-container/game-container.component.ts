import { Component } from '@angular/core';
import { GameBoardComponent } from '../game-board/game-board.component';
import { ScorePanelComponent } from '../score-panel/score-panel.component';

@Component({
  selector: 'app-game-container',
  imports: [GameBoardComponent, ScorePanelComponent],
  templateUrl: './game-container.component.html',
  styleUrl: './game-container.component.scss'
})
export class GameContainerComponent {
}
