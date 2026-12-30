import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  Link,
  useParams,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import toast from "react-hot-toast";
import { Sparkles, Plus } from "lucide-react";
import {
  categories,
  statuses,
  priorities,
  importUsers,
  type Ticket,
  type Customer,
} from "../services/data";
import { List, Modal, New, useDB } from "../components/UI";
import { ask, mode } from "../services/ai";
const options = (items: string[]) =>
  items.map((v) => <option key={v}>{v}</option>);
type Close = { close: () => void };
const needed = { required: true, pattern: /\S/ };
const invalid = () => {
  toast.error("Confira os campos obrigatórios e o formato do e-mail.");
};
export function Editor({ ticket, close }: Close & { ticket: Ticket | "new" }) {
  const { db, save } = useDB(),
    fresh = ticket === "new";
  const { register, handleSubmit } = useForm<Ticket>({
    defaultValues: fresh ? { priority: "Média" } : ticket,
  });
  return (
    <Modal title={fresh ? "Novo chamado" : "Editar chamado"} close={close}>
      <form
        onSubmit={handleSubmit((v) => {
          const time = Date.now();
          const item = {
            ...v,
            id: fresh ? db.next : ticket.id,
            createdAt: fresh ? time : ticket.createdAt,
            updatedAt: time,
          };
          save({
            ...db,
            next: db.next + Number(fresh),
            tickets: fresh
              ? [item, ...db.tickets]
              : db.tickets.map((t) => (t.id === item.id ? item : t)),
          });
          close();
          toast.success("Chamado salvo");
        }, invalid)}
      >
        <label>
          Cliente
          <select {...register("customerId", needed)}>
            <option value="">Selecione um cliente</option>
            {db.clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} — {c.email}
              </option>
            ))}
          </select>
        </label>
        <label>
          Título
          <input {...register("title", needed)} />
        </label>
        <label>
          Descrição
          <textarea {...register("description", needed)} />
        </label>
        <label>
          Categoria
          <select {...register("category")}>{options(categories)}</select>
        </label>
        <label>
          Prioridade
          <select {...register("priority")}>{options(priorities)}</select>
        </label>
        <label>
          Status<select {...register("status")}>{options(statuses)}</select>
        </label>
        <button className="primary">Salvar chamado</button>
      </form>
    </Modal>
  );
}
const matches = (q: string, ...fields: string[]) =>
  fields.join(" ").toLowerCase().includes(q.toLowerCase().trim());
export function Tickets() {
  const { db } = useDB(),
    [params, set] = useSearchParams();
  const q = params.get("q") || "";
  const [filters, change] = useState(["", "", ""]);
  return (
    <>
      <div className="row">
        <h1>Chamados</h1>
        <New />
      </div>
      <article>
        <div className="filters">
          <input
            placeholder="Pesquisar chamados"
            value={q}
            onChange={(e) => set({ q: e.target.value }, { replace: true })}
          />
          {[statuses, categories, priorities].map((arr, i) => (
            <select
              key={i}
              aria-label={["Status", "Categoria", "Prioridade"][i]}
              value={filters[i]}
              onChange={(e) =>
                change(filters.map((s, j) => (i === j ? e.target.value : s)))
              }
            >
              <option value="">
                {
                  [
                    "Todos os status",
                    "Todas as categorias",
                    "Todas as prioridades",
                  ][i]
                }
              </option>
              {options(arr)}
            </select>
          ))}
        </div>
        <List
          tickets={db.tickets.filter((t) => {
            const c = db.clients.find((c) => c.id === t.customerId);
            return (
              matches(
                q,
                t.title,
                t.description,
                "#" + t.id,
                c?.name || "",
                c?.email || "",
              ) &&
              filters.every(
                (s, i) => !s || s === [t.status, t.category, t.priority][i],
              )
            );
          })}
        />
      </article>
    </>
  );
}
export function Details() {
  const { db, save, edit } = useDB(),
    { id } = useParams(),
    go = useNavigate();
  const t = db.tickets.find((t) => String(t.id) === id);
  const [busy, wait] = useState(false),
    [draft, set] = useState("");
  if (!t) return <Link to="/chamados">Chamado não encontrado · Voltar</Link>;
  const c = db.clients.find((c) => c.id === t.customerId)!;
  function update(patch: Partial<Ticket>) {
    save({
      ...db,
      tickets: db.tickets.map((v) =>
        String(v.id) === id ? { ...v, ...patch, updatedAt: Date.now() } : v,
      ),
    });
    toast.success("Chamado atualizado");
  }
  return (
    <>
      <Link to="/chamados">← Chamados</Link>
      <article>
        <p>
          #{id} {t.demo && "· Demonstração"} · {t.category} · Prioridade{" "}
          {t.priority.toLowerCase()}
        </p>
        <h1>{t.title}</h1>
        <p>
          {c.name} · {c.email}
        </p>
        <pre>{t.description}</pre>
        <p>
          Criação em {new Date(t.createdAt).toLocaleString("pt-BR")} ·
          Atualização em {new Date(t.updatedAt).toLocaleString("pt-BR")}
        </p>
        <div className="filters">
          <select
            aria-label="Status"
            value={t.status}
            onChange={(e) => update({ status: e.target.value })}
          >
            {options(statuses)}
          </select>
          <button onClick={() => edit(t)}>Editar</button>
          <button
            className="danger"
            onClick={() => {
              if (confirm("Excluir este chamado?")) {
                save({
                  ...db,
                  tickets: db.tickets.filter((v) => v.id !== t.id),
                });
                go("/chamados");
                toast.success("Chamado excluído");
              }
            }}
          >
            Excluir
          </button>
        </div>
      </article>
      <article>
        <h2>Assistente IA · {mode}</h2>
        <pre>{t.solution}</pre>
        <button
          className="primary"
          disabled={busy}
          onClick={async () => {
            wait(true);
            try {
              set(await ask(t.title + " " + t.description, db.tickets));
            } catch {
              toast.error("Falha ao analisar. Tente novamente.");
            } finally {
              wait(false);
            }
          }}
        >
          <Sparkles />
          {busy ? "Analisando…" : "Analisar com IA"}
        </button>
        {draft && (
          <>
            <textarea
              aria-label="Sugestão"
              value={draft}
              onChange={(e) => set(e.target.value)}
            />
            <button
              disabled={!draft.trim()}
              onClick={() => {
                update({ solution: mode + "\n" + draft });
                set("");
              }}
            >
              Aplicar sugestão
            </button>
            <button onClick={() => set("")}>Descartar</button>
          </>
        )}
      </article>
    </>
  );
}
function ClientForm({ client, close }: Close & { client: Customer }) {
  const { db, save } = useDB();
  const { register, handleSubmit } = useForm<Customer>({
    defaultValues: client,
  });
  return (
    <Modal title={client.id ? "Editar cliente" : "Novo cliente"} close={close}>
      <form
        noValidate
        onSubmit={handleSubmit((v) => {
          if (
            db.clients.some(
              (c) =>
                v.id !== c.id &&
                c.email.toLowerCase() === v.email.toLowerCase(),
            )
          )
            return toast.error("E-mail já cadastrado");
          save({
            ...db,
            clients: v.id
              ? db.clients.map((c) => (c.id === v.id ? v : c))
              : [{ ...v, id: String(Date.now()) }, ...db.clients],
          });
          close();
          toast.success("Cliente salvo");
        }, invalid)}
      >
        <label>
          Nome
          <input {...register("name", needed)} />
        </label>
        <label>
          E-mail
          <input
            type="email"
            {...register("email", {
              required: true,
              pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            })}
          />
        </label>
        <label>
          Telefone
          <input {...register("phone")} />
        </label>
        <label>
          Empresa
          <input {...register("company")} />
        </label>
        <button className="primary">Salvar cliente</button>
      </form>
    </Modal>
  );
}
export function Customers() {
  const { db, save } = useDB();
  const [q, search] = useState(""),
    [client, edit] = useState<Customer>(),
    [history, view] = useState<Customer>(),
    [loading, wait] = useState(!db.imported);
  useEffect(() => {
    if (!loading) return;
    let active = true;
    importUsers()
      .then((users) => {
        if (active)
          save({
            ...db,
            imported: true,
            clients: [
              ...db.clients,
              ...users.filter(
                (u) => !db.clients.some((c) => c.email === u.email),
              ),
            ],
          });
      })
      .catch(() => {
        if (active)
          toast.error(
            "Falha na importação. Os clientes locais continuam disponíveis.",
          );
      })
      .finally(() => {
        if (active) wait(false);
      });
    return () => {
      active = false;
    };
  }, [loading, db]);
  const results = db.clients.filter((c) =>
    matches(q, c.name, c.email, c.company),
  );
  return (
    <>
      <div className="row">
        <h1>Clientes</h1>
        <button
          className="primary"
          onClick={() =>
            edit({ id: "", email: "", name: "", company: "", phone: "" })
          }
        >
          <Plus />
          Novo cliente
        </button>
      </div>
      <div className="filters">
        <input
          placeholder="Pesquisar clientes"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        {!db.imported && (
          <button disabled={loading} onClick={() => wait(true)}>
            {loading ? "Importando…" : "Importar exemplos"}
          </button>
        )}
      </div>
      {!results.length && <p>Nenhum cliente encontrado.</p>}
      {results.map((c) => (
        <article key={c.id}>
          <div className="row">
            <div>
              <h2>
                {c.name} {c.demo && <small>· Demonstração</small>}
              </h2>
              <p>{[c.email, c.phone, c.company].filter(Boolean).join(" · ")}</p>
            </div>
            <div className="filters">
              <button onClick={() => view(c)}>Histórico</button>
              <button onClick={() => edit(c)}>Editar</button>
              <button
                className="danger"
                onClick={() => {
                  if (db.tickets.some((t) => t.customerId === c.id))
                    return toast.error(
                      "Transfira os chamados deste cliente antes de excluí-lo.",
                    );
                  if (confirm("Excluir cliente?")) {
                    save({
                      ...db,
                      clients: db.clients.filter((v) => v.id !== c.id),
                    });
                    toast.success("Cliente excluído");
                  }
                }}
              >
                Excluir
              </button>
            </div>
          </div>
        </article>
      ))}
      {client && <ClientForm client={client} close={() => edit(undefined)} />}
      {history && (
        <Modal title={history.name} close={() => view(undefined)}>
          <List
            tickets={db.tickets.filter((t) => t.customerId === history.id)}
          />
        </Modal>
      )}
    </>
  );
}
