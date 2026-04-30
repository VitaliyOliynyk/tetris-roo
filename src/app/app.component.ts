import { Component } from '@angular/core';
import { GameContainerComponent } from './game-container/game-container.component';
import { InputService } from './input.service';

@Component({
  selector: 'app-root',
  imports: [GameContainerComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'tetris-roo';
  constructor(private inputService: InputService) { }
}
