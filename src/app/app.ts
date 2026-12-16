import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Assistant } from './components/assistant/assistant';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Assistant],
  templateUrl: './app.html',
})
export class App {}
