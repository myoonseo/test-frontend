# 백엔드 응답 → 화면 알림(MatSnackBar)으로 풀스택 통신 확인하기

## 목표

이메일/비밀번호를 입력하고 버튼을 누르면:

1. 프론트(Angular)가 백엔드(NestJS)로 데이터를 보내고
2. 백엔드가 만든 **응답 메시지**를 받아서
3. Angular가 **화면 알림(MatSnackBar)** 으로 띄운다.

> 화면에 뜨는 문자열이 프론트에 하드코딩된 게 아니라 **서버가 응답으로 보내준 것**이므로,
> **알림이 뜬다 = 백엔드까지 갔다 왔다**가 눈으로 증명된다.

---

## 현재 상태의 문제

백엔드는 이미 메시지를 반환하고 있다.

```ts
// server/src/auth/auth.controller.ts
return { success: true, message: '로그인 데이터를 받았어요!' };
```

하지만 프론트가 응답을 받고도 **그냥 버리는** 중이다.

```ts
// real-auth.service.ts (현재)
await firstValueFrom(this.http.post<ApiResult>('/api/login', credentials));
// ↑ await만 하고 res를 안 받음 → message가 사라짐
```

→ 이 message를 **버리지 말고 컴포넌트까지 끌어올린 뒤 알림으로 표시**하면 된다.

---

## 데이터가 거꾸로 올라오는 길 (수정할 3개 층)

```
auth.controller.ts          이미 message 반환 (수정 없음)
        ▲
real-auth.service.ts        ① 응답 message를 받아서 return        ← 수정
mock-auth.service.ts        ① Mock도 메시지 return                 ← 수정
        ▲
auth.service.ts (추상)       ② 계약의 반환 타입 변경 (void → string) ← 수정
        ▲
login.ts / register.ts      ③ 받은 message로 MatSnackBar 알림      ← 수정
```

---

## 수정 내용

### ① 서비스가 메시지를 돌려주게 — `real-auth.service.ts`

```ts
async login(credentials: UserLogin): Promise<string> {
  const res = await firstValueFrom(
    this.http.post<ApiResult>('/api/login', credentials),
  );
  localStorage.setItem(this.STORAGE_KEY, 'mock-token');
  this._isAuthenticated.set(true);
  return res.message;   // ← 백엔드가 준 메시지를 위로 전달
}

async register(request: RegisterRequest): Promise<string> {
  const res = await firstValueFrom(
    this.http.post<ApiResult>('/api/register', request),
  );
  return res.message;
}
```

### ② 추상 계약의 반환 타입 변경 — `auth.service.ts` ⭐ DIP 포인트

```ts
abstract login(credentials: UserLogin): Promise<string>;   // void → string
abstract register(request: RegisterRequest): Promise<string>;
```

> **DIP 연관:** 계약(`AuthService`)의 반환 타입을 바꾸면, 그 계약을 구현하는 **모든** 클래스
> (`RealAuthService`, `MockAuthService`)가 반드시 메시지를 반환하도록 컴파일러가 강제한다.
> "계약을 바꾸면 모든 구현이 따라야 한다" — 추상화에 기댄 설계의 안전장치.

### ① Mock도 계약을 지켜야 함 — `mock-auth.service.ts`

```ts
async login(credentials: UserLogin): Promise<string> {
  const ok = credentials.email === this.MOCK_USER.email
          && credentials.password === this.MOCK_USER.password;
  if (!ok) throw new Error('INVALID_CREDENTIALS');
  localStorage.setItem(this.STORAGE_KEY, 'mock-token');
  this._isAuthenticated.set(true);
  return '가짜 로그인 성공!';   // Mock은 자체 메시지 반환 (서버 없음)
}

async register(request: RegisterRequest): Promise<string> {
  return '가짜 회원가입 성공!';
}
```

### ③ 컴포넌트가 알림 띄우기 — `login.ts`

```ts
import { MatSnackBar } from '@angular/material/snack-bar';

export class Login {
  private snackBar = inject(MatSnackBar);   // 서비스이므로 imports 배열엔 추가하지 않음

  async onSubmit() {
    if (this.loginForm.invalid) { this.loginForm.markAllAsTouched(); return; }
    this.loginError.set('');
    try {
      const message = await this.auth.login(this.loginForm.getRawValue());
      this.snackBar.open(message, '확인', { duration: 3000 });   // ← 화면 알림
      this.router.navigateByUrl('/dashboard', { replaceUrl: true });
    } catch {
      this.loginError.set('이메일 또는 비밀번호가 올바르지 않습니다.');
    }
  }
}
```

`register.ts`도 동일 패턴:

```ts
const message = await this.auth.register({ username, email, password });
this.snackBar.open(message, '확인', { duration: 3000 });
this.router.navigateByUrl('/login');
```

---

## MatSnackBar 사전 준비

- `@angular/material/snack-bar`의 `MatSnackBar`는 **서비스**다 → `inject()`로 주입,
  컴포넌트 `imports` 배열에는 넣지 않는다.
- 애니메이션 동작을 위해 `app.config.ts`에 애니메이션 프로바이더가 필요할 수 있다.
  (없으면 "synthetic listener" 런타임 에러 가능)

```ts
// app.config.ts
import { provideAnimations } from '@angular/platform-browser/animations';

providers: [
  ...,
  provideAnimations(),
]
```

> 실제 필요 여부는 Angular Material 버전에 따라 다르므로, 구현 시 설치/설정 상태를 확인 후 적용한다.

---

## 테스트 방법

1. 두 서버 실행
   - 백엔드: `cd C:\Users\yoonseo\project\server` → `npm run start:dev`
   - 프론트: `cd C:\Users\yoonseo\project` → `npm start`
2. `app.config.ts`가 `RealAuthService`로 설정돼 있는지 확인.
3. 브라우저 `http://localhost:4200`에서 로그인 시도.
4. 확인 포인트:
   - **화면**: 백엔드가 만든 메시지가 토스트 알림으로 뜸
   - **백엔드 터미널**: `[로그인 요청] { email, password }` 출력
   - **브라우저 F12 Network**: `login` 요청 Status `200`

### 통신 왕복을 더 확실히 보고 싶다면 (선택)

백엔드 메시지에 내가 친 이메일을 되돌려주도록 바꾸면, **입력값이 알림에 그대로 돌아오는** 것이 보인다.

```ts
// server/src/auth/auth.controller.ts
return { success: true, message: `서버 응답 ✅ 받은 이메일: ${body.email}` };
```

---

## Mock vs Real — 알림으로 보는 차이

| 모드 | 알림에 뜨는 메시지 출처 | 백엔드 터미널 |
|---|---|---|
| **Mock** | 프론트 코드 안의 문자열(`'가짜 로그인 성공!'`) | 안 찍힘 (요청 안 감) |
| **Real** | **백엔드 응답**(`res.message`) | 찍힘 (요청 도달) |

> `app.config.ts`의 `useClass` 한 줄만 바꿔 두 모드를 비교하면,
> "알림 문자열이 어디서 왔는가"로 풀스택 통신 여부를 구분할 수 있다.
