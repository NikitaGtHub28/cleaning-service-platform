import { Link } from 'react-router-dom';
import logo from '../logo.png';

export default function Brand({ onClick }) {
  return (
    <Link className="brand" to="/" aria-label="Чисто — главная" onClick={onClick}>
      <img className="brand-logo" src={logo} width="36" height="36" alt="" />
      <span>Чисто</span>
    </Link>
  );
}
