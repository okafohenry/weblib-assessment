import { Component, signal } from '@angular/core';
import { TableWidgetComponent } from './table-widget/table-widget.component';

@Component({
  standalone: true,
  selector: 'app-root',
  imports: [TableWidgetComponent],
  templateUrl: './app.html',
  styleUrls: ['./app.scss'],
})
export class App {
  protected readonly title = signal('table-widget');
}
