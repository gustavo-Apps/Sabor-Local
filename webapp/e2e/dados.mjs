// Dados do seed usados pelos cenários E2E (supabase/seed.sql).
export const LOJA_PEDIDOS = "Salgados da Tia Fran";
export const PREFIXO_CLIENTE = "Cliente E2E";

/**
 * Abre o perfil de uma loja pelo catálogo, buscando pelo nome da loja.
 * (No modo "Tudo" o texto buscado é levado para a busca dentro do cardápio; no modo "Nome da loja", não.)
 */
export async function abrirLoja(page, nome) {
  await page.goto("/");
  await page.getByRole("group", { name: "O que buscar" }).getByRole("button", { name: "Nome da loja" }).click();
  await page.getByLabel("Buscar no catálogo").fill(nome);
  await page.getByRole("heading", { name: nome }).click();
  await page.getByRole("heading", { level: 1, name: nome }).waitFor();
}
