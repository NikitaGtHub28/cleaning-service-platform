import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../api.js';
import { useAction } from '../hooks.js';
import { Field, FormError } from '../components/ui.jsx';

export default function AuthPage({ mode, onSuccess }) {
  const location = useLocation();
  const isLogin = mode === 'login';
  const [values, setValues] = useState({
    name: '',
    email: '',
    password: '',
    role: 'client',
    companyName: '',
  });
  const action = useAction();

  function change(field, value) {
    setValues({ ...values, [field]: value });
    action.clearError();
  }

  function submit(event) {
    event.preventDefault();
    const email = values.email.trim();
    const send = isLogin
      ? () => api.login(email, values.password)
      : () =>
          api.register({
            ...values,
            email,
            name: values.name.trim(),
            companyName: values.companyName.trim(),
          });
    action.run(send, (data) => onSuccess(data, mode));
  }

  return (
    <section className="auth-card">
      <h1>{isLogin ? 'Вход' : 'Регистрация'}</h1>
      <form onSubmit={submit} className="auth-form">
        {!isLogin && (
          <>
            <Field label="Имя">
              <input
                autoComplete="name"
                value={values.name}
                onChange={(e) => change('name', e.target.value)}
                required
              />
            </Field>
            <Field label="Тип аккаунта">
              <select
                aria-label="Тип аккаунта"
                value={values.role}
                onChange={(e) => change('role', e.target.value)}
              >
                <option value="client">Клиент</option>
                <option value="company">Представитель компании</option>
              </select>
            </Field>
            {values.role === 'company' && (
              <Field label="Название компании">
                <input
                  autoComplete="organization"
                  value={values.companyName}
                  onChange={(e) => change('companyName', e.target.value)}
                  required
                />
              </Field>
            )}
          </>
        )}
        <Field label="Email">
          <input
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(e) => change('email', e.target.value)}
            required
          />
        </Field>
        <Field label="Пароль">
          <input
            type="password"
            minLength={isLogin ? undefined : 8}
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            value={values.password}
            onChange={(e) => change('password', e.target.value)}
            required
          />
        </Field>
        <FormError message={action.error} />
        <button className="btn btn-primary btn-full" type="submit" disabled={action.pending}>
          {isLogin ? 'Войти' : 'Создать аккаунт'}
        </button>
      </form>
      <div className="auth-switch">
        {isLogin ? (
          <>
            Нет аккаунта?{' '}
            <Link className="text-button" to="/register" state={location.state}>
              Зарегистрироваться
            </Link>
          </>
        ) : (
          <>
            Уже есть аккаунт?{' '}
            <Link className="text-button" to="/login" state={location.state}>
              Войти
            </Link>
          </>
        )}
      </div>
    </section>
  );
}
