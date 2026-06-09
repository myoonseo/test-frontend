import { AbstractControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';

/**
 * 인증 폼에서 재사용하는 검증 규칙 모음.
 * 책임: "어떤 입력을 유효하다고 볼 것인가"만 정의한다. (검증 규칙)
 */

export const EMAIL_VALIDATORS = [Validators.required, Validators.email];

export const PASSWORD_VALIDATORS = [Validators.required, Validators.minLength(6)];

// 아이디: 필수 + 4자 이상 + 영문/숫자만 허용
export const USERNAME_VALIDATORS = [
  Validators.required,
  Validators.minLength(4),
  Validators.pattern(/^[a-zA-Z0-9]+$/),
];

/**
 * 같은 폼 그룹 내 다른 컨트롤(siblingKey)과 값이 일치하는지 검증한다.
 * 비밀번호 확인 필드 등 교차 검증에 사용.
 */
export function matchValidator(siblingKey: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const sibling = control.parent?.get(siblingKey);
    if (!sibling) return null;
    return control.value === sibling.value ? null : { passwordMismatch: true };
  };
}
