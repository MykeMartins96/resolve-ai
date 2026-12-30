import { useState } from "react";
import { Link } from "react-router-dom";
import {
  AreaChart,
  Area,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  XAxis,
  YAxis,
  PieChart,
  Pie,
  BarChart,
  Bar,
} from "recharts";
import {
  Ticket,
  Clock3,
  CircleCheck,
  Loader,
  ArrowRight,
  CalendarDays,
} from "lucide-react";
import { List, New, useDB } from "../components/UI";
import { categories, day, priorities, statuses } from "../services/data";
const colors = ["#4966ee", "#f59e22", "#8660ee", "#13b583"];
export default function Dashboard() {
  const {
      db: { tickets },
    } = useDB(),
    [period, set] = useState(30);
  const total = tickets.length;
  const counts = statuses.map((name, i) => ({
    name,
    value: tickets.filter((t) => t.status === name).length,
    fill: colors[i + 1],
  }));
  const series = Array.from({ length: period }, (_, i) => {
    const date = new Date(Date.now() - (period - i - 1) * day);
    const group = tickets.filter(
      (t) => new Date(t.createdAt).toDateString() === date.toDateString(),
    );
    return {
      date: date.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
      }),
      Criados: group.length,
      ...Object.fromEntries(
        statuses.map((s) => [s, group.filter((t) => t.status === s).length]),
      ),
    };
  });
  return (
    <>
      <div className="row">
        <div>
          <h1>Dashboard</h1>
          <p>Visão geral dos seus atendimentos</p>
        </div>
        <New />
      </div>
      <div className="stats">
        {[Ticket, Clock3, Loader, CircleCheck].map((Icon, i) => {
          const color = colors[i];
          return (
            <article key={i}>
              <div className="flex">
                <i style={{ color, background: color + "19" }}>
                  <Icon />
                </i>
                {
                  [
                    "Total de chamados",
                    "Abertos",
                    "Em andamento",
                    "Resolvidos",
                  ][i]
                }
              </div>
              <div className="row">
                <strong>{i ? counts[i - 1].value : total}</strong>
                <AreaChart width={98} height={42} data={series.slice(-12)}>
                  <defs>
                    <linearGradient id={"g" + i} x2="0" y2="1">
                      <stop stopColor={color} stopOpacity=".28" />
                      <stop offset="1" stopColor={color} stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey={i ? statuses[i - 1] : "Criados"}
                    stroke={color}
                    strokeWidth={2}
                    fill={"url(#g" + i + ")"}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </div>
            </article>
          );
        })}
      </div>
      <div className="charts">
        <article>
          <div className="row">
            <h2>Evolução dos chamados</h2>
            <label className="period">
              <CalendarDays />
              <select
                aria-label="Período"
                value={period}
                onChange={(e) => set(+e.target.value)}
              >
                {[7, 14, 30].map((n) => (
                  <option key={n} value={n}>
                    Últimos {n} dias
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="legend">
            <span style={{ color: colors[0] }}>●</span> Criados　
            <span style={{ color: colors[3] }}>●</span> Resolvidos
          </p>
          <ResponsiveContainer width="100%" height={211}>
            <AreaChart data={series} margin={{ right: 17, top: 8 }}>
              <CartesianGrid
                vertical={false}
                strokeDasharray="4 4"
                stroke="var(--line)"
              />
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tickMargin={10}
                minTickGap={22}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                width={28}
                allowDecimals={false}
              />
              <Tooltip />
              {["Criados", "Resolvido"].map((k, i) => (
                <Area
                  key={k}
                  name={i ? "Resolvidos" : k}
                  dataKey={k}
                  type="monotone"
                  strokeWidth={2.6}
                  stroke={colors[i * 3]}
                  fill={"url(#g" + i * 3 + ")"}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </article>
        <article>
          <h2>Chamados por status</h2>
          <div className="ring">
            <PieChart width={184} height={184}>
              <Pie
                data={counts}
                dataKey="value"
                innerRadius={65}
                outerRadius={86}
                startAngle={90}
                endAngle={-270}
                paddingAngle={3}
                cornerRadius={4}
                stroke="none"
              />
              <Tooltip />
            </PieChart>
            <div>
              <strong>{total}</strong>Total
            </div>
          </div>
          {counts.map((c) => (
            <div className="key" key={c.name}>
              <span style={{ color: c.fill }}>●</span>
              {c.name}
              <b>{c.value}</b>
              <small>
                {Number(
                  ((c.value * 100) / (total || 1)).toFixed(1),
                ).toLocaleString("pt-BR")}
                %
              </small>
            </div>
          ))}
        </article>
      </div>
      <article className="recent">
        <div className="row">
          <h2>Chamados recentes</h2>
          <Link to="/chamados">
            Ver todos <ArrowRight />
          </Link>
        </div>
        <List tickets={tickets.slice(0, 5)} />
      </article>
      <div className="charts">
        {[categories, priorities].map((arr, i) => (
          <article key={i}>
            <h2>Chamados por {i ? "prioridade" : "categoria"}</h2>
            <p>
              {i
                ? tickets.filter((t) => t.priority === "Alta").length +
                  " de alta prioridade"
                : ((counts[2].value * 100) / (total || 1))
                    .toFixed(1)
                    .replace(".", ",") + "% de resolução geral"}
            </p>
            <ResponsiveContainer width="100%" height={210}>
              <BarChart
                layout="vertical"
                data={arr.map((name) => ({
                  name,
                  Chamados: tickets.filter(
                    (t) => t[i ? "priority" : "category"] === name,
                  ).length,
                }))}
              >
                <XAxis type="number" allowDecimals={false} />
                <YAxis type="category" dataKey="name" width={110} />
                <Tooltip />
                <Bar dataKey="Chamados" fill={colors[i * 2]} radius={5} />
              </BarChart>
            </ResponsiveContainer>
          </article>
        ))}
      </div>
    </>
  );
}
