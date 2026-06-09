import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import {
  EMAIL_VALIDATORS,
  PASSWORD_VALIDATORS,
  USERNAME_VALIDATORS,
  matchValidator,
} from '../shared/validation/auth.validators';
import { resolveError } from '../shared/validation/validation-messages';
import { AuthService } from '../core/auth/auth.service';

@Component({
  selector: 'app-register',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar); // 화면 알림(토스트) 서비스

  // 폼 조립: 로그인과 동일한 검증 규칙을 재사용한다.
  registerForm = this.fb.nonNullable.group({
    username: ['', USERNAME_VALIDATORS],
    email: ['', EMAIL_VALIDATORS],
    password: ['', PASSWORD_VALIDATORS],
    passwordConfirm: ['', [Validators.required, matchValidator('password')]],
  });

  constructor() {
    // 비밀번호가 바뀌면 확인 필드의 일치 여부를 다시 검증한다.
    this.registerForm.controls.password.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.registerForm.controls.passwordConfirm.updateValueAndValidity());
  }

  errorMessage(control: AbstractControl | null): string {
    return resolveError(control);
  }

  async onSubmit(): Promise<void> {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }
    // 폼 모델 → 전송 모델 변환 (passwordConfirm은 서버로 보내지 않음)
    const { username, email, password } = this.registerForm.getRawValue();
    // 서버(또는 mock)가 준 응답 메시지를 받아 화면 알림으로 띄운다.
    const message = await this.auth.register({ username, email, password });
    this.snackBar.open(message, '확인', { duration: 3000 });
    this.router.navigateByUrl('/login');
  }
}
