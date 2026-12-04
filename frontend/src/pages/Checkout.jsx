import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAction, useData } from '../hooks.js';
import { TYPE_LABELS, formatMoney, todayDate, tomorrowDate, localDateTimeIsFuture } from '../data.js';
import { DataState, Field, FormError } from '../components/ui.jsx';

export default function Checkout() {
  const { id } = useParams();
  const load = useCallback((signal) => api.service(Number(id), signal), [id]);
  const result = useData(load);
  return result.data ? <CheckoutForm key={id} service={result.data} /> : <DataState result={result} />;
}

function CheckoutForm({ service }) {
  const navigate = useNavigate();
  const action = useAction();
  const [values, setValues] = useState({
    area: '50',
    date: tomorrowDate(),
    time: '10:00',
    address: '',
    phone: '',
    comment: '',
  });
  const [errors, setErrors] = useState({});
  const total = Math.max(0, Number(values.area) || 0) * Number(service.ratePerM2);
  const change = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: '' }));
  };
  const submit = (event) => {
    event.preventDefault();
    const next = {};
    if (!Number.isInteger(Number(values.area)) || Number(values.area) < 1 || Number(values.area) > 500)
      next.area = 'Введите целое число от 1 до 500.';
    if (!localDateTimeIsFuture(values.date, values.time)) next.date = 'Выберите дату и время в будущем.';
    if (!values.address.trim()) next.address = 'Укажите адрес уборки.';
    if (!values.phone.trim()) next.phone = 'Укажите телефон для связи.';
    setErrors(next);
    if (Object.keys(next).length) return;
    action.run(
      () => api.createOrder({ ...values, serviceId: service.id, area: Number(values.area) }),
      () => navigate('/orders', { replace: true }),
    );
  };
  return (
    <div className="checkout-page">
      <Link className="back-link" to={`/services/${service.id}`}>
        ← Назад к услуге
      </Link>
      <div className="checkout-title">
        <div>
          <h1>Расскажите, что нужно убрать</h1>
          <p>Компания проверит дату и время вручную и ответит на заявку.</p>
        </div>
      </div>
      <form className="checkout-layout" onSubmit={submit}>
        <div className="form-card">
          <div className="form-section-head">
            <div>
              <h3>Параметры уборки</h3>
              <p>Укажите площадь и удобное время.</p>
            </div>
          </div>
          <div className="selected-service-row">
            <div>
              <b>{service.name}</b>
              <small>
                {service.companyName} · {TYPE_LABELS[service.type]}
              </small>
            </div>
            <strong>
              {formatMoney(service.ratePerM2)}
              <small>/м²</small>
            </strong>
          </div>
          <div className="form-grid">
            <Field label="Площадь помещения, м²" error={errors.area}>
              <input
                type="number"
                min="1"
                max="500"
                step="1"
                value={values.area}
                onChange={(e) => change('area', e.target.value)}
                placeholder="Например, 50"
              />
            </Field>
            <Field label="Желаемая дата" error={errors.date}>
              <input
                type="date"
                min={todayDate()}
                value={values.date}
                onChange={(e) => change('date', e.target.value)}
              />
            </Field>
            <Field label="Удобное время">
              <input type="time" value={values.time} onChange={(e) => change('time', e.target.value)} />
            </Field>
            <Field label="Телефон для связи" error={errors.phone}>
              <input
                value={values.phone}
                onChange={(e) => change('phone', e.target.value)}
                type="tel"
                maxLength="40"
                placeholder="+7 (___) ___-__-__"
              />
            </Field>
            <Field label="Адрес уборки" wide error={errors.address}>
              <input
                value={values.address}
                onChange={(e) => change('address', e.target.value)}
                maxLength="500"
                placeholder="Город, улица, дом, квартира"
              />
            </Field>
            <Field label="Комментарий для компании" wide>
              <textarea
                rows="3"
                maxLength="500"
                value={values.comment}
                onChange={(e) => change('comment', e.target.value)}
                placeholder="Например: домофон не работает, позвонить за 10 минут"
              />
            </Field>
          </div>
        </div>
        <aside className="order-summary">
          <h3>Расчёт стоимости</h3>
          <div className="summary-line">
            <span>Площадь</span>
            <b>{Number(values.area) || 0} м²</b>
          </div>
          <div className="summary-line">
            <span>Тариф</span>
            <b>{formatMoney(service.ratePerM2)} / м²</b>
          </div>
          <div className="summary-divider" />
          <div className="summary-total">
            <span>Предварительная стоимость</span>
            <strong>{formatMoney(total)}</strong>
          </div>
          <p className="summary-formula">
            {Number(values.area) || 0} м² × {formatMoney(service.ratePerM2)}
          </p>
          <FormError message={action.error} />
          <button className="btn btn-primary btn-full btn-large" type="submit" disabled={action.pending}>
            Отправить заявку
          </button>
          <div className="payment-note">
            <p>Оплата напрямую компании.</p>
          </div>
          <div className="summary-company">
            <span className="company-avatar">{service.companyName?.slice(0, 1) || 'К'}</span>
            <div>
              <small>Исполнитель</small>
              <b>{service.companyName}</b>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
