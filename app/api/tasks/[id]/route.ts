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

// Buscar uma tarefa específica
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const userId = verifyAuth(req);
  if (!userId) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

  const { id } = await params;

  try {
    const task = await prisma.task.findUnique({
      where: { id, userId }
    });

    if (!task) return NextResponse.json({ error: 'Tarefa não encontrada' }, { status: 404 });

    return NextResponse.json(task, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao buscar tarefa' }, { status: 500 });
  }
}

// Atualizar o status ou dados da tarefa (Ex: Concluir tarefa)
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const userId = verifyAuth(req);
  if (!userId) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

  const { id } = await params;

  try {
    const body = await req.json();
    const { status } = body;

    const updatedTask = await prisma.task.update({
      where: { id, userId },
      data: { status }
    });

    return NextResponse.json(updatedTask, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao atualizar tarefa' }, { status: 500 });
  }
}

// Deletar tarefa
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const userId = verifyAuth(req);
  if (!userId) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

  const { id } = await params;

  try {
    await prisma.task.delete({
      where: { id, userId }
    });
    return NextResponse.json({ message: 'Tarefa deletada com sucesso' }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao deletar tarefa' }, { status: 500 });
  }
}