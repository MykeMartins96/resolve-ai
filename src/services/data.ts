import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
export const statuses = ["Aberto", "Em andamento", "Resolvido"],
  priorities = ["Baixa", "Média", "Alta", "Urgente"],
  categories = [
    "Acesso",
    "Financeiro",
    "Integrações",
    "Suporte técnico",
    "Produto",
    "Outros",
  ];
export type Customer = {
  id: string;
  name: string;
  email: string;
  company: string;
  phone: string;
  demo?: boolean;
};
export type Ticket = {
  id: number;
  customerId: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  category: string;
  createdAt: number;
  updatedAt: number;
  solution?: string;
  demo?: boolean;
};
export const now = Date.now(),
  day = 86400000;
export function seed() {
  const clients: Customer[] =
    "Mariana Costa,Lucas Almeida,Fernanda Lima,Rafael Oliveira,Beatriz Santos,Pedro Martins,Camila Souza,André Dias"
      .split(",")
      .map((name, i) => ({
        name,
        id: String(i),
        email: name.split(" ")[0].toLowerCase() + "@example.com",
        phone: "",
        company: "",
        demo: true,
      }));
  const titles = [
    "Erro ao acessar a plataforma",
    "Cobrança duplicada na fatura",
    "Integração com API externa",
    "Lentidão no sistema",
    "Atualização de cadastro",
    "Dúvida sobre o plano",
    "Recuperação de senha",
    "Falha na exportação de dados",
  ];
  // Distribuição diária dos exemplos, do dia atual para trás.
  const dates = [
    8, 6, 4, 7, 5, 3, 4, 6, 4, 2, 3, 5, 7, 4, 3, 4, 2, 5, 6, 3, 2, 4, 5, 3, 2,
    3, 5, 4, 2, 4, 3, 3,
  ].flatMap((n, d) =>
    Array.from(
      { length: n },
      (_, i) =>
        now -
        d * day -
        (d
          ? i * 35 * 60000
          : ((now - new Date(now).setHours(0, 0, 0, 0)) * (i + 1)) / 10),
    ),
  );
  const tickets: Ticket[] = Array.from({ length: 128 }, (_, i) => {
    const createdAt = dates[i];
    const k = i % 8;
    return {
      id: 1048 - i,
      customerId: String((k + Math.floor(i / 8)) % 8),
      title: titles[k],
      description: [
        "A tela volta ao login mesmo após informar a senha correta.",
        "A mensalidade aparece duas vezes no extrato.",
        "A sincronização de pedidos parou de funcionar.",
        "Os relatórios levam vários minutos para abrir.",
        "Preciso alterar o endereço da empresa.",
        "Como posso adicionar mais usuários?",
        "O e-mail para redefinir a senha não chegou.",
        "O arquivo CSV é gerado sem registros.",
      ][k],
      category: categories[[0, 1, 2, 3, 4, 1, 0, 3][k]],
      priority: priorities[[2, 3, 1, 2, 0, 1, 1, 0][k]],
      status:
        statuses[
          i < 8
            ? [0, 1, 2, 1, 2, 2, 2, 2][k]
            : [0, 1, 2, 1, 2, 0, 2, 2, 1, 2, 2][
                (i * 7 + Math.floor(i / 9)) % 11
              ]
        ],
      createdAt,
      updatedAt: createdAt,
      demo: true,
    };
  });
  return { clients, tickets, next: 1049, imported: false };
}
export type Data = ReturnType<typeof seed>;
export async function importUsers() {
  const { data } = await axios.get<
    {
      id: number;
      name: string;
      email: string;
      phone: string;
      company: { name: string };
    }[]
  >("https://jsonplaceholder.typicode.com/users", { timeout: 7000 });
  return data.map((u) => ({
    id: "api" + u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    company: u.company.name,
    demo: true,
  }));
}
export function useStored<T>(key: string, initial: () => T) {
  const [value, set] = useState<T>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) ?? "null") ?? initial();
    } catch {
      return initial();
    }
  });
  function save(next: T) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      set(next);
    } catch {
      toast.error("Não foi possível salvar no navegador.");
    }
  }
  return [value, save] as const;
}
