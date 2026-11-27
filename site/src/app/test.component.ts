import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-test',
  standalone: true,
  imports: [CommonModule],
  template: `<button (click)="test()">Test</button>`
})
export class TestComponent {
  test() { console.log('test'); }
}
