import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AbstractControl, FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { EMAIL_VALIDATORS, PASSWORD_VALIDATORS } from '../shared/validation/auth.validators';
import { resolveError } from '../shared/validation/validation-messages';
import { AuthService } from '../core/auth/auth.service';
import { ParallelLogin } from '../core/auth/parallel-login';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private parallelLogin = inject(ParallelLogin); // 3쌍 병렬 로그인 데모용
  private router = inject(Router);
  private snackBar = inject(MatSnackBar); // 화면 알림(토스트) 서비스

  // 폼 조립: 검증 규칙은 shared 모듈에서 가져와 조립만 한다.
  loginForm = this.fb.nonNullable.group({
    email: ['', EMAIL_VALIDATORS],
    password: ['', PASSWORD_VALIDATORS],
  });

  // 로그인 실패 메시지 (폼 검증 에러와 별개로, 서버/판정 실패를 표시한다)
  loginError = signal('');

  // 표현 보조: 에러 메시지 매핑 책임은 shared 모듈에 위임한다.
  errorMessage(control: AbstractControl | null): string {
    return resolveError(control);
  }

  // 흐름 제어: 검증 통과 시 통신은 서비스에 위임하고 라우팅만 담당한다.
  async onSubmit(): Promise<void> {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.loginError.set('');
    try {
      // 서버(또는 mock)가 준 응답 메시지를 받아 화면 알림으로 띄운다.
      const message = await this.auth.login(this.loginForm.getRawValue());
      this.snackBar.open(message, '확인', { duration: 3000 });
      // 히스토리에서 로그인 항목을 덮어써, 뒤로가기로 로그인 화면에 돌아오지 못하게 한다.
      this.router.navigateByUrl('/dashboard', { replaceUrl: true });
    } catch {
      // 로그인 실패: 사용자에게 메시지로 알린다.
      this.loginError.set('이메일 또는 비밀번호가 올바르지 않습니다.');
    }
  }

  // 로그인 폼에 입력한 한 쌍(email/pw)으로 /api/login 을 3번 동시에(forkJoin) 호출하고,
  // [email, pw] 3쌍을 받아 콘솔에 찍는다.
  onParallelLogin(): void {
    // 입력값 검증 통과 후에만 진행 (빈 값/형식 오류 방지)
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    const { email, password } = this.loginForm.getRawValue(); // 입력 한 쌍
    const creds = [
      { email, password },
      { email, password },
      { email, password },
    ];
    this.parallelLogin.loginMany(creds).subscribe({
      next: (pairs) => {
        // pairs = [[email, pw], [email, pw], [email, pw]]
        console.log('[병렬 로그인] [email, pw] 3쌍:', pairs);
        this.snackBar.open(`병렬 로그인 ${pairs.length}쌍 완료`, '확인', { duration: 3000 });
      },
      error: (err) => {
        console.error('[병렬 로그인] 실패:', err);
        this.snackBar.open('병렬 로그인 실패', '확인', { duration: 3000 });
      },
      // 3개 요청이 모두 complete된 직후(=forkJoin이 결과를 발행하고 끝나는 시점) 실행된다.
      complete: () => {
        console.log('[병렬 로그인] forkJoin 완료(complete)!');
      },
    });
  }
}
