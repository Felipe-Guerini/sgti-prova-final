import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import jwt from 'jsonwebtoken';

function verifyAuth(req: NextRequest) {
  const authHeader = req.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) return null;
  
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.NEXTAUTH_SECRET || '') as { userId: string };
    return decoded.userId;
  } catch (error) {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const userId = verifyAuth(req);
  if (!userId) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

  const searchParams = req.nextUrl.searchParams;
  const status = searchParams.get('status');

  try {
    const tasks = await prisma.task.findMany({
      where: {
        userId,
        ...(status && { status: status as any }),
      },
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(tasks);
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao buscar tarefas' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const userId = verifyAuth(req);
  if (!userId) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

  try {
    const body = await req.json();
    const { title, description, priority, category } = body;

    if (!title) {
      return NextResponse.json({ error: 'O título é obrigatório' }, { status: 400 });
    }

    const task = await prisma.task.create({
      data: { title, description, priority, category, userId },
    });

    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao criar tarefa' }, { status: 500 });
  }
}