/** Erreur portant le code HTTP à renvoyer au client. */
export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

/** GET qui échoue avec une erreur 502 si le service externe ne répond pas correctement. */
export async function fetchExternal(
  url: string,
  init: RequestInit,
  serviceName: string,
): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(url, { ...init, signal: AbortSignal.timeout(30_000) });
  } catch {
    throw new HttpError(502, `${serviceName} est injoignable.`);
  }
  if (!response.ok) {
    throw new HttpError(502, `${serviceName} a répondu avec le code ${response.status}.`);
  }
  return response;
}
