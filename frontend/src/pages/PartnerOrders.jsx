import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAction, useData } from '../hooks.js';
import { DataState, DashboardLayout, FormError, Modal, Stat } from '../components/ui.jsx';
import { OrderCard } from '../components/OrderCard.jsx';

function loadOrders(signal) {
  return Promise.all([api.partnerProfile(signal), api.partnerOrders(signal)]);
}

const priority = { new: 0, accepted: 1, completed: 2, rejected: 3, cancelled: 4 };

export default function PartnerOrders() {
  const result = useData(loadOrders);
  const action = useAction();
  const [selected, setSelected] = useState(null);

  if (!result.data) return <DataState result={result} />;
  const [company, records] = result.data;
  const orders = [...records].sort((a, b) => priority[a.status] - priority[b.status]);

  function change(send) {
    action.run(send, result.reload);
  }

  function complete(id) {
    if (window.confirm('Подтвердить выполнение уборки?')) {
      change(() => api.completeOrder(id));
    }
  }

  function openReason(order) {
    action.clearError();
    setSelected(order);
  }

  function reject(id, reason) {
    action.run(
      () => api.rejectOrder(id, reason),
      () => {
        setSelected(null);
        result.reload();
      },
    );
  }

  return (
    <DashboardLayout
      title="Заявки клиентов"
      description={
        company?.isActive
          ? 'Проверяйте новые заявки, принимайте решение и отмечайте выполнение.'
          : 'Профиль компании пока не опубликован. Заполните сведения и дождитесь включения администратором.'
      }
    >
      <FormError message={selected ? '' : action.error} />
      {!company?.isActive && (
        <div className="notice-banner warning">
          <span>!</span>
          <div>
            <b>Компания неактивна</b>
            <p>
              Вы можете заполнить профиль и подготовить услуги. Клиенты не увидят предложения, пока
              администратор не включит компанию.
            </p>
          </div>
        </div>
      )}
      <div className="dashboard-stats">
        <Stat label="Новые заявки" value={orders.filter((item) => item.status === 'new').length} />
        <Stat label="В работе" value={orders.filter((item) => item.status === 'accepted').length} />
        <Stat label="Завершено" value={orders.filter((item) => item.status === 'completed').length} />
      </div>
      {orders.length ? (
        <div className="orders-list">
          {orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              actions={
                <div className="order-actions">
                  {order.status === 'new' && (
                    <>
                      <button
                        className="btn btn-primary"
                        disabled={action.pending}
                        onClick={() => change(() => api.acceptOrder(order.id))}
                      >
                        Принять
                      </button>
                      <button
                        className="btn btn-danger-soft"
                        disabled={action.pending}
                        onClick={() => openReason(order)}
                      >
                        Отклонить
                      </button>
                    </>
                  )}
                  {order.status === 'accepted' && (
                    <button
                      className="btn btn-primary"
                      disabled={action.pending}
                      onClick={() => complete(order.id)}
                    >
                      Отметить выполненным
                    </button>
                  )}
                </div>
              }
            />
          ))}
        </div>
      ) : (
        <div className="empty-state large-empty">
          <h3>Новых заявок пока нет</h3>
          <p>Когда клиент выберет вашу услугу и отправит заявку, она появится здесь.</p>
          <Link className="btn btn-secondary" to="/company/profile">
            Проверить профиль компании
          </Link>
        </div>
      )}
      {selected && (
        <RejectModal
          order={selected}
          onClose={() => setSelected(null)}
          onSubmit={reject}
          pending={action.pending}
          error={action.error}
        />
      )}
    </DashboardLayout>
  );
}

function RejectModal({ order, onClose, onSubmit, pending, error }) {
  const [reason, setReason] = useState('');
  return (
    <Modal onClose={onClose}>
      <div className="modal-head">
        <div>
          <h2>Укажите причину</h2>
          <p>Клиент увидит это сообщение в карточке заказа.</p>
        </div>
        <button className="modal-close" type="button" aria-label="Закрыть" onClick={onClose}>
          ×
        </button>
      </div>
      <label className="form-field">
        <span>Причина отказа</span>
        <textarea
          rows="4"
          maxLength="300"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Например: нет свободной бригады на выбранное время"
        />
      </label>
      <FormError message={error} />
      <div className="modal-foot">
        <span>{reason.length}/300</span>
        <button
          className="btn btn-danger"
          onClick={() => onSubmit(order.id, reason)}
          disabled={pending || !reason.trim()}
        >
          Отклонить заявку
        </button>
      </div>
    </Modal>
  );
}
