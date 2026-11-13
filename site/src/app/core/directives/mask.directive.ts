import { Directive, ElementRef, HostListener, Input } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[appMask]',
  standalone: true
})
export class MaskDirective {
  @Input('appMask') tipo: 'tel' | 'cpf' | 'cnpj' = 'tel';

  constructor(private el: ElementRef<HTMLInputElement>, private ngControl: NgControl) {}

  @HostListener('input', ['$event'])
  onInput(event: Event) {
    const input = this.el.nativeElement;
    let valor = input.value.replace(/\D/g, '');

    if (this.tipo === 'tel') {
      if (valor.length <= 2) valor = `(${valor}`;
      else if (valor.length <= 6) valor = `(${valor.slice(0, 2)}) ${valor.slice(2)}`;
      else if (valor.length <= 10) valor = `(${valor.slice(0, 2)}) ${valor.slice(2, 6)}-${valor.slice(6)}`;
      else valor = `(${valor.slice(0, 2)}) ${valor.slice(2, 7)}-${valor.slice(7, 11)}`;
    } else if (this.tipo === 'cpf') {
      if (valor.length > 3) valor = `${valor.slice(0, 3)}.${valor.slice(3)}`;
      if (valor.length > 7) valor = `${valor.slice(0, 7)}.${valor.slice(7)}`;
      if (valor.length > 11) valor = `${valor.slice(0, 11)}-${valor.slice(11, 13)}`;
    } else if (this.tipo === 'cnpj') {
      if (valor.length > 2) valor = `${valor.slice(0, 2)}.${valor.slice(2)}`;
      if (valor.length > 6) valor = `${valor.slice(0, 6)}.${valor.slice(6)}`;
      if (valor.length > 10) valor = `${valor.slice(0, 10)}/${valor.slice(10)}`;
      if (valor.length > 15) valor = `${valor.slice(0, 15)}-${valor.slice(15, 17)}`;
    }

    input.value = valor.slice(0, this.tipo === 'tel' ? 15 : this.tipo === 'cpf' ? 14 : 18);
    this.ngControl.control?.setValue(valor.slice(0, this.tipo === 'tel' ? 15 : this.tipo === 'cpf' ? 14 : 18));
  }
}
