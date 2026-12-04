import { useState } from 'react';
import { api } from '../api.js';
import { useAction, useData } from '../hooks.js';
import { TYPE_LABELS, formatMoney } from '../data.js';
import { DataState, DashboardLayout, Field, FormError, Modal } from '../components/ui.jsx';

function loadServices(signal) {
  return Promise.all([api.partnerProfile(signal), api.partnerServices(signal)]);
}

export default function PartnerServices() {
  const result = useData(loadServices);
  const action = useAction();
  const [editor, setEditor] = useState(null);

  if (!result.data) return <DataState result={result} />;
  const [company, services] = result.data;

  function openEditor(service) {
    action.clearError();
    setEditor({ service });
  }

  function remove(id) {
    if (window.confirm('Удалить услугу из каталога?')) {
      action.run(() => api.deleteService(id), result.reload);
    }
  }

  function save(values, id) {
    const payload = {
      ...values,
      name: values.name.trim(),
      description: values.description.trim(),
      ratePerM2: Number(values.ratePerM2),
    };
    action.run(
      () => (id ? api.updateService(id, payload) : api.createService(payload)),
      () => {
        setEditor(null);
        result.reload();
      },
    );
  }

  return (
    <DashboardLayout
      title="Услуги компании"
      description="Добавляйте предложения, указывайте состав работ и тариф за квадратный метр."
      action={
        <button className="btn btn-primary" disabled={action.pending} onClick={() => openEditor(null)}>
          Добавить услугу
        </button>
      }
    >
      <FormError message={editor ? '' : action.error} />
      {!company?.isActive && (
        <div className="notice-banner warning">
          <span>!</span>
          <div>
            <b>Компания ещё не включена</b>
            <p>
              Сохранённые услуги появятся в публичном каталоге после включения профиля администратором.
            </p>
          </div>
        </div>
      )}
      {services.length ? (
        <div className="managed-services">
          {services.map((service) => (
            <article className="managed-service" key={service.id}>
              <div className="managed-service-info">
                <small className="service-label">{TYPE_LABELS[service.type]}</small>
                <h3>{service.name}</h3>
                <p>{service.description}</p>
              </div>
              <div className="managed-service-rate">
                <b>{formatMoney(service.ratePerM2)}</b>
                <small>за м²</small>
              </div>
              <div className="managed-service-actions">
                <button
                  className="btn btn-secondary btn-small"
                  disabled={action.pending}
                  onClick={() => openEditor(service)}
                >
                  Изменить
                </button>
                <button
                  className="icon-button danger-icon"
                  disabled={action.pending}
                  onClick={() => remove(service.id)}
                  title="Удалить услугу"
                >
                  ×
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state large-empty">
          <h3>Пока нет услуг</h3>
          <p>Добавьте первую услугу, чтобы подготовить предложение для каталога.</p>
          <button className="btn btn-primary" disabled={action.pending} onClick={() => openEditor(null)}>
            Добавить услугу
          </button>
        </div>
      )}
      {editor && (
        <ServiceModal
          service={editor.service}
          onClose={() => setEditor(null)}
          onSave={save}
          pending={action.pending}
          error={action.error}
        />
      )}
    </DashboardLayout>
  );
}

function ServiceModal({ service, onClose, onSave, pending, error }) {
  const [values, setValues] = useState({
    name: service?.name || '',
    type: service?.type || 'maintenance',
    description: service?.description || '',
    ratePerM2: service?.ratePerM2 ?? 50,
  });
  return (
    <Modal onClose={onClose}>
      <div className="modal-head">
        <div>
          <h2>{service ? 'Изменить услугу' : 'Новая услуга'}</h2>
          <p>Тариф указывается за один квадратный метр.</p>
        </div>
        <button className="modal-close" type="button" aria-label="Закрыть" onClick={onClose}>
          ×
        </button>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave(values, service?.id || null);
        }}
        className="modal-form"
      >
        <Field label="Название услуги">
          <input
            value={values.name}
            onChange={(e) => setValues({ ...values, name: e.target.value })}
            required
            maxLength="200"
            placeholder="Например, Поддерживающая уборка"
          />
        </Field>
        <Field label="Тип уборки">
          <select
            aria-label="Тип уборки"
            value={values.type}
            onChange={(e) => setValues({ ...values, type: e.target.value })}
          >
            <option value="maintenance">Поддерживающая уборка</option>
            <option value="general">Генеральная уборка</option>
          </select>
        </Field>
        <Field label="Состав работ">
          <textarea
            rows="4"
            value={values.description}
            onChange={(e) => setValues({ ...values, description: e.target.value })}
            required
            placeholder="Перечислите работы, которые входят в услугу"
          />
        </Field>
        <Field label="Тариф, ₽ за м²">
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={values.ratePerM2}
            onChange={(e) => setValues({ ...values, ratePerM2: e.target.value })}
            required
          />
        </Field>
        <FormError message={error} />
        <div className="modal-foot">
          <span>Старые заказы сохранят прежнюю цену.</span>
          <button className="btn btn-primary" type="submit" disabled={pending}>
            {service ? 'Сохранить' : 'Добавить услугу'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
