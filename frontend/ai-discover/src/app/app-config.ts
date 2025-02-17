import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';

import { NZ_I18N, en_US, provideNzI18n } from 'ng-zorro-antd/i18n';
import { NzMessageModule } from 'ng-zorro-antd/message';
import { NzNotificationModule } from 'ng-zorro-antd/notification';
import { NzModalModule } from 'ng-zorro-antd/modal';

import { AuthInterceptor } from './core/interceptors/auth.interceptor';
import { ApiInterceptor } from './core/interceptors/api.interceptor';
import { registerLocaleData } from '@angular/common';
import en from '@angular/common/locales/en';
import { FormsModule } from '@angular/forms';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideStore } from '@ngrx/store';
import { reducers } from './store';
import { EffectsModule } from '@ngrx/effects';
import { AuthEffects } from './store/effects/auth.effects';
import { ProfileEffects } from './store/effects/profile.effects';
import { AuthService } from './core/services/auth.service';
import { ProfileService } from './profile/services/profile.service';

registerLocaleData(en);

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(
      withInterceptors([
        ApiInterceptor,  
        AuthInterceptor
      ])
    ),
    importProvidersFrom(
      NzMessageModule, 
      NzNotificationModule, 
      NzModalModule,
      FormsModule,
      EffectsModule.forRoot([AuthEffects, ProfileEffects])
    ),
    provideStore(reducers),
    AuthService,
    ProfileService,
    provideAnimations(),
    { provide: NZ_I18N, useValue: en_US },
    provideNzI18n(en_US),
    provideAnimationsAsync()
  ]
};