import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAction, useData } from '../hooks.js';
import { TYPE_LABELS, formatMoney } from '../data.js';
import { DataState, DashboardLayout, FormError } from '../components/ui.jsx';

function loadContent(signal) {
  return Promise.all([api.adminServices(signal), api.adminReviews(signal)]);
}

export default function AdminContent() {
  const [params, setParams] = useSearchParams();
  const result = useData(loadContent);
  const action = useAction();

  if (!result.data) return <DataState result={result} />;
  const [services, reviews] = result.data;
  const tab = params.get('tab') === 'reviews' ? 'reviews' : 'services';

  function remove(send, message) {
    if (window.confirm(message)) action.run(send, result.reload);
  }

  return (
    <DashboardLayout
      title="Управление контентом"
      description="Удаляйте неподходящие услуги и отзывы. Связанные заказы и их сохранённые параметры не меняются."
    >
      <FormError message={action.error} />
      <div className="segmented-tabs">
        <button
          className={tab === 'services' ? 'selected' : ''}
          onClick={() => setParams({})}
          aria-pressed={tab === 'services'}
        >
          Услуги <b>{services.length}</b>
        </button>
        <button
          className={tab === 'reviews' ? 'selected' : ''}
          onClick={() => setParams({ tab: 'reviews' })}
          aria-pressed={tab === 'reviews'}
        >
          Отзывы <b>{reviews.length}</b>
        </button>
      </div>
      {tab === 'services' ? (
        <div className="admin-content-list">
          {services.map((service) => {
            return (
              <article className="admin-content-row" key={service.id}>
                <div className="admin-content-main">
                  <b>{service.name}</b>
                  <small>
                    {service.companyName} · {TYPE_LABELS[service.type]} ·{' '}
                    {formatMoney(service.ratePerM2)} / м²
                  </small>
                  <p>{service.description}</p>
                </div>
                <button
                  className="btn btn-danger-soft btn-small"
                  disabled={action.pending}
                  onClick={() =>
                    remove(() => api.adminDeleteService(service.id), 'Удалить услугу из каталога?')
                  }
                >
                  Удалить
                </button>
              </article>
            );
          })}
          {!services.length && <div className="empty-inline">Активных услуг нет.</div>}
        </div>
      ) : (
        <div className="admin-content-list">
          {reviews.map((review) => {
            return (
              <article className="admin-content-row" key={review.id}>
                <div className="review-score-mini">{review.rating} / 5</div>
                <div className="admin-content-main">
                  <b>
                    {review.companyName} · {review.clientName}
                  </b>
                  <small>{new Date(review.createdAt).toLocaleDateString('ru-RU')}</small>
                  <p>{review.text || 'Оценка без комментария.'}</p>
                </div>
                <button
                  className="btn btn-danger-soft btn-small"
                  disabled={action.pending}
                  onClick={() => remove(() => api.adminDeleteReview(review.id), 'Удалить отзыв?')}
                >
                  Удалить
                </button>
              </article>
            );
          })}
          {!reviews.length && <div className="empty-inline">Опубликованных отзывов пока нет.</div>}
        </div>
      )}
    </DashboardLayout>
  );
}
