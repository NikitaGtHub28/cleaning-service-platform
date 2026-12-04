import { TYPE_LABELS, STATUS_LABELS, STATUS_HINTS, formatMoney } from '../data.js';

export function OrderCard({ order, actions }) {
  return (
    <article className="order-card">
      <div className="order-card-head">
        <div>
          <span className="order-id">ЗАЯВКА #{order.id}</span>
          <h3>{order.serviceName}</h3>
          <p>
            {order.companyName || 'Компания'} · {TYPE_LABELS[order.serviceType]}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>
      <div className="order-details-grid">
        <div>
          <small>Дата и время</small>
          <b>
            {new Date(`${order.date}T${order.time}`).toLocaleString('ru-RU', {
              day: 'numeric',
              month: 'long',
            })}
            , {order.time}
          </b>
        </div>
        <div>
          <small>Площадь</small>
          <b>{order.area} м²</b>
        </div>
        <div>
          <small>Стоимость</small>
          <b>{formatMoney(order.totalPrice)}</b>
        </div>
        <div>
          <small>Адрес</small>
          <b>{order.address}</b>
        </div>
        <div>
          <small>Телефон</small>
          <b>{order.phone}</b>
        </div>
      </div>
      {order.status === 'rejected' && (
        <div className="rejection-reason">
          <b>Причина отказа:</b> {order.rejectReason}
        </div>
      )}
      {order.comment && (
        <div className="order-comment">
          <b>Комментарий клиента:</b> {order.comment}
        </div>
      )}
      <div className="order-status-hint">{STATUS_HINTS[order.status]}</div>
      {actions && <div className="order-card-footer">{actions}</div>}
    </article>
  );
}

export function StatusBadge({ status }) {
  return (
    <span className={`status-badge status-${status}`}>
      <i />
      {STATUS_LABELS[status]}
    </span>
  );
}
