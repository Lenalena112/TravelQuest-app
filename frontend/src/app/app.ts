import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './layout/header/header';
import { ServerBanner } from './layout/server-banner/server-banner';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, ServerBanner],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
