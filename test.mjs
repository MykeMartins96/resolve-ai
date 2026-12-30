import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
});
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
page.setDefaultTimeout(4500);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("dialog", (d) => d.accept());
const visit = async (path) => {
  await page.goto("http://127.0.0.1:5173/" + path);
  await page.locator("h1").waitFor();
};
const click = (text) => page.getByText(text, { exact: true }).first().click();
const fill = (label, text) =>
  page.locator("dialog").getByLabel(label, { exact: true }).fill(text);
const see = (text) => page.getByText(text, { exact: true }).first().waitFor();
try {
  await visit("");
  await page.waitForTimeout(1600);
  await page.screenshot({ path: "/tmp/dashboard.png" });
  await see("128");
  await click("Novo chamado");
  await click("Salvar chamado");
  await see("Confira os campos obrigatórios e o formato do e-mail.");
  await page.locator("dialog select").first().selectOption({ index: 1 });
  await fill("Título", "Chamado de teste");
  await fill("Descrição", "Falha de login");
  await click("Salvar chamado");
  await see("129");
  await page.reload();
  await page.locator(".ring").getByText("129").waitFor();
  await click("Ver todos");
  await page.getByPlaceholder("Pesquisar chamados").fill("teste");
  for (const [i, v] of ["Aberto", "Acesso", "Média"].entries())
    await page.locator("main select").nth(i).selectOption(v);
  assert.equal(await page.locator("tbody tr").count(), 1);
  await click("Chamado de teste");
  await click("Editar");
  await fill("Título", "Editado");
  await click("Salvar chamado");
  await see("Editado");
  await page.locator("main select").selectOption("Resolvido");
  await click("Analisar com IA");
  await click("Aplicar sugestão");
  await page.reload();
  await page.getByText(/Possível causa/).waitFor();
  await click("Excluir");
  await visit("");
  await page.locator(".ring").getByText("128").waitFor();
  console.log("Chamados OK");
  await page.route("**/users", (r) => r.abort());
  await visit("clientes");
  await see("Importar exemplos");
  await page.route("**/users", (r) =>
    r.fulfill({
      json: [
        {
          id: 99,
          email: "abc@example.org",
          company: { name: "Exemplo" },
          name: "Importado",
          phone: "",
        },
      ],
    }),
  );
  await click("Importar exemplos");
  await page.getByText(/Importado/).waitFor();
  await click("Novo cliente");
  await fill("Nome", "Visitante");
  await fill("E-mail", "errado");
  await click("Salvar cliente");
  await fill("E-mail", "visitante@example.org");
  await click("Salvar cliente");
  await page.getByPlaceholder("Pesquisar clientes").fill("visitante");
  await click("Editar");
  await fill("Empresa", "Empresa teste");
  await click("Salvar cliente");
  await page.reload();
  await page.getByText(/Empresa teste/).waitFor();
  await click("Histórico");
  await see("Nenhum chamado encontrado.");
  await page.keyboard.press("Escape");
  await click("Excluir");
  await click("Histórico");
  await page.locator("dialog tbody tr").first().waitFor();
  console.log("Clientes OK");
  await visit("assistente");
  await click("Quais problemas são recorrentes?");
  await see("Copiar");
  await click("Limpar conversa");
  await visit("configuracoes");
  await page.check("input[type=checkbox]");
  await page.reload();
  assert(await page.isChecked("input[type=checkbox]"));
  for (const width of [390, 800, 1280]) {
    await page.setViewportSize({ width, height: 850 });
    for (const path of [
      "",
      "clientes",
      "chamados",
      "assistente",
      "configuracoes",
      "chamados/1048",
    ]) {
      await visit(path);
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        width + " " + path,
      );
    }
  }
  assert.deepEqual(errors, []);
  console.log("IA, tema e rotas OK");
} finally {
  await browser.close();
}
