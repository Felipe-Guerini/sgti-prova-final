"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
      });
      
      if (res.ok) {
        setSuccess(true);
        // Aguarda 2 segundos para o usuário ler a mensagem de sucesso e manda pro login
        setTimeout(() => router.push("/login"), 2000); 
      } else {
        setError("Erro ao registrar. Este e-mail já pode estar em uso.");
      }
    } catch (err) {
      setError("Erro ao conectar com o servidor.");
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <form onSubmit={handleRegister} className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 w-full max-w-sm">
        <h1 className="text-2xl font-bold mb-6 text-center text-gray-800 dark:text-gray-100">Criar Nova Conta</h1>
        
        {error && <p className="text-red-500 text-sm mb-4 bg-red-50 dark:bg-red-900/30 p-2 rounded">{error}</p>}
        {success && <p className="text-green-500 text-sm mb-4 bg-green-50 dark:bg-green-900/30 p-2 rounded">Conta criada com sucesso! Redirecionando...</p>}
        
        <input 
          type="text" 
          placeholder="Seu Nome" 
          value={name} 
          onChange={e => setName(e.target.value)} 
          className="w-full mb-4 p-3 border rounded-lg dark:bg-gray-700 dark:text-white dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500" 
          required 
        />
        
        <input 
          type="email" 
          placeholder="E-mail" 
          value={email} 
          onChange={e => setEmail(e.target.value)} 
          className="w-full mb-4 p-3 border rounded-lg dark:bg-gray-700 dark:text-white dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500" 
          required 
        />
        
        <input 
          type="password" 
          placeholder="Senha" 
          value={password} 
          onChange={e => setPassword(e.target.value)} 
          className="w-full mb-6 p-3 border rounded-lg dark:bg-gray-700 dark:text-white dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500" 
          required 
        />
        
        <button type="submit" className="w-full bg-green-600 text-white p-3 rounded-lg font-medium hover:bg-green-700 transition-colors mb-4">
          Cadastrar
        </button>

        <p className="text-center text-sm text-gray-600 dark:text-gray-400">
          Já tem uma conta? <Link href="/login" className="text-indigo-600 hover:underline">Faça login</Link>
        </p>
      </form>
    </div>
  );
}