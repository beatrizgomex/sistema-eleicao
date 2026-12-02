import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';

@Component({
  selector: 'app-eleitores',
  templateUrl: './eleitores.page.html',
  styleUrls: ['./eleitores.page.scss'],
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule],
})
export class EleitoresPage implements OnInit {
  constructor() {}

  ngOnInit() {}
}
