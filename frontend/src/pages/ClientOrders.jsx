import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAction, useData } from '../hooks.js';
import { DataState, DashboardLayout, FormError, Modal } from '../components/ui.jsx';
import { OrderCard } from '../components/OrderCard.jsx';

export default function ClientOrders() {
  const result = useData(api.myOrders);
  const action = useAction();
  const [reviewOrder, setReviewOrder] = useState(null);

  if (!result.data) return <DataState result={result} />;
  const orders = result.data;

  function cancel(id) {
    if (window.confirm('Отменить заявку?')) {
      action.run(() => api.cancelOrder(id), result.reload);
    }
  }

  function review(id, rating, text) {
    action.run(
      () => api.leaveReview(id, rating, text),
      () => {
        setReviewOrder(null);
        result.reload();
      },
    );
  }

  return (
    <DashboardLayout
      title="Мои заказы"
      description="Заявки и актуальные статусы уборок."
      aside={
        <p className="dashboard-aside-note">
          Если компания уже приняла заказ, изменение планов нужно согласовать с ней по телефону.
        </p>
      }
    >
      <FormError message={reviewOrder ? '' : action.error} />
      {orders.length ? (
        <div className="orders-list">
          {orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              actions={
                <ClientOrderActions
                  order={order}
                  onCancel={cancel}
                  onReview={(order) => {
                    action.clearError();
                    setReviewOrder(order);
                  }}
                  pending={action.pending}
                />
              }
            />
          ))}
        </div>
      ) : (
        <div className="empty-state large-empty">
          <h3>Заказов пока нет</h3>
          <p>Когда вы отправите заявку на уборку, она появится здесь.</p>
          <Link className="btn btn-primary" to="/">
            Перейти в каталог
          </Link>
        </div>
      )}
      {reviewOrder && (
        <ReviewModal
          order={reviewOrder}
          onClose={() => setReviewOrder(null)}
          onSubmit={review}
          pending={action.pending}
          error={action.error}
        />
      )}
    </DashboardLayout>
  );
}

function ClientOrderActions({ order, onCancel, onReview, pending }) {
  return (
    <div className="order-actions">
      {order.status === 'new' && (
        <button className="btn btn-danger-soft" disabled={pending} onClick={() => onCancel(order.id)}>
          Отменить заявку
        </button>
      )}
      {order.status === 'completed' && !order.hasReview && (
        <button className="btn btn-primary" disabled={pending} onClick={() => onReview(order)}>
          Оставить отзыв
        </button>
      )}
      {order.status === 'completed' && order.hasReview && (
        <span className="review-sent">Отзыв отправлен</span>
      )}
    </div>
  );
}

function ReviewModal({ order, onClose, onSubmit, pending, error }) {
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  return (
    <Modal onClose={onClose}>
      <div className="modal-head">
        <div>
          <h2>Как прошла уборка?</h2>
          <p>{order.serviceName}</p>
        </div>
        <button className="modal-close" type="button" aria-label="Закрыть" onClick={onClose}>
          ×
        </button>
      </div>
      <fieldset className="rating-picker">
        <legend>Оценка от 1 до 5</legend>
        {[1, 2, 3, 4, 5].map((score) => (
          <label key={score}>
            <input
              type="radio"
              name="rating"
              value={score}
              checked={rating === score}
              onChange={() => setRating(score)}
            />
            <span>{score}</span>
          </label>
        ))}
      </fieldset>
      <label className="form-field">
        <span>
          Комментарий <small>необязательно</small>
        </span>
        <textarea
          rows="4"
          maxLength="500"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Расскажите о качестве уборки"
        />
      </label>
      <FormError message={error} />
      <div className="modal-foot">
        <span>{text.length}/500</span>
        <button
          className="btn btn-primary"
          disabled={pending}
          onClick={() => onSubmit(order.id, rating, text)}
        >
          Опубликовать отзыв
        </button>
      </div>
    </Modal>
  );
}
