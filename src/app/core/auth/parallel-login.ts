import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { UserLogin } from './auth.model';

/** 백엔드(NestJS) 로그인 응답 규격 */
interface ApiResult {
  success: boolean;
  message: string;
}

/**
 * 여러 개의 [email, password] 쌍을 받아 /api/login 에 "동시에" 요청하고,
 * 모든 응답이 도착하면 결과 배열을 한 번에 발행하는 서비스.
 * (RxJS forkJoin = Promise.all 의 Observable 버전)
 */
@Injectable({
  providedIn: 'root',
})
export class ParallelLogin {
  private readonly http = inject(HttpClient);

  /**
   * 3쌍(혹은 N쌍)을 병렬 로그인하고, 각 [email, password] 쌍을 배열로 반환한다.
   * @param creds [{ email, password }, ...] 형태의 자격증명 배열
   * @returns [[email, password], ...] 형태의 배열 Observable (입력 순서 보존)
   *
   * ⚠️ 비밀번호가 반환값에 평문으로 담긴다 — 과제/학습용 요구사항이라 그대로 두지만,
   *    실제 서비스에서는 비밀번호 대신 토큰/사용자ID를 반환해야 한다.
   */
  loginMany(creds: UserLogin[]): Observable<[string, string][]> {
    // 각 자격증명을 HTTP 요청 Observable 로 바꾼다. (아직 실행 안 됨 — 구독 시 실행)
    const requests = creds.map((c) =>
      this.http.post<ApiResult>('/api/login', c).pipe(
        // API 응답이 오면(=통신 완료) 그 쌍을 [email, password] 튜플로 만든다.
        map((): [string, string] => [c.email, c.password]),
      ),
    );

    // forkJoin: 모든 요청이 "완료"되면 각자의 마지막 값을 모아 배열로 1번 발행한다.
    // 결과 모양 = [[email, pw], [email, pw], [email, pw]]  (입력 순서 그대로)
    // 하나라도 에러나면 전체가 에러로 끝난다(Promise.all 의 fail-fast 와 동일).
    return forkJoin(requests);
  }
}
