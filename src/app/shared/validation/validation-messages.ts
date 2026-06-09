import { AbstractControl } from '@angular/forms';

/**
 * 검증 에러 키 → 사용자에게 보여줄 메시지 매핑.
 * 책임: "에러를 어떤 문구로 표현할 것인가"만 담당한다. (메시지 매핑)
 *
 * 메시지 문구를 한 곳에서 관리하므로 모든 폼이 동일한 표현을 공유한다.
 */

type MessageFactory = (error?: any) => string;

const VALIDATION_MESSAGES: Record<string, MessageFactory> = {
  required: () => '필수 입력 항목입니다.',
  email: () => '이메일 형식이 올바르지 않습니다.',
  minlength: (e) => `${e.requiredLength}자 이상 입력해주세요.`,
  pattern: () => '영문과 숫자만 사용할 수 있습니다.',
  passwordMismatch: () => '비밀번호가 일치하지 않습니다.',
};

/**
 * 컨트롤의 첫 번째 에러를 사람이 읽을 수 있는 메시지로 변환한다.
 * 에러가 없으면 빈 문자열을 반환한다.
 */
export function resolveError(control: AbstractControl | null): string {
  if (!control || !control.errors) return '';
  const firstKey = Object.keys(control.errors)[0];
  const factory = VALIDATION_MESSAGES[firstKey];
  return factory ? factory(control.errors[firstKey]) : '입력값이 올바르지 않습니다.';
}
