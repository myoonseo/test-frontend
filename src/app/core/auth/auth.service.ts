import { Signal } from '@angular/core';
import { UserLogin, RegisterRequest } from './auth.model';

/**
 * 인증 서비스 계약(추상 클래스).
 * 책임: "인증을 위해 무엇을 할 수 있는가"만 정의하고, 구현은 하위 클래스에 맡긴다.
 *
 * 이 추상 클래스 자체가 DI 토큰이 된다.
 * - MockAuthService: 백엔드 없이 가짜로 동작 (개발 초기용)
 * - RealAuthService: HttpClient로 실제 백엔드와 통신
 * 어떤 구현을 쓸지는 app.config.ts의 provider에서 결정한다.
 */
export abstract class AuthService {
  /** 현재 인증 상태 (로그인 여부) */
  abstract readonly isAuthenticated: Signal<boolean>;

  /** 로그인 요청 — 백엔드(또는 구현체)가 만든 결과 메시지를 반환한다. */
  abstract login(credentials: UserLogin): Promise<string>;

  /** 로그아웃 */
  abstract logout(): void;

  /** 회원가입 요청 — 결과 메시지를 반환한다. */
  abstract register(request: RegisterRequest): Promise<string>;
}
