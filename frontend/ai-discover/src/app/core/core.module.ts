import { NgModule } from '@angular/core';
import { SharedModule } from '../shared/shared.module';
import { HTTP_INTERCEPTORS } from '@angular/common/http';

// Components
import { NavigationComponent } from './components/navigation/navigation.component';

// Services
import { ApiService } from './services/api.service';
import { AuthService } from './services/auth.service';

// Interceptors
import { AuthInterceptor } from './interceptors/auth.interceptor';

// Guards
import { AuthGuard } from './guards/auth.guard';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NgZorroAntdModule } from '../ng-zorro.module';

@NgModule({
  imports: [
    SharedModule,
      CommonModule,
      RouterModule,
      ReactiveFormsModule,
      FormsModule,
      NgZorroAntdModule
  ],
  providers: [
    ApiService,
    AuthService,
    AuthGuard,
  ]
})
export class CoreModule { }
