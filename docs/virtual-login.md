# 가상 로그인 (Virtual Login) 설계 문서

> 백엔드 없이 서비스 내 가상 로직으로 로그인을 처리하고, 인증 가드로 `/dashboard`를 보호하며, 로그아웃까지 지원하는 기능.

## 1. 목적

백엔드 API가 아직 없는 상태에서 인증 플로우 전체(입력 → 검증 → 판정 → 성공/실패 분기 → 화면 전환 → 접근 제어 → 로그아웃)를 프런트엔드만으로 동작하게 한다. 추후 실제 백엔드가 준비되면 `AuthService`의 가상 판정 로직만 `HttpClient` 호출로 교체하면 된다.

## 2. 책임 분리 (Layered Responsibility)

기존 프로젝트의 책임 분리 원칙을 그대로 따른다.

| 계층 | 파일 | 책임 |
|------|------|------|
| **컴포넌트** | `login/login.ts` | 흐름 제어 · 라우팅 · 실패 메시지 표시 |
| **컴포넌트** | `dashboard/dashboard.ts` | 로그아웃 흐름 제어 · 라우팅 |
| **서비스** | `core/auth/auth.service.ts` | 로그인 성공/실패 판정 · 인증 상태 · 세션 유지 |
| **가드** | `core/auth/auth.guard.ts` | 대시보드 접근 제어 (문지기) |
| **검증 규칙** | `shared/validation/auth.validators.ts` | "어떤 입력을 유효하다고 볼 것인가" |
| **모델** | `core/auth/auth.model.ts` | 요청 데이터 형태 정의 (`Credentials`, `RegisterRequest`) |

## 3. 동작 흐름

### 3.1 로그인

```
사용자 입력
   │
   ▼
[Login.onSubmit()]  ── 폼 invalid? ──> markAllAsTouched() 후 중단
   │ (valid)
   ▼
[AuthService.login(credentials)]
   │
   ├─ 고정 계정과 일치 ──> 토큰 저장 + isAuthenticated = true
   │                         │
   │                         ▼
   │              /dashboard 로 이동 (replaceUrl: true)
   │
   └─ 불일치 ──> throw Error('INVALID_CREDENTIALS')
                        │
                        ▼
              [Login catch] loginError 메시지 표시
```

> `replaceUrl: true`로 히스토리의 로그인 항목을 덮어써, 로그인 성공 후 **뒤로가기로 로그인 화면에 돌아오지 않도록** 한다.

### 3.2 대시보드 접근 (인증 가드)

```
/dashboard 진입 시도
   │
   ▼
[authGuard]  ── isAuthenticated() ? ──┐
   │ (false)                          │ (true)
   ▼                                  ▼
/login 으로 리다이렉트              대시보드 표시
(createUrlTree)
```

### 3.3 로그아웃

```
[로그아웃 버튼 클릭]
   │
   ▼
[AuthService.logout()]  ── 토큰 제거 + isAuthenticated = false
   │
   ▼
/login 으로 이동 (replaceUrl: true)
```

## 4. 가상 판정 기준

백엔드를 대체하는 **고정 테스트 계정**과 입력값을 대조한다.

| 항목 | 값 |
|------|-----|
| 이메일 | `test@test.com` |
| 비밀번호 | `test1234` |

> 이 값은 폼 검증 규칙(이메일 형식 + 비밀번호 6자 이상)을 통과하도록 정했다. 일치하면 성공, 아니면 실패로 처리한다.

## 5. 인증 상태와 세션 유지

`AuthService`가 로그인 여부를 signal로 보관·노출하며, `localStorage` 토큰으로 새로고침에도 상태를 유지한다.

```typescript
private readonly STORAGE_KEY = 'auth_token';

// 저장된 토큰 유무로 초기화 → 새로고침해도 로그인 유지
private readonly _isAuthenticated = signal(this.hasToken());
readonly isAuthenticated = this._isAuthenticated.asReadonly();

private hasToken(): boolean {
  return localStorage.getItem(this.STORAGE_KEY) !== null;
}
```

- **로그인 성공**: `localStorage`에 가짜 토큰 저장 + `isAuthenticated = true`
- **로그아웃**: 토큰 제거 + `isAuthenticated = false`
- **새로고침**: 서비스 생성 시 토큰 유무로 상태를 복원 → 로그인 유지
- `isAuthenticated` signal은 **가드**가 접근 제어에 사용하며, 헤더 로그인 상태 표시 등에도 재사용 가능

## 6. 인증 가드 (문지기)

`/dashboard`를 보호하는 함수형 가드(`CanActivateFn`).

```typescript
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isAuthenticated()) {
    return true;
  }
  return router.createUrlTree(['/login']); // 미인증: 로그인으로 리다이렉트
};
```

라우트에 `canActivate`로 연결한다.

```typescript
{ path: 'dashboard', component: Dashboard, canActivate: [authGuard] }
```

## 7. 변경/생성 파일

| 파일 | 변경 내용 |
|------|-----------|
| `core/auth/auth.service.ts` | 고정 계정 판정, `isAuthenticated` signal, `localStorage` 세션 유지, `logout()` |
| `core/auth/auth.guard.ts` (신규) | 대시보드 접근 제어 가드 |
| `core/auth/auth.model.ts` | `Credentials`, `RegisterRequest` 인터페이스 분리 |
| `login/login.ts` | `try/catch` 실패 처리, `loginError` signal, `/dashboard` 이동(`replaceUrl`) |
| `login/login.html` | 로그인 실패 메시지 영역 추가 |
| `login/login.scss` | `.login-error` 스타일 추가 |
| `dashboard/` (신규) | `main/`을 이름 변경 — 로그인 성공 후 도착 화면 + 로그아웃 버튼 |
| `dashboard/dashboard.ts` | `logout()` — 인증 해제 후 `/login` 이동 |
| `app.routes.ts` | `main` → `dashboard` 라우트, `authGuard` 적용 |

## 8. 동작 확인 (수동 테스트)

| 시나리오 | 입력/조작 | 기대 결과 |
|----------|-----------|-----------|
| ✅ 로그인 성공 | `test@test.com` / `test1234` | `/dashboard`로 전환, "로그인 성공" 화면 |
| ❌ 로그인 실패 | 일치하지 않는 값 | 폼 아래 "이메일 또는 비밀번호가 올바르지 않습니다." 표시 |
| ⚠️ 입력 검증 실패 | 빈 값 / 잘못된 이메일 / 짧은 비밀번호 | 각 필드 검증 에러 표시, 제출 차단 |
| 🔙 로그인 후 뒤로가기 | 로그인 성공 후 브라우저 뒤로가기 | 로그인 화면으로 돌아가지 않음 (`replaceUrl`) |
| 🚧 미인증 직접 접근 | 로그아웃 상태로 URL에 `/dashboard` 입력 | 가드가 차단 → `/login`으로 리다이렉트 |
| 🔄 새로고침 유지 | 대시보드에서 새로고침(F5) | 로그인 유지, 가드 통과 |
| 🚪 로그아웃 | 대시보드에서 로그아웃 버튼 | `/login`으로 이동, 이후 `/dashboard` 재접근 시 가드가 차단 |

## 9. 한계 및 다음 단계

- **가상 계정 하드코딩**: 단일 고정 계정만 지원. 실제 사용자 관리는 백엔드 연동 또는 로컬 가입 계정(localStorage) 연동으로 확장 가능.
- **토큰 검증 없음**: `localStorage`에 토큰 키 존재 여부만 확인하며, 만료·위변조 검증은 하지 않는다. 실제 구현 시 JWT 검증으로 교체.
- **게스트 가드 미적용**: 이미 로그인한 사용자가 `/login`에 직접 접근하는 것은 막지 않는다. 필요 시 `/login`에 "인증 시 `/dashboard`로 리다이렉트"하는 가드 추가 가능.
- **백엔드 교체 지점**: `AuthService.login()`의 가상 판정부를 `firstValueFrom(this.http.post('/api/login', credentials))`로 교체.
