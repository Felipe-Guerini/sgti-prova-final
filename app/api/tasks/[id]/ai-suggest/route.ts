import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    
    const token = authHeader.split(" ")[1];
    let userId;
    try {
      const decoded = jwt.verify(token, process.env.NEXTAUTH_SECRET || "") as { userId: string };
      userId = decoded.userId;
    } catch {
      return NextResponse.json({ error: "Token inválido" }, { status: 401 });
    }

    const { id } = await params;

    const task = await prisma.task.findUnique({
      where: { id, userId }
    });

    if (!task) return NextResponse.json({ error: "Tarefa não encontrada" }, { status: 404 });

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const prompt = `Analise a seguinte tarefa:
    Título: ${task.title}
    Descrição: ${task.description || "Sem descrição"}
    Prioridade atual: ${task.priority}

    Retorne APENAS um JSON válido com a seguinte estrutura:
    {
      "priority": "HIGH" | "MEDIUM" | "LOW",
      "category": "string curta (ex: Estudos, Trabalho, Pessoal)",
      "summary": "resumo de 1 linha melhorando a clareza do título",
      "justification": "justificativa em até 2 linhas de porque você escolheu essa prioridade e categoria"
    }`;

    const result = await model.generateContent(prompt);
    let aiResponseText = result.response.text();
    
    // Limpa a formatação de markdown se a IA colocar
    aiResponseText = aiResponseText.replace(/```json/g, "").replace(/```/g, "").trim();

    const aiAnalysis = JSON.parse(aiResponseText);

    return NextResponse.json(aiAnalysis, { status: 200 });
  } catch (error) {
    console.error("Erro na IA:", error);
    return NextResponse.json({ error: "Falha ao gerar sugestão" }, { status: 500 });
  }
}