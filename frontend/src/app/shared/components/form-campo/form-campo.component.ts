import { Component, input } from '@angular/core';
import type { FormControl } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { IonInput } from '@ionic/angular';

/** Campo de texto (ion-input) com rótulo, dica e erro. Use: <app-form-campo label="Nome" [control]="form.controls.nome" /> */
@Component({
  selector: 'app-form-campo',
  imports: [ReactiveFormsModule, IonInput],
  template: `
    <ion-input
      [label]="label()"
      labelPlacement="stacked"
      fill="outline"
      [type]="$any(type())"
      [formControl]="control()"
      [placeholder]="placeholder()"
      [inputmode]="$any(inputmode() ?? undefined)"
      [autocomplete]="$any(autocomplete() ?? 'off')"
      [helperText]="dica()"
      [errorText]="mensagemErro()"
      [class.ion-invalid]="mostrarErro()"
      [class.ion-touched]="mostrarErro()"
    />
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
export class FormCampoComponent {
  label = input.required<string>();
  control = input.required<FormControl>();
  type = input<string>('text');
  placeholder = input<string>('');
  dica = input<string>('');
  inputmode = input<string | null>(null);
  autocomplete = input<string | null>('off');

  mostrarErro(): boolean {
    const c = this.control();
    return c.invalid && (c.touched || c.dirty);
  }

  mensagemErro(): string {
    const erros = this.control().errors;
    if (!erros) return '';
    if (typeof erros['servidor'] === 'string') return erros['servidor'];
    if (erros['required']) return 'Preencha este campo.';
    if (erros['min']) return 'Use um número maior que zero.';
    if (erros['pattern']) return 'Use só números.';
    if (erros['minlength']) return `Use pelo menos ${erros['minlength'].requiredLength} caracteres.`;
    return 'Valor inválido.';
  }
}
