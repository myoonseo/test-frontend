import { Injectable, signal } from '@angular/core';
import { AuthService } from './auth.service';
import { UserLogin, RegisterRequest } from './auth.model';

/**
 * 백엔드 없이 가짜로 동작하는 인증 서비스 (개발 초기용).
 * 고정 계정과 비교해 로그인 성공/실패를 흉내 낸다.
 */
@Injectable()
export class MockAuthService extends AuthService {
  // 백엔드를 대체하는 가상 고정 계정.
  private readonly MOCK_USER = { email: 'test@test.com', password: 'test1234' };

  private readonly STORAGE_KEY = 'auth_token';

  private readonly _isAuthenticated = signal(this.hasToken());
  readonly isAuthenticated = this._isAuthenticated.asReadonly();

  async login(credentials: UserLogin): Promise<string> {
    // 가상 판정: 고정 계정과 불일치하면 실패로 throw 한다.
    const ok =
      credentials.email === this.MOCK_USER.email &&
      credentials.password === this.MOCK_USER.password;
    if (!ok) {
      throw new Error('INVALID_CREDENTIALS');
    }
    localStorage.setItem(this.STORAGE_KEY, 'mock-token');
    this._isAuthenticated.set(true);
    return '가짜 로그인 성공!'; // 서버가 없으므로 자체 메시지 반환
  }

  logout(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this._isAuthenticated.set(false);
  }

  private hasToken(): boolean {
    return localStorage.getItem(this.STORAGE_KEY) !== null;
  }

  async register(request: RegisterRequest): Promise<string> {
    console.log('register 요청', request.username);
    return '가짜 회원가입 성공!'; // 서버가 없으므로 자체 메시지 반환
  }
}
