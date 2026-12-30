import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  NavLink,
  Link,
  Routes,
  Route,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  LayoutDashboard,
  Ticket as TicketIcon,
  Users,
  Sparkles,
  Settings,
  Menu,
  Bell,
  Search,
  ChevronDown,
  PanelLeft,
  ArrowUpRight,
  Layers,
} from "lucide-react";
import { Toaster } from "react-hot-toast";
import { Context, Credits } from "./components/UI";
import { seed, useStored, type Ticket } from "./services/data";
import { lazy, Suspense } from "react";
const Dashboard = lazy(() => import("./pages/Dashboard"));
import { Tickets, Details, Editor, Customers } from "./pages/Records";
import Assistant, { mode } from "./pages/Assistant";
import "@fontsource-variable/inter";
import Styles from "./styles";
const links = [
  ["/", "Dashboard", LayoutDashboard],
  ["/chamados", "Chamados", TicketIcon],
  ["/clientes", "Clientes", Users],
  ["/assistente", "Assistente IA", Sparkles],
  ["/configuracoes", "Configurações", Settings],
] as const;
function App() {
  const [db, save] = useStored("resolve.data", seed),
    [dark, theme] = useStored("resolve.dark", () => false);
  const [editing, edit] = useState<Ticket | "new">(),
    [menu, toggle] = useState(false),
    [alerts, show] = useState(false);
  const { pathname } = useLocation(),
    go = useNavigate();
  useEffect(() => {
    toggle(false);
    show(false);
    window.scrollTo(0, 0);
  }, [pathname]);
  const urgent = db.tickets.filter(
    (t) => t.priority === "Urgente" && t.status !== "Resolvido",
  );
  return (
    <Context.Provider value={{ db, save, edit }}>
      <Styles $dark={dark} />
      <Toaster />
      <div className={menu ? "toggle" : ""}>
        {menu && (
          <button
            className="mask"
            aria-label="Fechar menu"
            onClick={() => toggle(false)}
          />
        )}
        <aside>
          <Link className="logo" to="/">
            <i>
              <Layers />
            </i>
            Resolve<b>AI</b>
          </Link>
          <small>MENU PRINCIPAL</small>
          {links.map(([url, label, Icon]) => (
            <NavLink key={url} to={url}>
              <Icon />
              {label}
              {url === "/assistente" && <em>IA</em>}
            </NavLink>
          ))}
          <Link className="promo" to="/assistente">
            <Sparkles />
            <strong>Assistente IA</strong>
            <p>Encontre soluções para seus chamados com IA.</p>
            <span>
              Abrir assistente <ArrowUpRight />
            </span>
            <svg viewBox="0 0 200 60">
              {Array.from({ length: 24 }, (_, i) => (
                <path
                  key={i}
                  d={`M-5 ${30 + i} C60 ${-40 + i * 4} 105 ${110 - i * 3} 210 ${i}`}
                  fill="none"
                  stroke="#9984ff"
                  strokeWidth=".6"
                />
              ))}
            </svg>
          </Link>
          <div className="demo">●  Ambiente de demonstração</div>
        </aside>
        <section>
          <header>
            <button aria-label="Menu" onClick={() => toggle(!menu)}>
              <Menu className="mobile" />
              <PanelLeft className="desktop" />
            </button>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                go(
                  "/chamados?q=" +
                    encodeURIComponent(
                      new FormData(e.currentTarget).get("q") as string,
                    ),
                );
                e.currentTarget.reset();
              }}
            >
              <Search />
              <input
                name="q"
                aria-label="Buscar chamados"
                placeholder="Buscar chamados..."
              />
            </form>
            <button
              aria-label="Notificações"
              className="bell"
              onClick={() => show(!alerts)}
            >
              <Bell />
              {!!urgent.length && <i />}
            </button>
            {alerts && (
              <article className="alerts">
                <h2>{urgent.length} chamados urgentes pendentes</h2>
                {urgent.map((t) => (
                  <Link
                    key={t.id}
                    to={"/chamados/" + t.id}
                    onClick={() => show(false)}
                  >
                    #{t.id} {t.title}
                  </Link>
                ))}
              </article>
            )}
            <Link to="/configuracoes" className="profile">
              <b>MS</b>
              <div>
                Myke Santana<small>Administrador</small>
              </div>
              <ChevronDown />
            </Link>
          </header>
          <main>
            <Routes>
              <Route
                path="/"
                element={
                  <Suspense
                    fallback={<p role="status">Carregando indicadores…</p>}
                  >
                    <Dashboard />
                  </Suspense>
                }
              />
              <Route path="/chamados" element={<Tickets />} />
              <Route path="/chamados/:id" element={<Details />} />
              <Route path="/clientes" element={<Customers />} />
              <Route path="/assistente" element={<Assistant />} />
              <Route
                path="/configuracoes"
                element={
                  <>
                    <h1>Configurações</h1>
                    <article>
                      <h2>Perfil demonstrativo</h2>
                      <p>Myke Santana · Administrador</p>
                      <label>
                        <input
                          type="checkbox"
                          checked={dark}
                          onChange={() => theme(!dark)}
                        />{" "}
                        Tema escuro
                      </label>
                      <h2>ResolveAI · Central Inteligente de Atendimento</h2>
                      <p>Versão 1.0 · Dados armazenados neste navegador</p>
                      Google Gemini · {mode}
                      <Credits />
                    </article>
                  </>
                }
              />
              <Route
                path="*"
                element={<Link to="/">Voltar ao dashboard</Link>}
              />
            </Routes>
            <Credits />
          </main>
        </section>
      </div>
      {editing && <Editor ticket={editing} close={() => edit(undefined)} />}
    </Context.Provider>
  );
}
createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
