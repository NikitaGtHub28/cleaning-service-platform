import { Link } from 'react-router-dom';
import { TYPE_LABELS } from '../data.js';
import Brand from './Brand.jsx';

function scrollToTop(event) {
  if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    window.scrollTo(0, 0);
  }
}

export default function Footer({ cabinetPath }) {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Brand onClick={scrollToTop} />
          <p>Поиск и заказ клининговых услуг.</p>
        </div>
        <nav className="footer-nav" aria-label="Ссылки внизу страницы">
          <div className="footer-links">
            <h2>Каталог</h2>
            <Link to="/" onClick={scrollToTop}>
              Все услуги
            </Link>
            {Object.entries(TYPE_LABELS).map(([type, label]) => (
              <Link key={type} to={'/?type=' + type} onClick={scrollToTop}>
                {label}
              </Link>
            ))}
          </div>
          <div className="footer-links">
            <h2>Аккаунт</h2>
            {cabinetPath ? (
              <Link to={cabinetPath} onClick={scrollToTop}>
                Мой кабинет
              </Link>
            ) : (
              <>
                <Link to="/login" onClick={scrollToTop}>
                  Войти
                </Link>
                <Link to="/register" onClick={scrollToTop}>
                  Регистрация
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
      <p className="footer-bottom">© {new Date().getFullYear()} Чисто</p>
    </footer>
  );
}
