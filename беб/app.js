const API_URL = "https://www.cbr-xml-daily.ru/daily_json.js";

let currencyRates = {};
let history = JSON.parse(localStorage.getItem("history")) || [];

// валюты
const currencies = ["RUB", "USD", "EUR", "GBP", "CNY"];

async function loadRates() {
  const cached = localStorage.getItem("rates");
  const time = localStorage.getItem("ratesTime");

  if (cached && time && Date.now() - time < 3600000) {
    currencyRates = JSON.parse(cached);
    fillSelects();
    return;
  }

  try {
    const res = await fetch(API_URL);
    const data = await res.json();

    currencyRates = {
      RUB: 1,
      USD: data.Valute.USD.Value,
      EUR: data.Valute.EUR.Value,
      GBP: data.Valute.GBP.Value,
      CNY: data.Valute.CNY.Value
    };

    localStorage.setItem("rates", JSON.stringify(currencyRates));
    localStorage.setItem("ratesTime", Date.now());

    fillSelects();

  } catch (e) {
    alert("Ошибка загрузки курса валют");
  }
}

function fillSelects() {
  const from = document.getElementById("from");
  const to = document.getElementById("to");

  currencies.forEach(c => {
    from.innerHTML += `<option>${c}</option>`;
    to.innerHTML += `<option>${c}</option>`;
  });
}

function convert() {
  const amount = parseFloat(document.getElementById("amount").value);
  const from = document.getElementById("from").value;
  const to = document.getElementById("to").value;

  if (!amount || amount <= 0) {
    alert("Введите корректную сумму");
    return;
  }

  const result = (amount * currencyRates[to]) / currencyRates[from];

  document.getElementById("result").innerText =
    `Результат: ${result.toFixed(2)} ${to}`;

  const record = {
    from,
    to,
    amount,
    result: result.toFixed(2),
    time: new Date().toLocaleString()
  };

  history.push(record);
  if (history.length > 10) history.shift();

  localStorage.setItem("history", JSON.stringify(history));

  renderHistory();
}

function renderHistory() {
  const list = document.getElementById("history");
  list.innerHTML = "";

  history.forEach(h => {
    list.innerHTML += `<li>${h.amount} ${h.from} → ${h.result} ${h.to}</li>`;
  });
}

loadRates();
renderHistory();