// Prepara o Supabase LOCAL para os cenários E2E. A trava de tests/helpers.mjs recusa qualquer URL que não seja local.
//
// - A loja do seed que recebe pedidos ("Salgados da Tia Fran") fica aberta o dia todo, para o cenário de pedido
//   não depender da hora em que o CI roda (o seed abre das 07h às 23h).
// - Os pedidos de execuções anteriores do E2E são apagados, para não esbarrar no limite de pedidos por hora.
import { admin } from "../tests/helpers.mjs";
import { LOJA_PEDIDOS, PREFIXO_CLIENTE } from "./dados.mjs";

export default async function globalSetup() {
  const { data: loja, error } = await admin.from("vendedores").select("id").eq("nome", LOJA_PEDIDOS).single();
  if (error) throw new Error(`Loja "${LOJA_PEDIDOS}" não encontrada. Rode "npx supabase db reset". (${error.message})`);

  await admin.from("horarios_funcionamento").delete().eq("vendedor_id", loja.id);
  await admin.from("excecoes_horario").delete().eq("vendedor_id", loja.id);
  const { error: erroHorario } = await admin
    .from("horarios_funcionamento")
    .insert(Array.from({ length: 7 }, (_, dia) => ({ vendedor_id: loja.id, dia_semana: dia, abre: "00:00", fecha: "00:00" })));
  if (erroHorario) throw new Error(`Não consegui abrir a loja o dia todo: ${erroHorario.message}`);

  await admin
    .from("vendedores")
    .update({ aceita_pedidos: true, status_manual: "normal", status_manual_ate: null })
    .eq("id", loja.id);
  await admin.from("pedidos").delete().like("cliente_nome", `${PREFIXO_CLIENTE}%`);
}
