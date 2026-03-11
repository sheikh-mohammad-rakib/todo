import { NextResponse } from 'next/server';
import prisma from '../../../../lib/prisma';

export async function PATCH(request: Request, context: { params: any }) {
  const params = await context.params;
  const id = Number(params?.id);
  if (Number.isNaN(id)) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });

  try {
    const body = await request.json();
    const data: any = {};
    if (typeof body.title === 'string') data.title = body.title;
    // accept boolean or string booleans
    if (typeof body.completed === 'boolean') data.completed = body.completed;
    if (typeof body.completed === 'string') {
      if (body.completed === 'true' || body.completed === 'false') data.completed = body.completed === 'true';
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: 'No valid fields to update' }, { status: 422 });
    }

    const updated = await prisma.todo.update({ where: { id }, data });
    return NextResponse.json(updated);
  } catch (err) {
    console.error('PATCH /api/todos/[id] error:', err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: { params: any }) {
  const params = await context.params;
  const id = Number(params?.id);
  if (Number.isNaN(id)) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });

  try {
    await prisma.todo.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
}
