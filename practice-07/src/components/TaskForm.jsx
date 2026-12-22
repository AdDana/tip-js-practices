import { useState } from 'react';
import { validateTaskDraft } from '../domain/task-service.js';

export default function TaskForm({ categories, initialTask = null, onSave, onCancel }) {
  function emptyDraft() {
    return { title: '', priority: 'medium', categoryId: String(categories[0]?.id ?? '') };
  }

  const [draft, setDraft] = useState(() => {
    if (!initialTask) return emptyDraft();
    return { title: initialTask.title, priority: initialTask.priority, categoryId: String(initialTask.categoryId) };
  });
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState('');

  function changeField(name, value) {
    setDraft(previous => ({ ...previous, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const result = validateTaskDraft(draft, categories);
    setErrors(result.errors);
    setSaveError('');
    if (!result.valid) return;

    // При отказе сохраняем черновик, чтобы введённые данные не потерялись.
    if (onSave(result.value) !== true) {
      setSaveError('Не удалось сохранить задачу. Возможно, она уже удалена.');
      return;
    }
    setDraft(emptyDraft());
    setErrors({});
  }

  function handleCancel() {
    setDraft(emptyDraft());
    setErrors({});
    setSaveError('');
    onCancel();
  }

  return (
    <section className="form-section" aria-labelledby="task-form-title">
      <h2 id="task-form-title">{initialTask ? `Редактирование № ${initialTask.id}` : 'Новая задача'}</h2>
      <form noValidate onSubmit={handleSubmit}>
        <label htmlFor="task-title">Название</label>
        <input
          id="task-title"
          value={draft.title}
          onChange={event => changeField('title', event.target.value)}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? 'title-error' : 'title-help'}
        />
        {errors.title ? <p className="error" id="title-error">{errors.title}</p> : <p className="help" id="title-help">От 1 до 100 символов. Пробелы по краям удаляются.</p>}

        <label htmlFor="task-priority">Приоритет</label>
        <select id="task-priority" value={draft.priority} onChange={event => changeField('priority', event.target.value)} aria-invalid={Boolean(errors.priority)} aria-describedby={errors.priority ? 'priority-error' : undefined}>
          <option value="low">Низкий</option>
          <option value="medium">Средний</option>
          <option value="high">Высокий</option>
        </select>
        {errors.priority && <p className="error" id="priority-error">{errors.priority}</p>}

        <label htmlFor="task-category">Категория</label>
        <select id="task-category" value={draft.categoryId} onChange={event => changeField('categoryId', event.target.value)} aria-invalid={Boolean(errors.categoryId)} aria-describedby={errors.categoryId ? 'category-error' : undefined}>
          {categories.map(category => <option key={category.id} value={String(category.id)}>{category.name}</option>)}
        </select>
        {errors.categoryId && <p className="error" id="category-error">{errors.categoryId}</p>}

        {saveError && <p role="alert">{saveError}</p>}
        <div className="actions form-actions">
          <button type="submit">{initialTask ? 'Сохранить изменения' : 'Добавить задачу'}</button>
          <button type="button" className="secondary" onClick={handleCancel}>{initialTask ? 'Отменить' : 'Очистить форму'}</button>
        </div>
      </form>
    </section>
  );
}

