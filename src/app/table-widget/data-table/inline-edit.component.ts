import { Component, EventEmitter, Input, Output, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  selector: 'app-inline-edit',
  imports: [CommonModule],
  template: `
    <span class="inline-edit">
      <input #inputEl type="text" [value]="value" (keydown)="onKey($event)" (blur)="onBlur()" />
    </span>
  `,
  styles: [
    `
      .inline-edit input {
        width: 100%;
        border: 1px solid #ddd;
        padding: 4px;
      }
    `,
  ],
})
export class InlineEditComponent {
  @Input() value = '';
  @Output() save = new EventEmitter<string>();
  @Output() cancel = new EventEmitter<void>();

  @ViewChild('inputEl', { static: true }) inputEl!: ElementRef<HTMLInputElement>;

  ngAfterViewInit() {
    this.inputEl.nativeElement.focus();
    this.inputEl.nativeElement.select();
  }

  onKey(e: KeyboardEvent) {
    if (e.key === 'Enter') {
      e.preventDefault();
      this.save.emit(this.inputEl.nativeElement.value);
    } else if (e.key === 'Tab') {
      // Let tab behavior bubble to allow navigation; still save current
      this.save.emit(this.inputEl.nativeElement.value);
    } else if (e.key === 'Escape') {
      this.cancel.emit();
    }
  }

  onBlur() {
    // blur cancels (per spec)
    this.cancel.emit();
  }
}
