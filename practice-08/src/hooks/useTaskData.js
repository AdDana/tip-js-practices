import { useEffect, useRef, useState } from 'react';

// Этот хук связывает React с сервером: загружает список и сохраняет изменения.
export function useTaskData({ api, filters }) {
  const [snapshot, setSnapshot] = useState({
    tasks: [], categories: [], meta: { total: 0 },
  });
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [mutationError, setMutationError] = useState(null);
  const [pending, setPending] = useState(false);
  const [revision, setRevision] = useState(0);

  // Ref меняется сразу, не дожидаясь следующего рендера.
  const mounted = useRef(false);
  const mutationController = useRef(null);
  const { q, completed, priority, categoryId } = filters;

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (mutationController.current) {
        mutationController.current.abort();
        mutationController.current = null;
      }
    };
  }, []);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setStatus('loading');
    setError(null);

    async function load() {
      try {
        const result = await api.loadInitialData(
          { q, completed, priority, categoryId },
          { signal: controller.signal },
        );
        // Даже если сервер проигнорировал отмену, старый ответ не принимаем.
        if (!active || controller.signal.aborted) return;
        setSnapshot(result);
        setStatus('ready');
      } catch (loadError) {
        if (!active || controller.signal.aborted || loadError.kind === 'aborted') return;
        setError(loadError);
        setStatus('error');
        // Последний успешный snapshot оставляем на странице.
      }
    }

    load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [api, q, completed, priority, categoryId, revision]);

  function refresh() {
    if (mounted.current) setRevision(number => number + 1);
  }

  // Общие шаги для POST, PATCH и DELETE написаны в одном месте.
  async function mutate(operation) {
    if (!mounted.current || mutationController.current) return false;

    const controller = new AbortController();
    mutationController.current = controller;
    setPending(true);
    setMutationError(null);

    try {
      await operation(controller.signal);
      if (!mounted.current || controller.signal.aborted) return false;

      // Следующий GET получает список с сервера и использует текущие фильтры.
      setRevision(number => number + 1);
      return true;
    } catch (saveError) {
      if (mounted.current && !controller.signal.aborted && saveError.kind !== 'aborted') {
        setMutationError(saveError);
      }
      return false;
    } finally {
      // Старый запрос не должен снять блокировку у нового запроса.
      if (mutationController.current === controller) {
        mutationController.current = null;
        if (mounted.current) setPending(false);
      }
    }
  }

  function saveTask(id, value) {
    return mutate(signal => {
      if (id === null) return api.createTask(value, { signal });
      return api.updateTask(id, value, { signal });
    });
  }

  function toggleTask(task) {
    return mutate(signal => api.setTaskCompleted(task.id, !task.completed, { signal }));
  }

  function deleteTask(id) {
    return mutate(signal => api.deleteTask(id, { signal }));
  }

  function resetData() {
    return mutate(signal => api.resetDemoData({ signal }));
  }

  return {
    snapshot, status, error, mutationError, pending,
    refresh, saveTask, toggleTask, deleteTask, resetData,
  };
}
