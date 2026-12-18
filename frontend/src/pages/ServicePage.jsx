import { useCallback } from 'react';
import { Link, NavLink, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useData } from '../hooks.js';
import { TYPE_LABELS, formatMoney, formatRating } from '../data.js';
import { DataState } from '../components/ui.jsx';

export default function ServicePage() {
  const { id } = useParams();
  const load = useCallback(
    async (signal) => {
      const service = await api.service(Number(id), signal);
      const company = await api.company(service.companyId, signal);
      return { service, company };
    },
    [id],
  );
  const result = useData(load);
  if (!result.data) return <DataState result={result} />;

  const { service, company } = result.data;
  const { rating, reviews } = company;
  const companyServices = company.services;

  return (
    <div className="detail-page">
      <Link className="back-link" to="/">
        ← Назад в каталог
      </Link>
      <section className="company-hero-card">
        <div className="company-emblem">{company.name.slice(0, 1)}</div>
        <div className="company-info">
          <h1>{company.name}</h1>
          {rating !== null && <div className="company-meta">Рейтинг {formatRating(rating)}</div>}
          <p>{company.description || 'Компания пока не добавила описание.'}</p>
        </div>
        <div className="company-contact">
          <span>Телефон компании</span>
          <b>{company.phone}</b>
        </div>
      </section>
      <div className="detail-columns">
        <section className="detail-main">
          <div className="section-heading compact">
            <div>
              <h2>{service.name}</h2>
            </div>
            <span className="type-badge">{TYPE_LABELS[service.type]}</span>
          </div>
          <div className="work-card">
            <h3>Что входит в уборку</h3>
            <p>{service.description}</p>
            <div className="work-price">
              <div>
                <strong>{formatMoney(service.ratePerM2)}</strong>
                <span>за 1 м²</span>
              </div>
              <Link className="btn btn-primary" to={`/services/${service.id}/order`}>
                Заказать эту услугу
              </Link>
            </div>
          </div>
          <div className="section-heading compact review-heading">
            <div>
              <h2>Отзывы</h2>
            </div>
            {rating !== null && <div className="review-score">{formatRating(rating)}</div>}
          </div>
          {reviews.length ? (
            <div className="reviews-list">
              {reviews.map((review) => {
                return (
                  <article className="review-card" key={review.id}>
                    <div className="review-top">
                      <span className="avatar">{(review.clientName || 'К').slice(0, 1)}</span>
                      <div>
                        <b>{review.clientName || 'Клиент'}</b>
                        <small>{new Date(review.createdAt).toLocaleDateString('ru-RU')}</small>
                      </div>
                      <span className="review-rating">{review.rating} из 5</span>
                    </div>
                    <p>{review.text || 'Клиент оставил оценку без комментария.'}</p>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="empty-inline">
              <div>
                <b>Нет отзывов</b>
                <small>Отзывы появятся после выполнения заказов.</small>
              </div>
            </div>
          )}
        </section>
        <aside className="detail-aside">
          <div className="aside-card">
            <h3>Услуги компании</h3>
            {companyServices.map((item) => (
              <NavLink key={item.id} className="other-service" to={`/services/${item.id}`} end>
                <span>{item.name}</span>
                <b>
                  {formatMoney(item.ratePerM2)}
                  <small>/м²</small>
                </b>
              </NavLink>
            ))}
          </div>
          <p className="aside-note">Компания сообщит, сможет ли провести уборку в выбранное время.</p>
        </aside>
      </div>
    </div>
  );
}
