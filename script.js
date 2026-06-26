// Conversor de Moedas — AwesomeAPI (gratuita, sem chave)
"use strict";

const MOEDAS = [
  { code: "USD", nome: "Dólar Americano" },
  { code: "BRL", nome: "Real Brasileiro" },
  { code: "EUR", nome: "Euro" },
  { code: "GBP", nome: "Libra Esterlina" },
  { code: "BTC", nome: "Bitcoin" },
  { code: "ARS", nome: "Peso Argentino" },
  { code: "JPY", nome: "Iene Japonês" },
  { code: "CAD", nome: "Dólar Canadense" },
];

const SIMBOLOS = { USD: "US$", BRL: "R$", EUR: "€", GBP: "£", BTC: "₿", ARS: "$", JPY: "¥", CAD: "C$" };

const $from = document.getElementById("from");
const $to = document.getElementById("to");
const $valor = document.getElementById("valor");
const $form = document.getElementById("form");
const $btn = document.getElementById("btn");
const $swap = document.getElementById("swap");
const $resultado = document.getElementById("resultado");

// Preenche os selects
function popularSelects() {
  const options = MOEDAS.map(
    (m) => `<option value="${m.code}">${m.code} — ${m.nome}</option>`
  ).join("");
  $from.innerHTML = options;
  $to.innerHTML = options;
  $from.value = "USD";
  $to.value = "BRL";
}

function formatar(valor, moeda) {
  const simbolo = SIMBOLOS[moeda] || moeda + " ";
  const casas = moeda === "BTC" ? 8 : 2;
  const num = valor.toLocaleString("pt-BR", {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  });
  return `${simbolo} ${num}`;
}

function mostrarErro(msg) {
  $resultado.className = "resultado erro";
  $resultado.innerHTML = `<div class="valor">⚠️ ${msg}</div>`;
}

function mostrarResultado(valorConvertido, from, to, bid) {
  $resultado.className = "resultado";
  $resultado.innerHTML =
    `<div class="valor">${formatar(valorConvertido, to)}</div>` +
    `<div class="cotacao">Cotação: 1 ${from} = ${formatar(bid, to)}</div>`;
}

async function converter(e) {
  if (e) e.preventDefault();

  const from = $from.value;
  const to = $to.value;
  const valor = Number($valor.value);

  if (!Number.isFinite(valor) || valor <= 0) {
    mostrarErro("Informe um valor válido maior que zero.");
    return;
  }

  if (from === to) {
    mostrarResultado(valor, from, to, 1);
    return;
  }

  $btn.disabled = true;
  $btn.textContent = "Convertendo...";

  try {
    const url = "https://economia.awesomeapi.com.br/last/" + from + "-" + to;
    const resp = await fetch(url);

    if (!resp.ok) throw new Error("HTTP " + resp.status);

    const data = await resp.json();
    const chave = from + to; // ex: "USDBRL"
    const info = data[chave];

    if (!info || !info.bid) {
      mostrarErro("Par de moedas indisponível no momento.");
      return;
    }

    const bid = Number(info.bid);
    mostrarResultado(valor * bid, from, to, bid);
  } catch (err) {
    mostrarErro("Não foi possível obter a cotação. Verifique sua conexão.");
    console.error(err);
  } finally {
    $btn.disabled = false;
    $btn.textContent = "Converter";
  }
}

function trocar() {
  const tmp = $from.value;
  $from.value = $to.value;
  $to.value = tmp;
  converter();
}

popularSelects();
$form.addEventListener("submit", converter);
$swap.addEventListener("click", trocar);
