import { Component, input, output } from '@angular/core';
import { IonButton, IonIcon } from '@ionic/angular/standalone';

/** Explica por qué no hay contenido y ofrece una salida. */
@Component({
  selector: 'app-empty-state',
  imports: [IonButton, IonIcon],
  template: `
    <div class="empty">
      <ion-icon [name]="icon()" aria-hidden="true" />
      <h2>{{ title() }}</h2>
      <p>{{ text() }}</p>
      <ion-button (click)="action.emit()">{{ actionLabel() }}</ion-button>
    </div>
  `,
})
export class EmptyStateComponent {
  readonly icon = input.required<string>();
  readonly title = input.required<string>();
  readonly text = input.required<string>();
  readonly actionLabel = input.required<string>();
  readonly action = output<void>();
}
