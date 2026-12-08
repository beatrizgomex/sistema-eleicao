import { Component, computed, inject } from '@angular/core';
import {
  IonBackButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { personCircleOutline } from 'ionicons/icons';

import { AuthService } from '../../../core/services/auth.service';

/** Integrantes do grupo, em ordem alfabética (exigido pelo enunciado). */
export const INTEGRANTES: readonly string[] = [
  'Ana Karolyna Bessa',
  'Beatriz Gomes',
  'Caio Contursi',
  'Enzo Paulino',
  'Michael Silva',
];

@Component({
  selector: 'app-integrantes',
  templateUrl: './integrantes.page.html',
  styleUrls: ['./integrantes.page.scss'],
  imports: [
    IonBackButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonTitle,
    IonToolbar,
  ],
})
export class IntegrantesPage {
  private auth = inject(AuthService);

  readonly integrantes = INTEGRANTES;
  readonly iconePessoa = personCircleOutline;

  readonly tecnologias = [
    'Ionic 9 + Angular 22 (componentes standalone)',
    'Capacitor 9 (APK Android e Preferences)',
    'API REST em Java com Spring Boot, Spring Security + JWT e MySQL',
  ];

  /** O botão voltar leva para a home de quem está logado, ou para o login. */
  voltarPara = computed(() => this.auth.homeDoPerfil());
}
