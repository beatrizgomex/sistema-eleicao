import { Component, forwardRef, input, signal } from '@angular/core';
import type { ControlValueAccessor } from '@angular/forms';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { IonSelect, IonSelectOption } from '@ionic/angular';

import { CARGO_DESCRICAO, LISTA_CARGOS } from '../../../core/cadastro-tipos';

/**
 * Select de cargo (enum Cargo). Funciona com [formControl] e com [(ngModel)].
 * Com [comTodos]="true" aparece a opção "Todos os cargos" (valor ''), útil em filtros.
 */
@Component({
  selector: 'app-seletor-cargo',
  imports: [IonSelect, IonSelectOption],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => SeletorCargoComponent), multi: true }],
  template: `
    <ion-select
      [label]="label()"
      labelPlacement="stacked"
      fill="outline"
      [placeholder]="comTodos() ? 'Todos os cargos' : 'Escolha um cargo'"
      [value]="valor()"
      [disabled]="desabilitado()"
      [errorText]="erro()"
      [class.ion-invalid]="!!erro()"
      [class.ion-touched]="!!erro()"
      (ionChange)="mudou($event)"
      (ionBlur)="aoTocar()"
    >
      @if (comTodos()) {
        <ion-select-option value="">Todos os cargos</ion-select-option>
      }
      @for (c of cargos; track c) {
        <ion-select-option [value]="c">{{ descricao[c] }}</ion-select-option>
      }
    </ion-select>
  `,
  styles: [
    `
      :host {
        display: block;
        margin-bottom: 20px;
      }
    `,
  ],
})
export class SeletorCargoComponent implements ControlValueAccessor {
  readonly cargos = LISTA_CARGOS;
  readonly descricao = CARGO_DESCRICAO;

  label = input<string>('Cargo');
  comTodos = input<boolean>(false);
  erro = input<string>('');

  valor = signal<string>('');
  desabilitado = signal(false);

  private aoMudar: (v: string) => void = () => {};
  aoTocar: () => void = () => {};

  writeValue(v: string | null): void {
    this.valor.set(v ?? '');
  }
  registerOnChange(fn: (v: string) => void): void {
    this.aoMudar = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.aoTocar = fn;
  }
  setDisabledState(d: boolean): void {
    this.desabilitado.set(d);
  }

  mudou(evento: Event): void {
    const v = ((evento as CustomEvent).detail.value ?? '') as string;
    if (v === this.valor()) return;
    this.valor.set(v);
    this.aoMudar(v);
  }
}
