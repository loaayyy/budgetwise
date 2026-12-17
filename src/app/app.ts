import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';

@Component({
  selector: 'app-root',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<router-outlet></router-outlet>`
})
export class App {
  constructor(iconRegistry: MatIconRegistry) {
    // use the rounded Material icons (loaded in index.html)
    iconRegistry.setDefaultFontSetClass('material-icons-round');
  }
}
