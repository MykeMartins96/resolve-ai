import axios from "axios";
import { categories, type Ticket } from "./data";
const url = import.meta.env.VITE_AI_API_URL;
export const mode = url ? "Endpoint configurado" : "Demonstração";
export async function ask(message: string, tickets: Ticket[]) {
  const stats = categories
    .map((name) => ({
      name,
      count: tickets.filter((t) => t.category === name).length,
    }))
    .sort((a, b) => b.count - a.count);
  if (url) {
    if (
      new URL(url, location.href).protocol !== "https:" &&
      location.hostname !== "localhost"
    )
      throw Error();
    const { data } = await axios.post(
      url,
      { message, stats },
      { timeout: 30000 },
    );
    if (typeof data.reply !== "string" || !data.reply.trim()) throw Error();
    return data.reply as string;
  }
  await new Promise((r) => setTimeout(r, 650));
  if (/recorr|frequ|categorias/i.test(message))
    return (
      "Chamados por categoria\n" +
      stats.map((s) => s.name + " — " + s.count).join("\n") +
      "\nCompare as descrições antes de concluir que há uma causa comum."
    );
  const [category, cause, action] = /senha|login|acess/i.test(message)
    ? [
        "Acesso",
        "sessão expirada",
        "teste uma janela privada e confira se a conta está ativa",
      ]
    : /pagamento|fatura|cobran/i.test(message)
      ? [
          "Financeiro",
          "lançamento ainda em processamento",
          "compare datas e identificadores das transações antes de solicitar estorno",
        ]
      : /api|integra/i.test(message)
        ? [
            "Integrações",
            "permissão insuficiente",
            "verifique o código HTTP e as permissões da integração",
          ]
        : [
            "Suporte técnico",
            "configuração local ou instabilidade temporária",
            "registre o horário, a mensagem de erro e os passos para reproduzir o problema",
          ];
  return `Categoria sugerida — ${category}
Prioridade sugerida — ${/todos|indisponível|urgente/i.test(message) ? "Alta" : "Média"} (confirme o impacto)
Possível causa — ${cause}.
Próximo passo — ${action}.

Resposta sugerida
Olá! Agradecemos o contato. Para investigar, pode confirmar quando o problema começou e se ele ainda ocorre? Evite enviar senhas ou dados sensíveis.`;
}
