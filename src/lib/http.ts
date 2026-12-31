import { NextResponse } from 'next/server';
import type { ZodError } from 'zod';

export function jsonOk<T>(
  data: T,
  status: number = 200,
  headers?: Record<string, string>
): NextResponse {
  return NextResponse.json(data, { status, headers });
}

export function jsonUnauthorized(): NextResponse {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}

export function jsonValidationError(error: ZodError): NextResponse {
  return NextResponse.json({ error: error.flatten() }, { status: 400 });
}

export function jsonServerError(err: unknown, fallbackMessage: string): NextResponse {
  return NextResponse.json(
    { error: err instanceof Error ? err.message : fallbackMessage },
    { status: 500 }
  );
}
