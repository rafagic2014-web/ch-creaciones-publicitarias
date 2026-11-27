import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-seccion-titulo',
  template: `
    <header class="st">
      <p class="st-eyebrow">{{ etiqueta }}</p>
      <h2 class="st-title"><ng-content /></h2>
    </header>
  `,
  styles: `
    .st { margin-bottom: 1.5rem; text-align: center; }
    .st-eyebrow { margin: 0 0 0.35rem; font-size: 0.78rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #a8385f; }
    .st-title { margin: 0; font-size: clamp(1.5rem, 3vw, 2.1rem); }
  `,
})
export class SeccionTitulo {
  @Input() etiqueta = '';
}