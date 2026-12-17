import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../api.js';
import { useAction } from '../hooks.js';
import { Field, FormError } from '../components/ui.jsx';

export function RegistrationChoice() {
  const location = useLocation();
  return (
    <section className="auth-card">
      <h1>Регистрация</h1>
      <p className="auth-subtitle">Выберите, как вы будете пользоваться сервисом.</p>
      <div className="registration-choices">
        <Link className="registration-choice" to="/register/client" state={location.state}>
          <b>Я клиент</b>
          <span>Найти клининговую компанию и заказать уборку.</span>
        </Link>
        <Link className="registration-choice" to="/register/company" state={location.state}>
          <b>Я представляю компанию</b>
          <span>Разместить услуги и получать заявки от клиентов.</span>
        </Link>
      </div>
      <div className="auth-switch">
        Уже есть аккаунт? <Link className="text-button" to="/login" state={location.state}>Войти</Link>
      </div>
    </section>
  );
}

export default function AuthPage({ mode, accountType = 'client', onSuccess }) {
  const location = useLocation();
  const isLogin = mode === 'login';
  const isCompany = !isLogin && accountType === 'company';
  const [values, setValues] = useState({
    name: '', email: '', password: '',
    companyName: '', companyPhone: '', companyDescription: '',
  });
  const action = useAction();

  function change(field, value) {
    setValues({ ...values, [field]: value });
    action.clearError();
  }

  function submit(event) {
    event.preventDefault();
    const account = { name: values.name.trim(), email: values.email.trim(), password: values.password };
    const send = isLogin
      ? () => api.login(account.email, account.password)
      : isCompany
        ? () => api.registerCompany({
            ...account,
            companyName: values.companyName.trim(),
            companyPhone: values.companyPhone.trim(),
            companyDescription: values.companyDescription.trim(),
          })
        : () => api.registerClient(account);
    action.run(send, (data) => onSuccess(data, mode));
  }

  return (
    <section className="auth-card">
      {!isLogin && <Link className="text-button" to="/register" state={location.state}>← Выбрать тип аккаунта</Link>}
      <h1>{isLogin ? 'Вход' : isCompany ? 'Регистрация компании' : 'Регистрация клиента'}</h1>
      {isCompany && <p className="auth-subtitle">Заполните данные компании. Администратор проверит заявку перед публикацией услуг.</p>}
      <form onSubmit={submit} className="auth-form">
        {!isLogin && (
          <Field label={isCompany ? 'Имя владельца аккаунта' : 'Имя'}>
            <input autoComplete="name" value={values.name} onChange={(e) => change('name', e.target.value)} maxLength={120} required />
          </Field>
        )}
        {isCompany && (
          <>
            <Field label="Название компании">
              <input autoComplete="organization" value={values.companyName} onChange={(e) => change('companyName', e.target.value)} maxLength={200} required />
            </Field>
            <Field label="Телефон компании">
              <input type="tel" autoComplete="tel" placeholder="+7 (900) 000-00-00" value={values.companyPhone} onChange={(e) => change('companyPhone', e.target.value)} maxLength={40} required />
            </Field>
            <Field label="Описание компании">
              <textarea rows={3} value={values.companyDescription} onChange={(e) => change('companyDescription', e.target.value)} maxLength={2000} />
            </Field>
          </>
        )}
        <Field label="Email">
          <input type="email" autoComplete="email" value={values.email} onChange={(e) => change('email', e.target.value)} required />
        </Field>
        <Field label="Пароль">
          <input type="password" minLength={isLogin ? undefined : 8} maxLength={isLogin ? undefined : 72}
            autoComplete={isLogin ? 'current-password' : 'new-password'} value={values.password}
            onChange={(e) => change('password', e.target.value)} required />
        </Field>
        <FormError message={action.error} />
        <button className="btn btn-primary btn-full" type="submit" disabled={action.pending}>
          {isLogin ? 'Войти' : isCompany ? 'Отправить заявку и зарегистрироваться' : 'Создать аккаунт'}
        </button>
      </form>
      <div className="auth-switch">
        {isLogin ? (
          <>Нет аккаунта? <Link className="text-button" to="/register" state={location.state}>Зарегистрироваться</Link></>
        ) : (
          <>Уже есть аккаунт? <Link className="text-button" to="/login" state={location.state}>Войти</Link></>
        )}
      </div>
    </section>
  );
}
