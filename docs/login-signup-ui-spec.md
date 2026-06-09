# 로그인 / 회원가입 UI 껍데기 (구현 명세)

> Angular Material 로 로그인 / 회원가입 화면의 **UI 껍데기**를 구현한다.
> 인증·검증 등 **비즈니스 로직(TypeScript)은 구현하지 않는다.**
> 화면 이동만 HTML의 `routerLink` 속성으로 연결한다.

---

## 1. 목표

- 이메일 · 비밀번호 입력창과 버튼이 있는 **정적 화면**을 그린다.
- 버튼을 누르면 화면이 전환된다(라우팅). 실제 인증/검증은 다루지 않는다.

## 2. 필수 사항 (제약 조건)

| # | 제약 | 구현 상태 |
|---|------|-----------|
| 1 | **TypeScript 로직 없음** | 컴포넌트 클래스 본문은 비어 있음 (`export class Login {}`). `import`와 `@Component` 메타데이터만 존재. |
| 2 | **HTML / CSS + Material 컴포넌트만 사용** | 화면은 템플릿(HTML) + 스타일(SCSS)로 구성. 화면 이동도 HTML `routerLink` 속성으로 처리. |
| 3 | **지정 컴포넌트 사용** | `mat-card`, `mat-form-field`, `mat-input` 모두 사용. |

## 3. 컴포넌트 생성 방법 (Angular CLI)

모든 컴포넌트는 Angular CLI로 생성한다.

```powershell
npx ng generate component login
npx ng generate component register
npx ng generate component main
```

> `.spec.ts`(테스트) 파일도 함께 생성된다. (생략하려면 `--skip-tests` 옵션 사용)

## 4. 화면 구성

### 4.1 로그인 화면 (`/login`)
- `mat-card` 컨테이너 — 제목 "로그인"
  - `mat-form-field` + `matInput` — 이메일 (`type="email"`)
  - `mat-form-field` + `matInput` — 비밀번호 (`type="password"`)
  - **로그인 버튼** (`mat-flat-button`, `routerLink="/main"`) → 메인 화면으로 이동
  - **회원가입 링크** (`mat-button`, `routerLink="/register"`) → 회원가입 화면으로 이동

### 4.2 회원가입 화면 (`/register`)
- `mat-card` 컨테이너 — 제목 "회원가입"
  - `mat-form-field` + `matInput` — 이메일 (`type="email"`)
  - `mat-form-field` + `matInput` — 비밀번호 (`type="password"`)
  - `mat-form-field` + `matInput` — 비밀번호 확인 (`type="password"`)
  - **회원가입 버튼** (`mat-flat-button`, `routerLink="/login"`) → 로그인 화면으로 이동
  - **로그인 링크** (`mat-button`, `routerLink="/login"`)

### 4.3 메인 화면 (`/main`)
- **"로그인 성공"** 텍스트만 표시 (`<h1>`)

> ※ 입력창은 시각적 요소만 배치하며, 검증 메시지/에러 상태/값 바인딩은 없다.

## 5. 라우팅 (`app.routes.ts`)

| 경로 | 컴포넌트 | 비고 |
|------|----------|------|
| `''` | — | `/login` 으로 리다이렉트 |
| `login` | `Login` | 로그인 화면 |
| `register` | `Register` | 회원가입 화면 |
| `main` | `Main` | "로그인 성공" 화면 |

## 6. 사용한 Angular Material 컴포넌트

- `MatCardModule` — `mat-card`, `mat-card-header`, `mat-card-title`, `mat-card-content`, `mat-card-actions`
- `MatFormFieldModule` — `mat-form-field`, `mat-label`
- `MatInputModule` — `matInput`
- `MatButtonModule` — `mat-flat-button`, `mat-button`

## 7. 화면 전환 흐름

1. `/login` 에서 입력 후 **로그인** 클릭 → `/main` ("로그인 성공")
2. `/login` 에서 **회원가입** 클릭 → `/register`
3. `/register` 에서 입력 후 **회원가입** 클릭 → `/login`

## 8. 범위에서 제외 (하지 않는 것)

- 폼 검증 로직 (`Validators`, `FormGroup`, `ngModel` 바인딩 등)
- 버튼 클릭 이벤트 핸들러 (TypeScript)
- 인증 / API 통신 / 상태 관리
- (입력값이 비어 있어도 버튼을 누르면 화면이 전환됨 — 검증을 하지 않기 때문)

## 9. 레이아웃 / 스타일 (SCSS)

- 카드를 화면 **가운데 정렬** (수직·수평 중앙, `min-height: 100dvh`).
- 카드 최대 폭 `380px`.
- 입력창·버튼은 카드 폭에 맞춰 **full-width**.

## 10. 환경

- Angular `^21.2`
- `@angular/material` `^21.2`, `@angular/cdk` `^21.2`
- Material 테마/타이포그래피는 `src/styles.scss` 에 설정됨

---

## 11. 완료 기준 (Definition of Done)

- [x] 로그인 화면이 `mat-card` / `mat-form-field` / `mat-input` 으로 그려진다.
- [x] 회원가입 화면이 동일 컴포넌트로 그려진다.
- [x] 이메일·비밀번호 입력창과 버튼이 화면에 보인다.
- [x] 컴포넌트 클래스에 로직 코드가 없다 (import/메타데이터 제외).
- [x] 로그인 버튼 → 메인("로그인 성공"), 회원가입 버튼 → 로그인 으로 화면이 전환된다.
- [x] 화면이 가운데 정렬되고 레이아웃이 깨지지 않는다.
