// Cenário 1: o cliente encontra quem vende o que ele quer, sem cadastro.
import { expect, test } from "@playwright/test";

test.describe("Busca no catálogo", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("busca por produto mostra só as lojas que vendem o item", async ({ page }) => {
    await page.getByRole("group", { name: "O que buscar" }).getByRole("button", { name: "Produto" }).click();
    await page.getByLabel("Buscar no catálogo").fill("pastel");

    await expect(page.getByRole("heading", { name: "Salgados da Tia Fran" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Lanchonete da Esquina" })).toHaveCount(0);
    await expect(page.getByText("Pastel de carne").first()).toBeVisible();
  });

  test("busca pelo nome da loja ignora acento e maiúsculas", async ({ page }) => {
    await page.getByRole("group", { name: "O que buscar" }).getByRole("button", { name: "Nome da loja" }).click();
    await page.getByLabel("Buscar no catálogo").fill("ACAI");

    await expect(page.getByRole("heading", { name: "Açaí do Zé" })).toBeVisible();
    await expect(page.getByText(/^1 vendedor encontrado$/)).toBeVisible();
  });

  test("busca sem resultado avisa e permite limpar", async ({ page }) => {
    await page.getByLabel("Buscar no catálogo").fill("feijoada vegana de marte");

    await expect(page.getByText(/^0 vendedores encontrados$/)).toBeVisible();
    await page.getByRole("button", { name: "Limpar busca" }).click();
    await expect(page.getByLabel("Buscar no catálogo")).toHaveValue("");
    await expect(page.getByRole("heading", { name: "Todos os vendedores" })).toBeVisible();
  });
});
