import { Component, afterNextRender, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { Button } from 'primeng/button';
import { Avatar } from 'primeng/avatar';
import { Portal } from './portal';
import { Notifications } from './notifications';
import { focusStep } from './focus';
@Component({
  selector: 'app-root',
  imports: [Button, Avatar, RouterOutlet, Notifications],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  portal = inject(Portal);
  router = inject(Router);
  constructor() {
    afterNextRender(() => this.portal.initialise(new Date()));
  }
  home() {
    this.router.navigateByUrl('/');
  }
  activated() {
    focusStep('[role=heading][aria-level="1"]');
  }
}
