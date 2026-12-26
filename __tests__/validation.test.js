import {
  validateChildName,
  validateConfirmPassword,
  validateEmail,
  validateLoginForm,
  validatePassword,
  validateRegisterForm,
} from '../src/utils/validation';

describe('form validation', () => {
  test('requires valid child name', () => {
    expect(validateChildName('')).not.toBe('');
    expect(validateChildName('A')).not.toBe('');
    expect(validateChildName('Maya')).toBe('');
  });

  test('validates email format', () => {
    expect(validateEmail('')).not.toBe('');
    expect(validateEmail('not-an-email')).not.toBe('');
    expect(validateEmail('parent@example.com')).toBe('');
  });

  test('enforces minimum password length of 6', () => {
    expect(validatePassword('12345')).not.toBe('');
    expect(validatePassword('123456')).toBe('');
  });

  test('requires matching confirm password', () => {
    expect(validateConfirmPassword('abcdef', 'abcdeg')).not.toBe('');
    expect(validateConfirmPassword('abcdef', 'abcdef')).toBe('');
  });

  test('validates full login and register forms', () => {
    expect(validateLoginForm({ email: 'bad', password: '123' }).isValid).toBe(false);
    expect(validateLoginForm({ email: 'ok@example.com', password: 'secret' }).isValid).toBe(true);

    expect(
      validateRegisterForm({
        childName: 'Leo',
        email: 'parent@example.com',
        password: 'password1',
        confirmPassword: 'password1',
      }).isValid
    ).toBe(true);
  });
});
