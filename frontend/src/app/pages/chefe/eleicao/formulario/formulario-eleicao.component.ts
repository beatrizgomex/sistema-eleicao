import {
  Component,
  inject,
  signal,
  input,
  output,
  OnInit,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonButton,
  IonSpinner,
} from '@ionic/angular';

import {
  EleicaoService,
  EleicaoRequest,
} from '../../../../core/services/eleicao.service';

import { Turno } from '../../../../core/enums';
import { Eleicao, ErroApi } from '../../../../core/models/models';

@Component({
  selector: 'app-formulario-eleicao',
  templateUrl: './formulario-eleicao.component.html',
  styleUrls: ['./formulario-eleicao.component.scss'],
  imports: [
    FormsModule,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonSpinner,
  ],
})
export class FormularioEleicaoComponent implements OnInit {
  private eleicaoService = inject(EleicaoService);

  readonly Turno = Turno;

  eleicao = input<Eleicao | null>(null);

  salvo = output<void>();
  cancelado = output<void>();

  salvando = signal(false);
  erro = signal('');

  dados: EleicaoRequest = {
    data: '',
    turno: Turno.PRIMEIRO,
    horaAbertura: '',
    horaEncerramento: '',
  };

  ngOnInit() {
    const eleicaoAtual = this.eleicao();

    if (eleicaoAtual) {
      this.dados = {
        data: eleicaoAtual.data,
        turno: eleicaoAtual.turno,
        horaAbertura: eleicaoAtual.horaAbertura,
        horaEncerramento: eleicaoAtual.horaEncerramento,
      };
    }
  }

  salvar() {
    if (this.salvando()) {
      return;
    }

    this.erro.set('');

    if (
      !this.dados.data ||
      !this.dados.turno ||
      !this.dados.horaAbertura ||
      !this.dados.horaEncerramento
    ) {
      this.erro.set('Preencha todos os campos.');
      return;
    }

    this.salvando.set(true);

    const eleicaoAtual = this.eleicao();

    const requisicao = eleicaoAtual
      ? this.eleicaoService.atualizar(eleicaoAtual.id, this.dados)
      : this.eleicaoService.cadastrar(this.dados);

    requisicao.subscribe({
      next: () => {
        this.salvando.set(false);
        this.salvo.emit();
      },
      error: (erro: ErroApi) => {
        this.erro.set(
          erro.mensagem || 'Não foi possível salvar a eleição.'
        );
        this.salvando.set(false);
      },
    });
  }

  cancelar() {
    this.cancelado.emit();
  }
}