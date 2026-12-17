import { ChangeDetectionStrategy, Component, OnDestroy } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';

/** Custom validator: the value must be the same as another field ("password"). */
export function matchField(otherField: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const other = control.parent?.get(otherField);
    return other && control.value !== other.value ? { mismatch: true } : null;
  };
}

/** Register page — Reactive Form with a custom "passwords match" validator. */
@Component({
  selector: 'app-register',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './register.component.html',
  styleUrl: '../auth-page.scss'
})
export class RegisterComponent implements OnDestroy {
  form: FormGroup;
  hidePassword = true;
  hideConfirm = true;
  loading = false;
  errorMessage = '';
  private sub: Subscription;

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(40)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required, matchField('password')]]
    });
    // check "confirm password" again whenever "password" changes
    this.sub = this.form.get('password')!.valueChanges
      .subscribe(() => this.form.get('confirmPassword')!.updateValueAndValidity());
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  submit(): void {
    this.errorMessage = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    const { name, email, password } = this.form.value;
    this.auth.register(name.trim(), email, password).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.loading = false;
      }
    });
  }
}
