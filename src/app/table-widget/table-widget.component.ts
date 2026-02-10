import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FilterBarComponent } from './filter-bar/filter-bar.component';
import { DataTableComponent } from './data-table/data-table.component';

@Component({
  standalone: true,
  selector: 'app-table-widget',
  imports: [CommonModule, FilterBarComponent, DataTableComponent],
  template: `
    <section class="table-widget">
      <app-filter-bar></app-filter-bar>
      <app-data-table></app-data-table>
    </section>
  `,
  styles: [
    `
      .table-widget {
        border: 1px solid #ddd;
        border-radius: 4px;
      }
    `,
  ],
})
export class TableWidgetComponent {}
