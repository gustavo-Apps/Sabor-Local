// Cenário 2: o cliente abre o perfil do vendedor e tem o que precisa para decidir e chamar a loja.
import { expect, test } from "@playwright/test";
import { abrirLoja, LOJA_PEDIDOS } from "./dados.mjs";

test.describe("Perfil do vendedor", () => {
  test("abre pelo catálogo e mostra cardápio, preço, avaliações e WhatsApp", async ({ page }) => {
    await abrirLoja(page, LOJA_PEDIDOS);
    await expect(page).toHaveURL(/\/vendedores\/[0-9a-f-]{36}$/);

    const item = page.getByRole("listitem").filter({ hasText: "Pastel de carne" }).first();
    await expect(item).toContainText("R$ 8,00");

    await expect(page.getByText("Pastel crocante e bem recheado. Chegou quentinho!")).toBeVisible();

    // Loja com pedido pelo site: cada item tem "Adicionar" e o WhatsApp da loja continua a um toque
    await expect(page.getByRole("button", { name: "Adicionar Pastel de carne ao pedido" }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Pedir pelo WhatsApp" })).toHaveAttribute("href", /wa\.me\/5511999990004/);
  });

  test("buscar um produto no catálogo abre a loja com o cardápio já filtrado", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("group", { name: "O que buscar" }).getByRole("button", { name: "Produto" }).click();
    await page.getByLabel("Buscar no catálogo").fill("coxinha");
    await page.getByRole("heading", { name: LOJA_PEDIDOS }).click();

    await expect(page.getByRole("searchbox", { name: "Buscar no cardápio" })).toHaveValue("coxinha");
    await expect(page.getByRole("button", { name: "Adicionar Coxinha de frango ao pedido" }).first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Adicionar Pastel de queijo ao pedido" })).toHaveCount(0);
  });
});
