import { useState } from 'react';
import { api } from '../api.js';
import { useAction, useData } from '../hooks.js';
import { DashboardLayout, DataState, Field, FormError } from '../components/ui.jsx';

const empty = { name: '', email: '', password: '' };

export default function PartnerMembers() {
  const result = useData(api.partnerMembers);
  const action = useAction();
  const [values, setValues] = useState(empty);
  const [message, setMessage] = useState('');

  function change(field, value) {
    setValues({ ...values, [field]: value });
    setMessage('');
    action.clearError();
  }

  function add(event) {
    event.preventDefault();
    setMessage('');
    action.run(
      () => api.addMember({ ...values, name: values.name.trim(), email: values.email.trim() }),
      () => {
        setValues(empty);
        setMessage('Сотрудник добавлен. Теперь он может войти со своим email и паролем.');
        result.reload();
      },
    );
  }

  function toggle(member) {
    if (!window.confirm(`${member.isEnabled ? 'Отключить' : 'Включить'} доступ сотрудника «${member.name}»?`)) return;
    action.run(() => api.toggleMember(member.id), () => {
      setMessage('');
      result.reload();
    });
  }

  return (
    <DashboardLayout title="Сотрудники" description="Добавляйте сотрудников к своей компании. Они смогут работать с общими заявками и услугами.">
      <div className="team-layout">
        <form className="form-card auth-form" onSubmit={add}>
          <h3>Добавить сотрудника</h3>
          <Field label="Имя">
            <input value={values.name} onChange={(e) => change('name', e.target.value)} required maxLength={120} />
          </Field>
          <Field label="Email">
            <input type="email" value={values.email} onChange={(e) => change('email', e.target.value)} required />
          </Field>
          <Field label="Пароль для входа">
            <input type="password" minLength={8} maxLength={72} autoComplete="new-password" value={values.password} onChange={(e) => change('password', e.target.value)} required />
          </Field>
          <FormError message={action.error} />
          {message && <p role="status">{message}</p>}
          <button type="submit" className="btn btn-primary" disabled={action.pending}>Добавить сотрудника</button>
        </form>
        <section className="admin-table-wrap">
          {result.data ? (
            <table className="admin-table">
              <thead><tr><th>Сотрудник</th><th>Роль</th><th>Доступ</th></tr></thead>
              <tbody>
                {result.data.map((member) => (
                  <tr key={member.id}>
                    <td><b>{member.name}</b><br /><small>{member.email}</small></td>
                    <td>{member.isOwner ? 'Владелец' : 'Сотрудник'}</td>
                    <td>{member.isOwner ? 'Активен' : (
                      <button type="button" className={member.isEnabled ? 'btn btn-danger-soft btn-small' : 'btn btn-primary btn-small'}
                        disabled={action.pending} onClick={() => toggle(member)}>
                        {member.isEnabled ? 'Отключить' : 'Включить'}
                      </button>
                    )}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <DataState result={result} />}
        </section>
      </div>
    </DashboardLayout>
  );
}
