import { Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonInputPasswordToggle,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonTitle,
  IonToolbar,
  NavController,
} from '@ionic/angular';
import { alertCircleOutline, checkmarkDoneCircleOutline, informationCircleOutline } from 'ionicons/icons';

import { environment } from '../../../../environments/environment';
import { Perfil } from '../../../core/enums';
import type { UsuarioAtual } from '../../../core/models/auth';
import type { ErroApi } from '../../../core/models/models';
import { NOME_DO_PERFIL } from '../../../core/navegacao/perfis';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [
    ReactiveFormsModule,
    IonButton,
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonInputPasswordToggle,
    IonLabel,
    IonSegment,
    IonSegmentButton,
    IonSpinner,
    IonTitle,
    IonToolbar,
  ],
})
export class LoginPage {
  private auth = inject(AuthService);
  private nav = inject(NavController);
  private fb = inject(FormBuilder);

  /** Tela que o usuário tentou abrir antes do login (vem na URL: /login?voltarPara=...). */
  voltarPara = input<string>();

  readonly icones = { marca: checkmarkDoneCircleOutline, erro: alertCircleOutline, info: informationCircleOutline };

  form = this.fb.nonNullable.group({
    login: ['', [Validators.required]],
    senha: ['', [Validators.required]],
  });

  carregando = signal(false);
  erro = signal('');

  // ----- Modo dev (só em desenvolvimento: npm start) -----
  readonly modoDev = environment.modoDev;
  readonly perfis = Object.values(Perfil);
  perfilDev = signal<Perfil>(Perfil.CHEFE);
  usuarioIdDev = signal(1);

  entrar(): void {
    if (this.carregando()) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.erro.set('');
      return;
    }

    this.carregando.set(true);
    this.erro.set('');
    const { login, senha } = this.form.getRawValue();

    this.auth.login(login, senha).subscribe({
      next: (usuario) => {
        this.carregando.set(false);
        void this.irParaInicio(usuario);
      },
      error: (e: ErroApi) => {
        this.carregando.set(false);
        this.erro.set(e.mensagem);
        if (e.status === 401) {
          this.form.controls.senha.reset();
        }
      },
    });
  }

  async entrarModoDev(): Promise<void> {
    const id = Number(this.usuarioIdDev());
    if (!Number.isInteger(id) || id <= 0) {
      this.erro.set('Informe o id de um usuário (número maior que zero).');
      return;
    }
    this.erro.set('');
    const usuario = await this.auth.entrarModoDev(this.perfilDev(), id);
    await this.irParaInicio(usuario);
  }

  aoEscolherPerfilDev(evento: Event): void {
    const valor = (evento as CustomEvent).detail.value as Perfil;
    if (valor) {
      this.perfilDev.set(valor);
    }
  }

  aoDigitarIdDev(evento: Event): void {
    this.usuarioIdDev.set(Number((evento as CustomEvent).detail.value));
  }

  nomeDoPerfil(perfil: Perfil): string {
    return NOME_DO_PERFIL[perfil];
  }

  /** Rótulo curto para caber no seletor do modo dev. */
  nomeCurto(perfil: Perfil): string {
    return perfil.charAt(0) + perfil.slice(1).toLowerCase();
  }

  campoInvalido(campo: 'login' | 'senha'): boolean {
    const controle = this.form.controls[campo];
    return controle.invalid && controle.touched;
  }

  irParaSobre(): void {
    void this.nav.navigateForward('/sobre');
  }

  /** Cada perfil vai para a sua home. Se veio de uma tela protegida, volta para ela. */
  private async irParaInicio(usuario: UsuarioAtual): Promise<void> {
    const destino = this.destinoSeguro() ?? this.auth.homeDoPerfil(usuario.perfil);
    this.form.reset();
    await this.nav.navigateRoot(destino);
  }

  /** Só aceita caminhos internos do app (evita mandar o usuário para outro site). */
  private destinoSeguro(): string | null {
    const destino = this.voltarPara();
    if (!destino || !destino.startsWith('/') || destino.startsWith('//') || destino.startsWith('/login')) {
      return null;
    }
    return destino;
  }
}
