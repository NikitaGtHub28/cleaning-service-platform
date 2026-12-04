import { Link, NavLink } from 'react-router-dom';
import logo from '../logo.png';

function Brand() {
  return (
    <>
      <img className="brand-logo" src={logo} width="36" height="36" alt="" />
      <span>Чисто</span>
    </>
  );
}

function navigationFor(user) {
  if (user?.role === 'company') {
    return [
      { id: '/company/orders', label: 'Заказы' },
      { id: '/company/services', label: 'Услуги' },
      { id: '/company/profile', label: 'Профиль компании' },
    ];
  }
  if (user?.role === 'admin') {
    return [
      { id: '/admin/companies', label: 'Компании' },
      { id: '/admin/content', label: 'Контент' },
    ];
  }
  if (user?.role === 'client') {
    return [
      { id: '/', label: 'Каталог' },
      { id: '/orders', label: 'Мои заказы' },
    ];
  }
  return [{ id: '/', label: 'Каталог' }];
}

export default function Header({ user, logout }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/" aria-label="Чисто — главная">
          <Brand />
        </Link>
        <nav className="main-nav" aria-label="Основное меню">
          {navigationFor(user).map((item) => (
            <NavLink className="nav-link" to={item.id} end key={item.id}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          {user ? (
            <>
              <span className="user-name">{user.name}</span>
              <button className="btn btn-secondary logout-button" type="button" onClick={logout}>
                Выйти
              </button>
            </>
          ) : (
            <>
              <Link className="btn btn-secondary" to="/login">
                Войти
              </Link>
              <Link className="btn btn-primary" to="/register">
                Регистрация
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
