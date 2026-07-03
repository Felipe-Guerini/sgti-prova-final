import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcrypt';

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = await req.json();
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword }
    });
    
    return NextResponse.json({ message: 'Usuário registrado com sucesso', userId: user.id }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao registrar usuário' }, { status: 400 });
  }
}