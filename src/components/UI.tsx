import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Plus, X } from "lucide-react";
import { statuses, priorities, type Data, type Ticket } from "../services/data";
export const Context = createContext(
  {} as {
    db: Data;
    save: (d: Data) => void;
    edit: (v: Ticket | "new") => void;
  },
);
export const useDB = () => useContext(Context);
export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog aria-label={title} ref={ref} onCancel={close}>
      <div className="row">
        <h2>{title}</h2>
        <button aria-label="Fechar" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function New() {
  const { edit } = useDB();
  return (
    <button className="primary" onClick={() => edit("new")}>
      <Plus />
      Novo chamado
    </button>
  );
}
export function List({ tickets }: { tickets: Ticket[] }) {
  const { db } = useDB();
  return tickets.length ? (
    <div className="table">
      <table>
        <thead>
          <tr>
            {[
              "ID",
              "Chamado",
              "Cliente",
              "Prioridade",
              "Status",
              "Criação",
              "",
            ].map((t) => (
              <th key={t}>{t}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tickets.map((t) => (
            <tr
              key={t.id}
              onClick={(e) => e.currentTarget.querySelector("a")?.click()}
            >
              <td>#{t.id}</td>
              <td>
                <Link
                  onClick={(e) => e.stopPropagation()}
                  to={"/chamados/" + t.id}
                >
                  {t.title}
                </Link>
              </td>
              <td>{db.clients.find((c) => c.id === t.customerId)?.name}</td>
              <td>
                <span className={"pill p" + priorities.indexOf(t.priority)}>
                  {t.priority}
                </span>
              </td>
              <td>
                <span className={"pill s" + statuses.indexOf(t.status)}>
                  ●  {t.status}
                </span>
              </td>
              <td>{new Date(t.createdAt).toLocaleDateString("pt-BR")}</td>
              <td>
                <ChevronRight size={16} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <p>Nenhum chamado encontrado.</p>
  );
}
export function Credits() {
  return (
    <footer>
      Myke Santana Martins · Desenvolvedor Front-End · São Paulo, Brasil{" "}
      <a href="mailto:myke.msm@gmail.com">myke.msm@gmail.com</a>{" "}
      <a href="https://github.com/MykeMartins96">GitHub</a>{" "}
      <a href="https://www.linkedin.com/in/myke-santana-martins">LinkedIn</a>
    </footer>
  );
}
