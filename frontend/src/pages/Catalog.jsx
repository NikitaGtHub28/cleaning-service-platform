import { useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useData } from '../hooks.js';
import { TYPE_LABELS, formatMoney, formatRating } from '../data.js';
import { DataState, Field } from '../components/ui.jsx';

export default function Catalog() {
  const [filters, setFilters] = useSearchParams();
  const type = filters.get('type') || 'all';
  const minRate = filters.get('min_rate') || '';
  const maxRate = filters.get('max_rate') || '';
  const sort = filters.get('sort') || 'asc';
  const query = filters.get('q') || '';
  const params = filters.toString();
  const load = useCallback((signal) => api.catalog(params, signal), [params]);
  const result = useData(load);
  const items = result.data;

  function filter(name, value) {
    const next = new URLSearchParams(filters);
    if (value) next.set(name, value);
    else next.delete(name);
    setFilters(next, { replace: true });
  }

  function resetFilters() {
    setFilters({}, { replace: true });
  }
  return (
    <section className="catalog-section">
      <div className="catalog-heading">
        <h1>Клининговые услуги</h1>
        <p>Сравните цены и выберите уборку. Заявку получит клининговая компания.</p>
      </div>
      <div className="filter-panel">
        <Field label="Поиск">
          <input
            type="search"
            value={query}
            onChange={(e) => filter('q', e.target.value)}
            placeholder="КлинДом"
          />
        </Field>
        <Field label="Тип уборки">
          <select
            aria-label="Тип уборки"
            value={type}
            onChange={(e) => filter('type', e.target.value === 'all' ? '' : e.target.value)}
          >
            <option value="all">Все услуги</option>
            <option value="maintenance">Поддерживающая</option>
            <option value="general">Генеральная</option>
          </select>
        </Field>
        <fieldset className="rate-filter">
          <legend>Тариф, ₽ за м²</legend>
          <input
            type="number"
            min="0"
            aria-label="Цена от"
            value={minRate}
            onChange={(e) => filter('min_rate', e.target.value)}
            placeholder="От"
          />
          <input
            type="number"
            min="0"
            aria-label="Цена до"
            value={maxRate}
            onChange={(e) => filter('max_rate', e.target.value)}
            placeholder="До"
          />
        </fieldset>
        <Field label="Сортировка">
          <select
            aria-label="Сортировка"
            value={sort}
            onChange={(e) => filter('sort', e.target.value === 'asc' ? '' : e.target.value)}
          >
            <option value="asc">Дешевле</option>
            <option value="desc">Дороже</option>
          </select>
        </Field>
        <button className="btn btn-secondary" onClick={resetFilters}>
          Сбросить
        </button>
      </div>
      {!items && <DataState result={result} />}
      {items && <p className="result-count">Найдено услуг: {items.length}</p>}
      {items &&
        (items.length ? (
          <div className="service-grid">
            {items.map((item) => (
              <ServiceCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h2>Услуги не найдены</h2>
            <p>Измените запрос или сбросьте фильтры.</p>
            <button className="btn btn-secondary" onClick={resetFilters}>
              Сбросить фильтры
            </button>
          </div>
        ))}
    </section>
  );
}

function ServiceCard({ item }) {
  return (
    <article className="service-card">
      <div className="service-card-meta">
        <span>{TYPE_LABELS[item.type]}</span>
        <span>{formatRating(item.rating)}</span>
      </div>
      <h2>{item.name}</h2>
      <span className="company-name">{item.companyName}</span>
      <p>{item.description}</p>
      <div className="service-card-bottom">
        <span>
          <strong>{formatMoney(item.ratePerM2)}</strong> / м²
        </span>
        <Link className="btn btn-primary" to={`/services/${item.id}`}>
          Подробнее
        </Link>
      </div>
    </article>
  );
}
