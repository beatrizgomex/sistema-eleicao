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

  private dataValida(data: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) {
      return false;
    }

    const dataConvertida = new Date(`${data}T00:00:00Z`);

    return (
      !Number.isNaN(dataConvertida.getTime()) &&
      dataConvertida.toISOString().slice(0, 10) === data
    );
  }

  private horarioEmSegundos(horario: string): number {
    const formatoValido =
      /^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,9})?)?$/;

    if (!formatoValido.test(horario)) {
      return NaN;
    }

    const [horas, minutos, segundos = 0] =
      horario.split(':').map(Number);

    return horas * 3600 + minutos * 60 + segundos;
  }

  private validarFormulario(): boolean {
    if (
      !this.dados.data ||
      !this.dados.turno ||
      !this.dados.horaAbertura ||
      !this.dados.horaEncerramento
    ) {
      this.erro.set('Preencha todos os campos.');
      return false;
    }

    if (!this.dataValida(this.dados.data)) {
      this.erro.set('Informe uma data válida.');
      return false;
    }

    const abertura = this.horarioEmSegundos(
      this.dados.horaAbertura
    );

    const encerramento = this.horarioEmSegundos(
      this.dados.horaEncerramento
    );

    if (
      Number.isNaN(abertura) ||
      Number.isNaN(encerramento)
    ) {
      this.erro.set('Informe horários válidos.');
      return false;
    }

    if (encerramento <= abertura) {
      this.erro.set(
        'O horário de encerramento deve ser posterior ao horário de abertura.'
      );
      return false;
    }

    return true;
  }

  salvar() {
    if (this.salvando()) {
      return;
    }

    this.erro.set('');

    if (!this.validarFormulario()) {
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