export const TYPE_LABELS = {
  maintenance: 'Поддерживающая уборка',
  general: 'Генеральная уборка',
};

export const STATUS_LABELS = {
  new: 'Новый',
  accepted: 'Принят',
  rejected: 'Отклонён',
  cancelled: 'Отменён',
  completed: 'Выполнен',
};

export const STATUS_HINTS = {
  new: 'Заявка отправлена. Компания проверит возможность уборки и ответит вам.',
  accepted: 'Компания подтвердила заказ. При изменении планов свяжитесь с ней по телефону.',
  rejected: 'Компания не сможет выполнить заказ. Причина указана ниже.',
  cancelled: 'Вы отменили заявку до того, как компания её приняла.',
  completed: 'Уборка завершена. Вы можете оставить отзыв о компании.',
};

export function formatMoney(value) {
  return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 }).format(value) + ' ₽';
}

export function formatRating(rating) {
  return rating === null || rating === undefined
    ? 'Нет отзывов'
    : new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 1 }).format(rating) + ' из 5';
}

export function todayDate() {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 10);
}

export function tomorrowDate() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 10);
}

export function localDateTimeIsFuture(date, time) {
  if (!date || !time) return false;
  return new Date(`${date}T${time}:00`).getTime() > Date.now();
}
