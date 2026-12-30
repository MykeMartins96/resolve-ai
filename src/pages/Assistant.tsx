import { useState } from "react";
import { Copy, Send, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import { useDB } from "../components/UI";
import { useStored } from "../services/data";
import { ask, mode } from "../services/ai";
export { mode };
export default function Assistant() {
  const { db } = useDB(),
    [chat, save] = useStored<
      { question: string; reply: string; source: string }[]
    >("resolve.chat", () => []),
    [busy, wait] = useState(false),
    [message, set] = useState("");
  async function send(question: string) {
    if (!question.trim() || busy) return;
    wait(true);
    try {
      const reply = await ask(question, db.tickets);
      save([...chat, { question, reply, source: mode }]);
      set("");
    } catch {
      toast.error("Não foi possível consultar a IA. Verifique o endpoint.");
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <div className="row">
        <h1>Assistente IA</h1>
        <button
          disabled={busy || !chat.length}
          onClick={() => {
            if (confirm("Limpar a conversa?")) save([]);
          }}
        >
          Limpar conversa
        </button>
      </div>
      <article>
        <h2>
          <Sparkles /> {mode}
        </h2>
        <p>
          Descreva o problema sem incluir dados pessoais ou senhas. Revise as
          sugestões antes de usá-las.
        </p>
        {!chat.length && (
          <div className="filters">
            {[
              "Quais problemas são recorrentes?",
              "Analise uma falha de login",
              "Sugira uma resposta para cobrança duplicada",
            ].map((q) => (
              <button disabled={busy} key={q} onClick={() => send(q)}>
                {q}
              </button>
            ))}
          </div>
        )}
        {chat.map(({ question, reply, source }, i) => (
          <div key={i}>
            <pre className="question">{question}</pre>
            <b>{source}</b>
            <pre>{reply}</pre>
            <button
              onClick={() =>
                navigator.clipboard
                  .writeText(reply)
                  .then(() => toast.success("Resposta copiada"))
                  .catch(() => toast.error("Copie o texto manualmente"))
              }
            >
              <Copy />
              Copiar
            </button>
          </div>
        ))}
        {busy && <p role="status">Analisando…</p>}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(message);
          }}
        >
          <textarea
            disabled={busy}
            placeholder="Escreva sua mensagem…"
            value={message}
            onChange={(e) => set(e.target.value)}
          />
          <button className="primary" disabled={busy || !message.trim()}>
            <Send />
            Enviar
          </button>
        </form>
      </article>
    </>
  );
}
