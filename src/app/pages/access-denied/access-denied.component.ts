import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-access-denied',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="access-denied">
      <h1>Access denied</h1>
      <p>You do not have permission to view this page.</p>
      <a routerLink="/home">Return to home</a>
    </section>
  `,
  styles: [`
    .access-denied {
      padding: 2rem;
      text-align: center;
    }
  `]
})
export class AccessDeniedComponent {}
