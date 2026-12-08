import { Component } from '@angular/core';
import { IonApp } from '@ionic/angular';

import { LayoutComponent } from './shared/components/layout/layout.component';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, LayoutComponent],
})
export class AppComponent {}
