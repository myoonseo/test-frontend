# Reactive Forms 로그인 입력값 검증 설계

## 목표

사용자가 입력한 **이메일 형식**과 **비밀번호**를 프론트엔드에서 1차 검증한다.

- 이메일 형식이 아니면 입력창에 **빨간색 에러 메시지** 표시
- 비밀번호 필수 입력 및 길이 검증
- 검증을 통과해야 로그인 버튼 활성화

---

## 전체 설계 구조

Reactive Forms의 핵심은 **폼 상태를 TS 컴포넌트에서 정의하고, HTML은 그것을 바인딩만 하는 것**이다.

| 계층 | 역할 |
|------|------|
| `login.ts` | `FormGroup` 정의 + 검증 규칙(Validators) 선언 |
| `login.html` | 폼과 입력창 바인딩 + 에러 메시지 표시 |
| `Validators` | 이메일 형식 / 필수값 등 검증 로직 제공 |

---

## 1단계 — 컴포넌트에서 폼 정의 (`login.ts`)

```typescript
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,          // ← 추가
    RouterLink, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule,
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private fb = inject(FormBuilder);

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],          // 필수 + 이메일 형식
    password: ['', [Validators.required, Validators.minLength(6)]], // 필수 + 최소 6자
  });

  get email() { return this.loginForm.controls.email; }
  get password() { return this.loginForm.controls.password; }

  onSubmit() {
    if (this.loginForm.invalid) return;
    // 검증 통과 시 처리 (라우팅 등)
  }
}
```

### 설계 포인트

- `Validators.email` → 이메일 형식 자동 검증 (정규식 직접 작성 불필요)
- `Validators.required` → 필수 입력 검증
- `get email()` 게터는 HTML에서 에러 상태를 짧게 참조하기 위한 장치

---

## 2단계 — HTML에서 바인딩 + 에러 메시지 (`login.html`)

```html
<form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
  <mat-card-content>
    <mat-form-field appearance="outline" class="full-width">
      <mat-label>이메일</mat-label>
      <input matInput type="email" formControlName="email" placeholder="example@email.com" />

      <!-- 필수 사항: 형식 안 맞으면 빨간 에러 메시지 -->
      @if (email.hasError('required') && email.touched) {
        <mat-error>이메일을 입력해주세요.</mat-error>
      }
      @if (email.hasError('email')) {
        <mat-error>이메일 형식이 올바르지 않습니다.</mat-error>
      }
    </mat-form-field>

    <mat-form-field appearance="outline" class="full-width">
      <mat-label>비밀번호</mat-label>
      <input matInput type="password" formControlName="password" />

      @if (password.hasError('required') && password.touched) {
        <mat-error>비밀번호를 입력해주세요.</mat-error>
      }
      @if (password.hasError('minlength')) {
        <mat-error>비밀번호는 6자 이상이어야 합니다.</mat-error>
      }
    </mat-form-field>
  </mat-card-content>

  <mat-card-actions class="auth-actions">
    <button mat-flat-button color="primary" class="full-width"
            [disabled]="loginForm.invalid" type="submit">로그인</button>
    <a mat-button routerLink="/register" class="full-width">회원가입</a>
  </mat-card-actions>
</form>
```

### 설계 포인트

- `<mat-error>`는 Angular Material이 **자동으로 빨간색**으로 표시 → 별도 CSS 불필요
- `.touched` 조건으로 사용자가 입력창을 건드린 뒤에만 에러 표시 (처음부터 빨갛게 뜨지 않게)
- 버튼은 `[disabled]="loginForm.invalid"`로 폼 전체가 유효할 때만 활성화
- `minlength` 에러 키는 소문자임에 주의 (`minLength` 아님)

---

## 검증 흐름 요약

```
사용자 입력 → FormControl 값 변경 → Validators 자동 실행
   → 유효하면 errors = null
   → 안 맞으면 errors = { email: true } 같은 객체 생성
   → HTML의 @if (hasError(...))가 감지 → <mat-error> 표시
```

---

## 주요 Validators 참고

| Validator | 용도 | 에러 키 |
|-----------|------|---------|
| `Validators.required` | 필수 입력 | `required` |
| `Validators.email` | 이메일 형식 | `email` |
| `Validators.minLength(n)` | 최소 길이 | `minlength` |
| `Validators.maxLength(n)` | 최대 길이 | `maxlength` |
| `Validators.pattern(regex)` | 정규식 패턴 | `pattern` |

---

## 적용 대상 파일

- `src/app/login/login.ts`
- `src/app/login/login.html`
- 회원가입(`src/app/register/`)도 동일 패턴으로 확장 가능

---

# SRP를 준수한 구조 (실제 적용)

위 기본 설계를 한 단계 발전시켜, 각 책임을 별도 모듈로 분리해 **단일 책임 원칙(SRP)**을 준수하도록 구현했다.

> SRP = "하나의 모듈은 하나의 변경 이유만 가져야 한다."

## 디렉터리 구조

```
src/app/
├── core/auth/
│   └── auth.service.ts          # [통신] 서버와 주고받기만 담당
├── shared/validation/
│   ├── auth.validators.ts       # [검증 규칙] 무엇을 유효하다고 볼지
│   └── validation-messages.ts   # [메시지 매핑] 에러를 어떤 문구로 보여줄지
├── login/
│   ├── login.ts                 # [조립+흐름] 폼 조립 후 서비스에 위임
│   └── login.html               # [표현] 보여주기만
└── register/
    ├── register.ts              # 동일 검증 규칙 재사용
    └── register.html
```

## 책임 분리 표

| 변경 이유 | 바뀌는 파일 | 다른 파일 영향 |
|-----------|------------|---------------|
| 검증 정책 변경 (예: 비번 8자) | `auth.validators.ts` | 없음 |
| 에러 문구 변경 | `validation-messages.ts` | 없음 |
| 로그인 API 연동 | `auth.service.ts` | 없음 |
| 화면 디자인 변경 | `*.html` | 없음 |

→ 하나의 변경 이유는 하나의 파일만 건드린다.

## 1. 검증 규칙 — `shared/validation/auth.validators.ts`

```typescript
import { AbstractControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';

export const EMAIL_VALIDATORS = [Validators.required, Validators.email];
export const PASSWORD_VALIDATORS = [Validators.required, Validators.minLength(6)];

/** 같은 폼 그룹 내 다른 컨트롤과 값이 일치하는지 검증 (비밀번호 확인용) */
export function matchValidator(siblingKey: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const sibling = control.parent?.get(siblingKey);
    if (!sibling) return null;
    return control.value === sibling.value ? null : { passwordMismatch: true };
  };
}
```

## 2. 에러 메시지 매핑 — `shared/validation/validation-messages.ts`

```typescript
import { AbstractControl } from '@angular/forms';

type MessageFactory = (error?: any) => string;

const VALIDATION_MESSAGES: Record<string, MessageFactory> = {
  required: () => '필수 입력 항목입니다.',
  email: () => '이메일 형식이 올바르지 않습니다.',
  minlength: (e) => `${e.requiredLength}자 이상 입력해주세요.`,
  passwordMismatch: () => '비밀번호가 일치하지 않습니다.',
};

/** 컨트롤의 첫 번째 에러를 메시지로 변환 (에러 없으면 빈 문자열) */
export function resolveError(control: AbstractControl | null): string {
  if (!control || !control.errors) return '';
  const firstKey = Object.keys(control.errors)[0];
  const factory = VALIDATION_MESSAGES[firstKey];
  return factory ? factory(control.errors[firstKey]) : '입력값이 올바르지 않습니다.';
}
```

## 3. 인증 통신 — `core/auth/auth.service.ts`

```typescript
import { Injectable } from '@angular/core';

export interface Credentials {
  email: string;
  password: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  // 현재는 스텁. 실제 구현 시 HttpClient로 교체한다.
  async login(credentials: Credentials): Promise<void> {
    // TODO: return firstValueFrom(this.http.post('/api/login', credentials));
    console.log('login 요청', credentials.email);
  }

  async register(credentials: Credentials): Promise<void> {
    // TODO: return firstValueFrom(this.http.post('/api/register', credentials));
    console.log('register 요청', credentials.email);
  }
}
```

## 4. 폼 조립 + 흐름 제어 — `login/login.ts`

```typescript
export class Login {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  // 검증 규칙은 shared 모듈에서 가져와 조립만 한다.
  loginForm = this.fb.nonNullable.group({
    email: ['', EMAIL_VALIDATORS],
    password: ['', PASSWORD_VALIDATORS],
  });

  // 에러 메시지 매핑 책임은 shared 모듈에 위임.
  errorMessage(control: AbstractControl | null): string {
    return resolveError(control);
  }

  // 통신은 서비스에 위임하고 컴포넌트는 라우팅만 담당.
  async onSubmit(): Promise<void> {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    await this.auth.login(this.loginForm.getRawValue());
    this.router.navigateByUrl('/main');
  }
}
```

## 5. 표현 — `login/login.html`

```html
<form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
  <mat-form-field appearance="outline" class="full-width">
    <mat-label>이메일</mat-label>
    <input matInput type="email" formControlName="email" placeholder="example@email.com" />
    <mat-error>{{ errorMessage(loginForm.controls.email) }}</mat-error>
  </mat-form-field>
  <!-- 비밀번호 필드 동일 패턴 -->
</form>
```

> `<mat-error>`는 컨트롤이 invalid + touched일 때만 Material이 자동으로 빨간색으로 표시하므로 별도 `@if`가 필요 없다.

## SRP가 실제로 드러나는 이점

- **검증 규칙 재사용**: `EMAIL_VALIDATORS` / `PASSWORD_VALIDATORS`를 login·register가 그대로 공유 (중복 제거)
- **에러 메시지 단일 소스**: 모든 폼이 `validation-messages.ts` 한 곳의 문구를 사용
- **교차 검증 분리**: 비밀번호 확인은 `matchValidator('password')`로, 컴포넌트는 폼 조립만 함

## 검증 결과

- `tsc --noEmit` 타입 체크 통과
- `ng build` 빌드 성공 (템플릿 타입 검증 포함)
- 컴포넌트가 `Router`/`AuthService`를 주입하게 되어, 기존 spec 2개에 `provideRouter([])` 추가
