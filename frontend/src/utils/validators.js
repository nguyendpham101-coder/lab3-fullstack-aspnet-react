// Quy tắc validate phải khớp với backend (Models/AuthDtos.cs)
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email) {
  const value = email.trim();
  if (!value) return 'Vui lòng nhập email.';
  if (value.length > 254) return 'Email tối đa 254 ký tự.';
  if (!EMAIL_REGEX.test(value)) return 'Email không đúng định dạng.';
  return '';
}

export function validatePassword(password) {
  if (!password) return 'Vui lòng nhập mật khẩu.';
  if (password.length < 8 || password.length > 100) return 'Mật khẩu phải từ 8 đến 100 ký tự.';
  if (!/\p{L}/u.test(password) || !/\d/.test(password)) {
    return 'Mật khẩu phải chứa ít nhất 1 chữ cái và 1 chữ số.';
  }
  return '';
}

export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) return 'Vui lòng nhập lại mật khẩu.';
  if (password !== confirmPassword) return 'Mật khẩu nhập lại không khớp.';
  return '';
}
