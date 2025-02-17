import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

// NgZorro Imports
import { NzMessageService } from 'ng-zorro-antd/message';
import { ZORRO_MODULES } from '@/app/ng-zorro.module';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    ...ZORRO_MODULES
  ]
})
export class RegisterComponent implements OnInit {
  registerForm!: FormGroup;

  isLoading = false;
  passwordVisible = false;
  agreeTerms = false;
  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private message: NzMessageService
  ) {
   
  }

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/']);
    }

     this.registerForm = this.fb.group({
      username: ['', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(20)
      ]],
      email: ['', [
        Validators.required,
        Validators.email
      ]],
      password: ['', [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
      ]],
      invite_code: [''],
      agree: [this.agreeTerms, [Validators.requiredTrue]]
    });
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      this.isLoading = true;
      const { agree, ...registrationData } = this.registerForm.value;
      
      this.authService.register(registrationData).subscribe({
        next: () => {
          this.message.success('Registration successful! Please sign in.');
          this.router.navigate(['/auth/login']);
        },
        error: (error) => {
          this.isLoading = false;
          this.message.error(error.message || 'Registration failed. Please try again.');
        }
      });
    } else {
      Object.values(this.registerForm.controls).forEach(control => {
        if (control.invalid) {
          control.markAsTouched();
          control.updateValueAndValidity({ onlySelf: true });
        }
      });
    }
  }

  registerWithGoogle(): void {
    this.isLoading = true;
    this.authService.loginWithGoogle().subscribe({
      next: () => {
        this.message.success('Successfully registered with Google');
        this.router.navigate(['/']);
      },
      error: (error) => {
        this.isLoading = false;
        this.message.error('Failed to register with Google. Please try again.');
      }
    });
  }

  registerWithGithub(): void {
    this.isLoading = true;
    this.authService.loginWithGithub().subscribe({
      next: () => {
        this.message.success('Successfully registered with GitHub');
        this.router.navigate(['/']);
      },
      error: (error) => {
        this.isLoading = false;
        this.message.error('Failed to register with GitHub. Please try again.');
      }
    });
  }

  get usernameControl() {
    return this.registerForm.get('username');
  }

  get emailControl() {
    return this.registerForm.get('email');
  }

  get passwordControl() {
    return this.registerForm.get('password');
  }

  get inviteCodeControl() {
    return this.registerForm.get('invite_code');
  }
}
