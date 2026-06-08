export async function apiGet<T>(path: string) {
  const response = await fetch(path);

  if (!response.ok) {
    throw new Error(await responseMessage(response));
  }

  return (await response.json()) as T;
}

export async function apiPost<TResponse, TPayload>(
  path: string,
  payload: TPayload,
) {
  const response = await fetch(path, {
    body: JSON.stringify(payload),
    headers: { 'Content-Type': 'application/json' },
    method: 'POST',
  });

  if (!response.ok) {
    throw new Error(await responseMessage(response));
  }

  return (await response.json()) as TResponse;
}

export async function apiPatch<TResponse, TPayload>(
  path: string,
  payload: TPayload,
) {
  const response = await fetch(path, {
    body: JSON.stringify(payload),
    headers: { 'Content-Type': 'application/json' },
    method: 'PATCH',
  });

  if (!response.ok) {
    throw new Error(await responseMessage(response));
  }

  return (await response.json()) as TResponse;
}

async function responseMessage(response: Response) {
  try {
    const data = (await response.json()) as { message?: string };
    return data.message ?? response.statusText;
  } catch {
    return response.statusText;
  }
}
