import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { NzMessageService } from 'ng-zorro-antd/message';
import { ProfileService } from '../../services/profile.service';
import { selectCurrentUser } from '../../../store/selectors/auth.selectors';
import { AppState } from '../../../store';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
})
export class SettingsComponent implements OnInit {
  settingsForm: FormGroup;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private profileService: ProfileService,
    private message: NzMessageService,
    private store: Store<AppState>
  ) {
    this.settingsForm = this.fb.group({
      username: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      bio: [''],
      enterprise_company: ['']
    });
  }

  ngOnInit(): void {
    // Load user data from store
    this.store.select(selectCurrentUser).subscribe(user => {
      if (user) {
        this.settingsForm.patchValue({
          username: user.username,
          email: user.email,
          bio: user.bio,
          enterprise_company: user.enterprise_company
        });
      }
    });
  }

  async onSubmit(): Promise<void> {
    if (this.settingsForm.valid) {
      this.isLoading = true;
      try {
        await this.profileService.updateProfile(this.settingsForm.value).toPromise();
        this.message.success('Profile updated successfully');
      } catch (error) {
        this.message.error('Failed to update profile');
        console.error('Error updating profile:', error);
      } finally {
        this.isLoading = false;
      }
    }
  }
}
