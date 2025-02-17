import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  FormsModule,
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

// NgZorro Imports
import { NzMessageService } from 'ng-zorro-antd/message';
import { ZORRO_MODULES } from '@/app/ng-zorro.module';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    ...ZORRO_MODULES,
  ],
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  isLoading = false;
  passwordVisible = false;
  rememberMe = false; // Add this line

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private message: NzMessageService
  ) {}

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/']);
    }
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [this.rememberMe],
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.authService.login(this.loginForm.value).subscribe({
        next: () => {
          this.message.success('Login successful!');
          this.router.navigate(['/']);
        },
        error: (error) => {
          this.isLoading = false;
          this.message.error(
            error.message || 'Login failed. Please try again.'
          );
        },
      });
    } else {
      Object.values(this.loginForm.controls).forEach((control) => {
        if (control.invalid) {
          control.markAsTouched();
          control.updateValueAndValidity({ onlySelf: true });
        }
      });
    }
  }

  loginWithGoogle(): void {
    this.isLoading = true;
    this.authService.loginWithGoogle().subscribe({
      next: () => {
        this.message.success('Successfully logged in with Google');
        this.router.navigate(['/']);
      },
      error: (error) => {
        this.isLoading = false;
        this.message.error('Failed to login with Google. Please try again.');
      },
    });
  }

  loginWithGithub(): void {
    this.isLoading = true;
    this.authService.loginWithGithub().subscribe({
      next: () => {
        this.message.success('Successfully logged in with GitHub');
        this.router.navigate(['/']);
      },
      error: (error) => {
        this.isLoading = false;
        this.message.error('Failed to login with GitHub. Please try again.');
      },
    });
  }
}
