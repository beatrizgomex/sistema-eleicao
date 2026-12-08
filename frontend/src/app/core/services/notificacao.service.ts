import { Injectable, inject } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';
import { alertCircleOutline, checkmarkCircleOutline, informationCircleOutline } from 'ionicons/icons';

type Cor = 'danger' | 'warning' | 'success';

const DURACAO_TOAST_MS = 3500;

/**
 * Mensagens rápidas (toast) e alertas com o mesmo visual no app todo.
 * O errorInterceptor usa este serviço para avisar erros de rede, de permissão e de sessão.
 */
@Injectable({ providedIn: 'root' })
export class NotificacaoService {
  private toastController = inject(ToastController);
  private alertController = inject(AlertController);

  /** Evita empilhar o mesmo aviso quando várias requisições falham juntas. */
  private ultimoAviso: { mensagem: string; ate: number } | null = null;

  erro(mensagem: string): Promise<void> {
    return this.toast(mensagem, 'danger', alertCircleOutline);
  }

  aviso(mensagem: string): Promise<void> {
    return this.toast(mensagem, 'warning', informationCircleOutline);
  }

  sucesso(mensagem: string): Promise<void> {
    return this.toast(mensagem, 'success', checkmarkCircleOutline);
  }

  async alerta(titulo: string, mensagem: string): Promise<void> {
    const alerta = await this.alertController.create({ header: titulo, message: mensagem, buttons: ['OK'] });
    await alerta.present();
  }

  private async toast(mensagem: string, cor: Cor, icone: string): Promise<void> {
    const agora = Date.now();
    if (this.ultimoAviso && this.ultimoAviso.mensagem === mensagem && agora < this.ultimoAviso.ate) {
      return;
    }
    this.ultimoAviso = { mensagem, ate: agora + DURACAO_TOAST_MS };

    const toast = await this.toastController.create({
      message: mensagem,
      color: cor,
      icon: icone,
      duration: DURACAO_TOAST_MS,
      position: 'top',
      buttons: [{ text: 'OK', role: 'cancel' }],
    });
    await toast.present();
  }
}
