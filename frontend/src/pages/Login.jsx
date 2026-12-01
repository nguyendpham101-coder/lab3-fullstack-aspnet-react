import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { parseApiError } from '../services/authService';
import { validateEmail } from '../utils/validators';
import './Style.css';

function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Email vừa đăng ký xong được truyền sang để điền sẵn
  const registeredEmail = location.state?.registeredEmail ?? '';

  const [form, setForm] = useState({ email: registeredEmail, password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Đã đăng nhập thì quay về trang chủ
  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: '' });
  };

  const validate = () => {
    const next = {
      email: validateEmail(form.email),
      password: form.password ? '' : 'Vui lòng nhập mật khẩu.',
    };
    setErrors(next);
    return !Object.values(next).some(Boolean);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    try {
      setSubmitting(true);
      await login(form.email.trim(), form.password);
      navigate('/', { replace: true });
    } catch (error) {
      const { message, fieldErrors } = parseApiError(error);
      setErrors((prev) => ({ ...prev, ...fieldErrors }));
      setServerError(message);
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="auth-card">
        <h1>Đăng nhập</h1>
        <p className="auth-subtitle">Chào mừng bạn quay lại.</p>

        {registeredEmail && !serverError && (
          <div className="auth-alert success" role="status">
            Đăng ký thành công! Hãy đăng nhập bằng tài khoản vừa tạo.
          </div>
        )}
        {serverError && <div className="auth-alert error" role="alert">{serverError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              className={errors.email ? 'invalid' : ''}
              placeholder="ban@example.com"
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="password">Mật khẩu</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={handleChange}
              className={errors.password ? 'invalid' : ''}
            />
            {errors.password && <span className="field-error">{errors.password}</span>}
          </div>

          <button type="submit" className="btn-primary auth-submit" disabled={submitting}>
            {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>

        <p className="auth-switch">
          Chưa có tài khoản? <Link to="/register">Đăng ký ngay</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
