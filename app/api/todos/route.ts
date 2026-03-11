import { NextResponse } from 'next/server';
import prisma from '../../../lib/prisma';

export async function GET() {
  const todos = await prisma.todo.findMany({ orderBy: { createdAt: 'desc' } });
  return NextResponse.json(todos);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title } = body;
    if (!title || typeof title !== 'string') {
      return NextResponse.json({ error: 'Invalid title' }, { status: 422 });
    }
    const todo = await prisma.todo.create({ data: { title } });
    return NextResponse.json(todo, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
