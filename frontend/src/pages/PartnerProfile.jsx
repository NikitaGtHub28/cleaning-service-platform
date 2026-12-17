import { useState } from 'react';
import { api } from '../api.js';
import { useAction, useData } from '../hooks.js';
import { DataState, DashboardLayout, Field, FormError } from '../components/ui.jsx';

export default function PartnerProfile({ isOwner }) {
  const result = useData(api.partnerProfile);
  return result.data ? (
    <ProfileForm key={result.data.id} company={result.data} isOwner={isOwner} />
  ) : (
    <DataState result={result} />
  );
}

function ProfileForm({ company, isOwner }) {
  const [values, setValues] = useState({
    name: company.name,
    phone: company.phone,
    description: company.description,
  });
  const [saved, setSaved] = useState(false);
  const action = useAction();

  function change(field, value) {
    setValues({ ...values, [field]: value });
    setSaved(false);
    action.clearError();
  }

  return (
    <DashboardLayout
      title="Профиль компании"
      description="Эти сведения увидят клиенты в карточке вашего предложения."
    >
      <div className="profile-edit-layout">
        <form
          className="form-card profile-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!isOwner) return;
            action.run(
              () => api.updateProfile(values),
              (updated) => {
                setValues({
                  name: updated.name,
                  phone: updated.phone,
                  description: updated.description,
                });
                setSaved(true);
              },
            );
          }}
        >
          <div className="form-section-head">
            <div>
              <h3>Информация о компании</h3>
              <p>{isOwner ? "Название и телефон обязательны для публикации." : "Редактировать профиль может только владелец компании."}</p>
            </div>
          </div>
          <div className="form-grid">
            <Field label="Название компании" wide>
              <input
                readOnly={!isOwner}
                value={values.name}
                onChange={(e) => change('name', e.target.value)}
                maxLength="200"
                required
              />
            </Field>
            <Field label="Телефон компании" wide>
              <input
                readOnly={!isOwner}
                value={values.phone}
                onChange={(e) => change('phone', e.target.value)}
                type="tel"
                maxLength="40"
                required
                placeholder="+7 (900) 000-00-00"
              />
            </Field>
            <Field label="Описание компании" wide>
              <textarea
                rows="6"
                readOnly={!isOwner}
                maxLength={2000}
                value={values.description}
                onChange={(e) => change('description', e.target.value)}
                placeholder="Расскажите о вашей команде и подходе к уборке"
              />
            </Field>
          </div>
          <FormError message={action.error} />
          {saved && <p role="status">Изменения сохранены.</p>}
          {isOwner && <div className="profile-form-footer">
            <button className="btn btn-primary" type="submit" disabled={action.pending}>
              Сохранить изменения
            </button>
          </div>}
        </form>
        <aside className="profile-status-card">
          <h3>{company?.isActive ? 'Компания опубликована' : 'Ожидает включения'}</h3>
          <p>
            {company?.isActive
              ? 'Ваши активные услуги доступны в каталоге. Новые клиенты могут отправлять заявки.'
              : 'После заполнения названия и телефона администратор сможет включить компанию. До этого услуги не показываются клиентам.'}
          </p>
          <div className="status-check">
            <span className={values.name.trim() ? 'check done' : 'check'}>
              {values.name.trim() ? '✓' : '1'}
            </span>
            <span>Название компании</span>
          </div>
          <div className="status-check">
            <span className={values.phone.trim() ? 'check done' : 'check'}>
              {values.phone.trim() ? '✓' : '2'}
            </span>
            <span>Контактный телефон</span>
          </div>
          <div className="status-check">
            <span className={company?.isActive ? 'check done' : 'check'}>
              {company?.isActive ? '✓' : '3'}
            </span>
            <span>Включение администратором</span>
          </div>
        </aside>
      </div>
    </DashboardLayout>
  );
}
