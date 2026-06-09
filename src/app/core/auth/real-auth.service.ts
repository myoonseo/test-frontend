import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';
import { UserLogin, RegisterRequest } from './auth.model';

/** 백엔드 성공 응답 규격 (NestJS가 반환하는 모양) */
interface ApiResult {
  success: boolean;
  message: string;
}

/**
 * HttpClient로 실제 백엔드(NestJS)와 통신하는 인증 서비스.
 * 프록시 설정으로 /api 요청이 http://localhost:3000 으로 전달된다.
 */
@Injectable()
export class RealAuthService extends AuthService {
  private readonly http = inject(HttpClient);

  private readonly STORAGE_KEY = 'auth_token';

  private readonly _isAuthenticated = signal(this.hasToken());
  readonly isAuthenticated = this._isAuthenticated.asReadonly();

  async login(credentials: UserLogin): Promise<string> {
    // 요청 body는 UserLogin 규격으로 강제(파라미터 타입), 응답은 ApiResult 타입으로 받는다.
    const res = await firstValueFrom(
      this.http.post<ApiResult>('/api/login', credentials),
    );
    // 실제 로그인 값(이메일/비밀번호)을 콘솔에 찍는다.
    console.log('[로그인] 보낸 값:', credentials);
    // 성공: 토큰 저장 후 인증 상태를 켠다. (실제 구현 시 서버 발급 토큰으로 교체)
    localStorage.setItem(this.STORAGE_KEY, 'mock-token');
    this._isAuthenticated.set(true);
    return res.message; // 백엔드가 준 메시지를 컴포넌트로 전달
  }

  logout(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this._isAuthenticated.set(false);
  }

  private hasToken(): boolean {
    return localStorage.getItem(this.STORAGE_KEY) !== null;
  }

  async register(request: RegisterRequest): Promise<string> {
    const res = await firstValueFrom(
      this.http.post<ApiResult>('/api/register', request),
    );
    // 실제 회원가입 값(아이디/이메일/비밀번호)을 콘솔에 찍는다.
    console.log('[회원가입] 보낸 값:', request);
    return res.message; // 백엔드가 준 메시지를 컴포넌트로 전달
  }
}
