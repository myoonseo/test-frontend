import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http';

import { routes } from './app.routes';
import { AuthService } from './core/auth/auth.service';
import { RealAuthService } from './core/auth/real-auth.service';
//import { MockAuthService } from './core/auth/mock-auth.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withFetch()),
    // 인증 구현 교체 지점: 진짜 서비스(RealAuthService)를 주입한다.
    // mock으로 되돌리려면 useClass를 MockAuthService로 바꾼다.
    { provide: AuthService, useClass: RealAuthService }
    //{ provide: AuthService, useClass: MockAuthService }
  ]
};
