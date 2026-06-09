/** 로그인 요청 규격 */
export interface UserLogin {
  email: string;
  password: string;
}

/** 회원가입 요청 규격 (백엔드로 전송할 데이터 모양) */
export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}
