import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import {
  AlertController,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonMenu,
  IonMenuToggle,
  IonNote,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTitle,
  IonToolbar,
  MenuController,
  NavController,
} from '@ionic/angular';
import { informationCircleOutline, logOutOutline, menuOutline, personCircleOutline } from 'ionicons/icons';
import { filter, map } from 'rxjs';

import type { Perfil } from '../../../core/enums';
import type { ItemMenu } from '../../../core/navegacao/perfis';
import { MAXIMO_DE_ABAS, MENU_POR_PERFIL, NOME_DO_PERFIL, itemAtivo } from '../../../core/navegacao/perfis';
import { AuthService } from '../../../core/services/auth.service';

/**
 * Moldura comum de todas as telas: menu lateral + área das páginas + abas de baixo.
 * Menu e abas mudam conforme o perfil logado (MENU_POR_PERFIL) e somem no login.
 * As telas continuam com o próprio cabeçalho; o layout só envolve o ion-router-outlet.
 */
@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss'],
  imports: [
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonListHeader,
    IonMenu,
    IonMenuToggle,
    IonNote,
    IonRouterOutlet,
    IonTabBar,
    IonTabButton,
    IonTitle,
    IonToolbar,
  ],
})
export class LayoutComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private nav = inject(NavController);
  private menu = inject(MenuController);
  private alertController = inject(AlertController);

  readonly icones = {
    usuario: personCircleOutline,
    sobre: informationCircleOutline,
    sair: logOutOutline,
    menu: menuOutline,
  };

  usuario = this.auth.usuarioAtual;

  private url = toSignal(
    this.router.events.pipe(
      filter((evento): evento is NavigationEnd => evento instanceof NavigationEnd),
      map((evento) => evento.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  /** Itens do menu lateral do perfil logado. */
  itens = computed<ItemMenu[]>(() => {
    const perfil = this.auth.perfil();
    return perfil ? MENU_POR_PERFIL[perfil] : [];
  });

  /** As primeiras opções do menu também viram abas; a última aba abre o menu completo. */
  abas = computed(() => this.itens().slice(0, MAXIMO_DE_ABAS));

  abaAtiva = computed(() => this.abas().find((item) => itemAtivo(item, this.url()))?.rota);

  estaAtivo(item: ItemMenu): boolean {
    return itemAtivo(item, this.url());
  }

  nomeDoPerfil(perfil: Perfil): string {
    return NOME_DO_PERFIL[perfil];
  }

  ir(rota: string): void {
    if (this.url().split(/[?#]/)[0] === rota) {
      return;
    }
    void this.nav.navigateRoot(rota, { animated: false });
  }

  abrirMenu(): void {
    void this.menu.open('principal');
  }

  async sair(): Promise<void> {
    const alerta = await this.alertController.create({
      header: 'Sair do app?',
      message: 'Você vai precisar entrar de novo com login e senha.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Sair', role: 'confirm' },
      ],
    });
    await alerta.present();
    const { role } = await alerta.onDidDismiss();
    if (role === 'confirm') {
      await this.menu.close('principal');
      await this.auth.logout();
    }
  }
}
