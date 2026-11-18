export class ApiError extends Error {
  constructor(message, {
    kind,
    status = null,
    code = null,
    details = null,
    url = null,
    cause,
  } = {}) {
    super(message, cause === undefined ? undefined : { cause });
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
    this.code = code;
    this.details = details;
    this.url = url;
  }
}

// Создаёт URL относительно baseUrl и добавляет непустые параметры query.
// Значения кодируются средствами URL и URLSearchParams, а не вручную.
export function buildUrl(baseUrl, path, query = {}) {
  const base = new URL(baseUrl);
  if (!["http:", "https:"].includes(base.protocol) || base.search || base.hash ||
      typeof path !== "string" || !path.trim() || /^https?:/i.test(path)) {
    throw new TypeError("Нужны абсолютный HTTP baseUrl и относительный path");
  }
  const url = new URL(base);
  url.pathname = `${base.pathname.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

// fetchFn передаётся явно, чтобы модуль можно было проверить без реальной сети.
// Возвращаемый объект: { requestJson(path, { query, signal, timeoutMs } = {}) }.
export function createApiClient({
  baseUrl,
  fetchFn = globalThis.fetch,
  timeoutMs = 2000,
} = {}) {
  try {
    const parsed = new URL(baseUrl);
    if (!["http:", "https:"].includes(parsed.protocol) || parsed.search || parsed.hash) {
      throw new TypeError("Неверный адрес API");
    }
  } catch {
    throw new TypeError("baseUrl должен быть абсолютным HTTP-адресом");
  }
  if (typeof fetchFn !== "function" || !Number.isSafeInteger(timeoutMs) || timeoutMs <= 0) {
    throw new TypeError("Неверная функция fetch или timeoutMs");
  }

  async function requestJson(path, {
    method = "GET", query = {}, body, signal, timeoutMs: customTimeout = timeoutMs,
  } = {}) {
    if (!Number.isSafeInteger(customTimeout) || customTimeout <= 0) {
      throw new TypeError("timeoutMs должен быть положительным целым числом");
    }
    if (typeof method !== "string") throw new TypeError("Некорректный метод HTTP");
    const httpMethod = method.toUpperCase();
    if (!["GET", "POST", "PATCH", "DELETE"].includes(httpMethod)) {
      throw new TypeError("Неподдерживаемый HTTP-метод");
    }
    if (httpMethod === "GET" && body !== undefined) {
      throw new TypeError("GET не должен содержать body");
    }
    const url = buildUrl(baseUrl, path, query);
    const controller = new AbortController();
    let timedOut = false;
    const abortExternally = () => controller.abort(signal.reason);
    if (signal) {
      if (signal.aborted) abortExternally();
      else signal.addEventListener("abort", abortExternally, { once: true });
    }
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort(new Error("Превышено время ожидания"));
    }, customTimeout);
    try {
      const headers = { Accept: "application/json" };
      const init = { method: httpMethod, headers, signal: controller.signal };
      if (body !== undefined) {
        init.body = JSON.stringify(body);
        headers["Content-Type"] = "application/json";
      }
      const response = await fetchFn(url, init);
      if (!(response instanceof Response)) {
        throw new ApiError("Сервер вернул некорректный Response", { kind: "invalid-response", url });
      }
      if (!response.ok) {
        let errorData;
        if (response.headers.get("content-type")?.includes("application/json")) {
          try { errorData = (await response.json())?.error; } catch { /* статус важнее тела */ }
        }
        throw new ApiError(errorData?.message || `HTTP ${response.status}`, {
          kind: "http", status: response.status, code: errorData?.code ?? null,
          details: errorData?.details ?? null, url,
        });
      }
      if (response.status === 204) return null;
      if (!response.headers.get("content-type")?.toLowerCase().includes("application/json")) {
        throw new ApiError("Ожидался ответ JSON", { kind: "invalid-response", url });
      }
      try {
        return await response.json();
      } catch (cause) {
        throw new ApiError("Не удалось прочитать JSON", { kind: "invalid-response", url, cause });
      }
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (timedOut) throw new ApiError("Превышено время запроса", { kind: "timeout", url, cause: error });
      if (controller.signal.aborted) {
        throw new ApiError("Запрос отменён", { kind: "aborted", url, cause: error });
      }
      throw new ApiError("Ошибка сети", { kind: "network", url, cause: error });
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort", abortExternally);
    }
  }
  return { requestJson };
}
