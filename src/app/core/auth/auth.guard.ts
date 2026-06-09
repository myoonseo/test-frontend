import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/**
 * 인증 가드(문지기).
 * 책임: 로그인한 사용자만 통과시키고, 미인증이면 로그인 페이지로 돌려보낸다.
 */
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isAuthenticated()) {
    return true;
  }
  // 미인증: 로그인 페이지로 리다이렉트한다.
  return router.createUrlTree(['/login']);
};
