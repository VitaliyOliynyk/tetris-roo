import { Injectable, OnDestroy } from '@angular/core';
import { GameService } from './game.service';
import { fromEvent, Subscription } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class InputService implements OnDestroy {
  private keydownSubscription: Subscription | null = null;

  constructor(private gameService: GameService) {
    this.initKeyboardListeners();
  }

  private initKeyboardListeners(): void {
    this.keydownSubscription = fromEvent<KeyboardEvent>(document, 'keydown').subscribe(event => {
      // Prevent default behavior for arrow keys and space to avoid scrolling
      if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', ' '].includes(event.key)) {
        event.preventDefault();
      }

      switch (event.key) {
        case 'ArrowLeft':
          this.gameService.moveLeft();
          break;
        case 'ArrowRight':
          this.gameService.moveRight();
          break;
        case 'ArrowDown':
          this.gameService.moveDown();
          break;
        case 'ArrowUp':
          this.gameService.rotate();
          break;
        case ' ':
          this.gameService.hardDrop();
          break;
        case 'p':
        case 'P':
          this.gameService.toggle();
          break;
        case 'r':
        case 'R':
          this.gameService.restart();
          break;
      }
    });
  }

  ngOnDestroy(): void {
    if (this.keydownSubscription) {
      this.keydownSubscription.unsubscribe();
    }
  }
}