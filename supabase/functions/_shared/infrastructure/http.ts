import { corsHeaders } from './cors.ts';
import {
  ConfigurationError,
  DomainError,
  ForbiddenError,
  UnauthorizedError,
  ValidationError,
} from '../domain/errors.ts';

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  });
}

export function optionsResponse(): Response {
  return new Response('ok', { headers: corsHeaders });
}

export function errorToHttpResponse(err: unknown): Response {
  if (err instanceof ValidationError) {
    return jsonResponse({ error: err.message, code: err.code }, 400);
  }
  if (err instanceof UnauthorizedError) {
    return jsonResponse({ error: err.message, code: err.code }, 401);
  }
  if (err instanceof ForbiddenError) {
    return jsonResponse({ error: err.message, code: err.code }, 403);
  }
  if (err instanceof ConfigurationError) {
    return jsonResponse({ error: err.message, code: err.code }, 500);
  }
  if (err instanceof DomainError) {
    return jsonResponse({ error: err.message, code: err.code }, 422);
  }

  const message = err instanceof Error ? err.message : 'Unexpected server error';
  return jsonResponse({ error: message, code: 'INTERNAL_ERROR' }, 500);
}
