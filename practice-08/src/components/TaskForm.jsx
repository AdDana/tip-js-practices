import { useRef, useState } from 'react';
import { validateTaskDraft } from '../form-validation.js';

export default function TaskForm({ categories, initialTask = null, onSave, onCancel, disabled }) {
  function emptyDraft() {
    return { title: '', priority: 'medium', categoryId: String(categories[0]?.id ?? '') };
  }

  const [draft, setDraft] = useState(() => {
    if (!initialTask) return emptyDraft();
    return {
      title: initialTask.title,
      priority: initialTask.priority,
      categoryId: String(initialTask.categoryId),
    };
  });
  const [errors, setErrors] = useState({});
  const submitting = useRef(false);

  function change(event) {
    const { name, value } = event.target;
    setDraft(previous => ({ ...previous, [name]: value }));
    setErrors(previous => ({ ...previous, [name]: '', submit: '' }));
  }

  async function submit(event) {
    event.preventDefault();
    if (disabled || submitting.current) return;

    const result = validateTaskDraft(draft, categories);
    setErrors(result.errors);
    if (!result.valid) return;

    // Ссылка закрывает второй submit ещё до следующей перерисовки React.
    submitting.current = true;
    try {
      const saved = await onSave(result.value);
      // При ошибке черновик остаётся в полях, чтобы его не вводить повторно.
      if (saved && !initialTask) setDraft(emptyDraft());
    } catch (error) {
      setErrors({ submit: error.message || 'Ошибка сохранения.' });
    } finally {
      submitting.current = false;
    }
  }

  return (
    <section className="panel">
      <h2>{initialTask ? 'Редактирование задачи' : 'Новая задача'}</h2>
      <form onSubmit={submit} noValidate>
        <fieldset disabled={disabled}>
          <legend className="sr-only">Поля задачи</legend>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="title">Название</label>
              <input
                id="title" name="title" value={draft.title} onChange={change}
                aria-invalid={Boolean(errors.title)} aria-describedby="title-error"
              />
              <p id="title-error" className="field-error">{errors.title}</p>
            </div>
            <div className="field">
              <label htmlFor="priority">Приоритет</label>
              <select
                id="priority" name="priority" value={draft.priority} onChange={change}
                aria-invalid={Boolean(errors.priority)} aria-describedby="priority-error"
              >
                <option value="low">Низкий</option>
                <option value="medium">Средний</option>
                <option value="high">Высокий</option>
              </select>
              <p id="priority-error" className="field-error">{errors.priority}</p>
            </div>
            <div className="field">
              <label htmlFor="categoryId">Категория</label>
              <select
                id="categoryId" name="categoryId" value={draft.categoryId} onChange={change}
                aria-invalid={Boolean(errors.categoryId)} aria-describedby="category-error"
              >
                {categories.map(category => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
              <p id="category-error" className="field-error">{errors.categoryId}</p>
            </div>
          </div>
          <div className="actions">
            <button type="submit">Сохранить</button>
            {initialTask && <button type="button" className="secondary" onClick={onCancel}>Отмена</button>}
          </div>
        </fieldset>
        {errors.submit && <p className="error" role="alert">{errors.submit}</p>}
      </form>
    </section>
  );
}
