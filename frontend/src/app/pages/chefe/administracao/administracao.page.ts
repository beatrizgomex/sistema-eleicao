import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';

import { MenuBotaoComponent } from '../../../shared/components/menu-botao/menu-botao.component';

@Component({
  selector: 'app-administracao',
  templateUrl: './administracao.page.html',
  styleUrls: ['./administracao.page.scss'],
  imports: [IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar, MenuBotaoComponent],
})
export class AdministracaoPage {
  private router = inject(Router);

  ir(caminho: string): void {
    this.router.navigateByUrl(caminho);
  }
}
