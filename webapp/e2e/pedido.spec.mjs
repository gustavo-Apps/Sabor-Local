// Cenário 3: o cliente monta um pedido pelo site, sem conta, e acompanha pelo link.
// O valor é calculado pelo site: 2 coxinhas (R$ 7) + 1 suco (R$ 6) = R$ 20, mais R$ 4 de entrega = R$ 24.
import { expect, test } from "@playwright/test";
import { abrirLoja, LOJA_PEDIDOS, PREFIXO_CLIENTE } from "./dados.mjs";

test.describe("Pedido pelo site", () => {
  test("monta o carrinho, envia com entrega e acompanha pelo link", async ({ page }) => {
    await abrirLoja(page, LOJA_PEDIDOS);

    // A coxinha é "Destaque da casa" e aparece duas vezes (destaques e cardápio); qualquer uma soma no mesmo carrinho
    await page.getByRole("button", { name: "Adicionar Coxinha de frango ao pedido" }).first().click();
    await page.getByRole("button", { name: "Colocar mais um Coxinha de frango" }).first().click();
    await page.getByRole("button", { name: "Adicionar Suco de laranja ao pedido" }).click();

    const barra = page.getByRole("link", { name: /Ver meu pedido/ });
    await expect(barra).toContainText("3 itens");
    await expect(barra).toContainText("R$ 20,00");
    await barra.click();

    await expect(page).toHaveURL(/\/vendedores\/[0-9a-f-]{36}\/pedido$/);
    await page.getByRole("radio", { name: "Entrega", exact: true }).check();
    await page.getByLabel("Seu nome").fill(`${PREFIXO_CLIENTE} ${Date.now()}`);
    await page.getByLabel(/Telefone com DDD/).fill("11987654321");
    await page.getByLabel(/Endereço da entrega/).fill("Rua das Flores, 123, Centro");
    await page.getByRole("radio", { name: "Pix", exact: true }).check();

    await expect(page.getByText("Total").locator("..")).toContainText("R$ 24,00");
    await page.getByRole("button", { name: "Enviar pedido para Salgados da Tia Fran" }).click();

    await expect(page).toHaveURL(/\/pedido\/[^/?]+\?novo=1$/);
    await expect(page.getByText("R$ 24,00").first()).toBeVisible();
    await expect(page.getByText("Coxinha de frango").first()).toBeVisible();

    // O link é o do cliente: abrir de novo (sem o ?novo=1) continua mostrando o pedido
    await page.goto(page.url().replace("?novo=1", ""));
    await expect(page.getByText("Coxinha de frango").first()).toBeVisible();
  });
});
