import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { NzIconModule } from 'ng-zorro-antd/icon';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    NzMenuModule,
    NzIconModule
  ],
  template: `
    <div class="h-full bg-white border-r border-gray-200">
      <ul nz-menu nzMode="inline" class="h-full">
        <li nz-menu-item nzMatchRouter [routerLink]="['/']">
          <i nz-icon nzType="home"></i>
          <span>Home</span>
        </li>
        
        <li nz-submenu nzTitle="Model Verification" nzIcon="check-circle">
          <ul>
            <li nz-menu-item nzMatchRouter [routerLink]="['/model-verification']">
              <i nz-icon nzType="check"></i>
              <span>Verified Models</span>
            </li>
            <li nz-menu-item nzMatchRouter [routerLink]="['/model-verification/request']">
              <i nz-icon nzType="form"></i>
              <span>Request Verification</span>
            </li>
          </ul>
        </li>

        <!-- Add other menu items here -->
      </ul>
    </div>
  `
})
export class SidebarComponent {}
