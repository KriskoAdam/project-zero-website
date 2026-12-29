import { NextResponse } from 'next/server';
import {
  integrationAuthorized,
  integrationErrorResponse,
  removeIntegrationTask,
} from '@/lib/integration-tasks';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!(await integrationAuthorized(request))) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const { id } = await context.params;
  try {
    await removeIntegrationTask(id);
    return NextResponse.json({ ok: true, id });
  } catch (error) {
    const result = integrationErrorResponse(error);
    return NextResponse.json({ error: result.code }, { status: result.status });
  }
}
