const page = document.querySelector("#page");

function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function screen(label, title, description) {
  const heading = element("h1", title);
  heading.tabIndex = -1;
  page.replaceChildren(element("p", label, "label"), heading, element("p", description, "description"));
  heading.focus();
}

function button(text, onClick, className = "action") {
  const node = element("button", text, className);
  node.addEventListener("click", onClick);
  return node;
}

function playPairs() {
  screen("Игра с марками", "Бюро находок", "Перепутались марки! Открывай по две и найди три одинаковые пары.");
  const symbols = ["❄", "☾", "✳", "❄", "☾", "✳"];
  for (let i = symbols.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [symbols[i], symbols[j]] = [symbols[j], symbols[i]];
  }
  const cards = element("div", "", "cards");
  const note = element("p", "", "note");
  page.append(cards, note);
  let first = null;
  let pairs = 0;
  let waiting = false;
  symbols.forEach((symbol, index) => {
    const card = button("?", () => {
      if (waiting) return;
      card.disabled = true;
      card.textContent = symbol;
      card.setAttribute("aria-label", "Марка " + symbol);
      if (!first) {
        first = card;
        return;
      }
      const previous = first;
      first = null;
      if (previous.textContent === symbol) {
        pairs++;
        note.textContent = "Собрано пар: " + pairs + " из 3.";
        if (pairs === 3) page.append(button("Перейти к квизу →", () => quiz(0, 0)));
      } else {
        waiting = true;
        note.textContent = "Разные марки. Попробуй ещё!";
        setTimeout(() => {
          for (const item of [previous, card]) {
            item.disabled = false;
            item.textContent = "?";
            item.setAttribute("aria-label", item.dataset.label);
          }
          waiting = false;
        }, 850);
      }
    }, "card");
    card.dataset.label = "Открыть марку " + (index + 1);
    card.setAttribute("aria-label", card.dataset.label);
    cards.append(card);
  });
}

const questions = [
  { title: "Кто зимует на севере?", choices: ["Императорский пингвин", "Белый медведь", "Коала"], answer: 1, fact: "Белые медведи живут в Арктике. Пингвины устроили свою почту в Южном полушарии." },
  { title: "Сколько лучей у снежинки?", choices: ["Четыре", "Восемь", "Шесть"], answer: 2, fact: "У снежного кристалла шестилучевая симметрия благодаря строению льда." }
];

function quiz(index, score) {
  const q = questions[index];
  screen("Полярный квиз · " + (index + 1) + " / " + questions.length, q.title, "Выбери один ответ.");
  const choices = element("div", "", "choices");
  page.append(choices);
  q.choices.forEach((text, i) => choices.append(button(text, () => {
    const correct = i === q.answer;
    const total = score + Number(correct);
    choices.replaceChildren(element("p", (correct ? "Верно! " : "Ответ — " + q.choices[q.answer] + ". ") + q.fact, "note"));
    if (index + 1 < questions.length) choices.append(button("Следующий вопрос →", () => quiz(index + 1, total)));
    else choices.append(button("Получить предсказание →", () => fortune(total)));
  }, "choice")));
}

function fortune(score) {
  const forecasts = [
    "В январе тебя ждёт прибавление. В коробке с мандаринами обнаружится ещё один мандарин.",
    "Звёзды обещают дальнюю дорогу. Плед и диван уже подали апелляцию.",
    "В этом году тебе улыбнётся удача. На всякий случай улыбнись первой попавшейся булочке."
  ];
  screen("Шуточный прогноз · Квиз " + score + " / 2", "Бюллетень на 2027-й", forecasts[Math.floor(Math.random() * forecasts.length)]);
  page.append(button("Прочитать открытку →", greeting));
}

function greeting() {
  screen("Доставлено лично", "С Новым годом!", "Пусть в 2027-м чаще звучит «заходи, чай уже готов». Пусть хватает времени на долгие разговоры и на тихие вечера рядом. Как же здорово, что ты есть!");
  page.append(button("Открыть заново", () => window.location.reload()));
}

document.querySelector("#open").addEventListener("click", playPairs);
