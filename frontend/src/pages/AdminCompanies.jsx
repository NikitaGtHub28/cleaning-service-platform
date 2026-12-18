import { useState } from 'react';
import { api } from '../api.js';
import { useAction, useData } from '../hooks.js';
import { DataState, DashboardLayout, FormError, Stat } from '../components/ui.jsx';

export default function AdminCompanies() {
  const [query, setQuery] = useState('');
  const result = useData(api.adminCompanies);
  const action = useAction();

  if (!result.data) return <DataState result={result} />;
  const records = result.data;

  function toggle(company) {
    const verb = company.isActive ? 'Отключить' : 'Одобрить и включить';
    if (window.confirm(`${verb} компанию «${company.name}»?`)) {
      action.run(() => api.toggleCompany(company.id), result.reload);
    }
  }

  const companies = records.filter((item) =>
    `${item.name} ${item.phone}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <DashboardLayout
      title="Компании"
      description="Проверяйте заявки компаний, их контактные данные и сотрудников. Одобренные компании появятся в каталоге."
    >
      <FormError message={action.error} />
      <div className="dashboard-stats">
        <Stat label="Всего компаний" value={records.length} />
        <Stat label="Активные" value={records.filter((item) => item.isActive).length} />
        <Stat label="Неактивные" value={records.filter((item) => !item.isActive).length} />
      </div>
      <div className="table-toolbar">
        <div className="search-input">
          <input
            type="search"
            aria-label="Поиск компании"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск компании"
          />
        </div>
        <span>{companies.length} записей</span>
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Компания</th>
              <th>Телефон</th>
              <th>Представители</th>
              <th>Услуги</th>
              <th>Статус</th>
              <th>Действие</th>
            </tr>
          </thead>
          <tbody>
            {companies.map((company) => {
              return (
                <tr key={company.id}>
                  <td>
                    <div className="table-company">
                      <span className="company-avatar">{company.name.slice(0, 1)}</span>
                      <div>
                        <b>{company.name}</b>
                        <small>{company.description || 'Описание не заполнено'}</small>
                      </div>
                    </div>
                  </td>
                  <td>{company.phone || 'Не указан'}</td>
                  <td>
                    {company.members.length ? company.members.map((member) => (
                      <div className="admin-member" key={member.id}>
                        <b>{member.name}</b>{member.isOwner ? ' (владелец)' : ''}
                        <small>{member.email}{member.isEnabled ? '' : ' · отключён'}</small>
                      </div>
                    )) : <small>Нет аккаунтов</small>}
                  </td>
                  <td>{company.servicesCount}</td>
                  <td>
                    <span
                      className={
                        company.isActive ? 'status-badge status-accepted' : 'status-badge status-new'
                      }
                    >
                      {company.isActive ? 'Активна' : 'Неактивна'}
                    </span>
                  </td>
                  <td>
                    <button
                      className={
                        company.isActive ? 'btn btn-danger-soft btn-small' : 'btn btn-primary btn-small'
                      }
                      disabled={action.pending}
                      onClick={() => toggle(company)}
                    >
                      {company.isActive ? 'Отключить' : 'Одобрить и включить'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!companies.length && <div className="table-empty">Компании не найдены.</div>}
      </div>
    </DashboardLayout>
  );
}
