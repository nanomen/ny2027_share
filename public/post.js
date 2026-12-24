import { eggs, buckets, chase } from "./games.js";

const page = document.querySelector("#page");
const channel = document.querySelector("#channel");

function element(tag, text, className = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}

function button(text, click, parent = page, className = "primary") {
  const node = element("button", text, className);
  node.addEventListener("click", click);
  parent.append(node);
  return node;
}

function screen(station, label, title, description, className = "") {
  channel.textContent = station;
  const heading = element("h1", title);
  heading.tabIndex = -1;
  page.className = className;
  page.replaceChildren(element("p", label, "eyebrow"), heading);
  if (description) page.append(element("p", description));
  heading.focus({ preventScroll: true });
  document.querySelector("#glass").scrollTop = 0;
}

const kitchen = {
  channel: "02 / Кинокухня",
  film: "Операция «Ы»",
  title: "Караул, тесто!",
  intro:
    "Тесто лезет через край, малыш проснулся, а с полки катятся яйца. Помоги Шурику поймать все десять в кастрюлю. Двигай её стрелками ← → или веди пальцем по кухне.",
  run: eggs,
  controls: [
    ["←", "ArrowLeft"],
    ["→", "ArrowRight"],
  ],
  win: "Все яйца в кастрюле!",
  lose: "Одно яйцо ускользнуло",
  success: "Тесто усмирили. Малыш доволен и просит показать рекламу омлета.",
  failure: "Шурик вытер пол и снова поставил кастрюлю. Ещё дубль?",
  next: () => play(warehouse),
};
const warehouse = {
  channel: "03 / На складе",
  film: "Операция «Ы»",
  title: "Будь здоров!",
  intro: "Нажми «Играть», когда стрелка над золотым ведром.",
  run: buckets,
  controls: [],
  win: "Точно в ведро!",
  lose: "Вот так чих!",
  success: "Лбом в золотое ведро! На складе до сих пор звенит.",
  failure: "Дужка угодила прямо в глаз. Лови момент над золотым ведром!",
  next: () => quiz(0, 0),
};
const palace = {
  channel: "05 / Царские палаты",
  film: "Иван Васильевич меняет профессию",
  title: "От стражи!",
  intro:
    "Бунша и Милославский ищут выход из Кремля. Продержись 30 секунд. Каждые 5 секунд приходит новый стражник. Беги стрелками ← →, прыгай между этажами с помощью ↑ и ↓. Крайние двери ведут на другую сторону этажа.",
  run: chase,
  controls: [
    ["←", "ArrowLeft"],
    ["→", "ArrowRight"],
    ["↑", "ArrowUp"],
    ["↓", "ArrowDown"],
  ],
  win: "Ушли от погони!",
  lose: "Стража догнала беглецов",
  success:
    "Дверь машины времени захлопнулась. К праздничному столу успели оба.",
  failure: "Пока стражники разбираются, кто здесь царь, можно повторить побег.",
  next: greeting,
};

function briefing(game) {
  screen(game.channel, game.film, game.title, game.intro);
  button("Начать игру", () => play(game));
}

function play(game) {
  screen(game.channel, game.film, game.title, "", "game");
  const score = element("p", "", "score");
  const board = element("canvas", "", "board");
  board.width = 720;
  board.height = 320;
  board.setAttribute("aria-label", game.title + ". " + game.intro);
  const controls = element("div", "", "controls");
  page.append(score, board, controls);
  game.run({
    board,
    intro: game.intro,
    score,
    controls,
    keys: game.controls,
    end(won) {
      screen(
        game.channel,
        game.film,
        won ? game.win : game.lose,
        won ? game.success : game.failure,
      );
      button(
        won ? "Продолжить эфир" : "Ещё попытка",
        won ? game.next : () => play(game),
      );
    },
  });
}

const questions = [
  [
    "Бриллиантовая рука",
    "Что в отпуске Семёна Семёновича оказалось вместительнее кармана?",
    ["Панама с потайным дном", "Гипс на руке", "Бутерброд на обратный путь"],
    1,
    "Контрабандисты упаковали драгоценности прямо в гипс. Таможня явно не ожидала такого багажа.",
  ],
  [
    "Ирония судьбы, или С лёгким паром!",
    "Женя открыл дверь своим ключом. Какую мелочь стоило проверить до того, как ложиться спать?",
    ["Город за окном", "Температуру оливье", "Срок годности ключа"],
    0,
    "Адрес знакомый, квартира похожая, а город — Ленинград!",
  ],
  [
    "Кавказская пленница",
    "За каким материалом Шурик поехал на Кавказ и неожиданно получил целое приключение?",
    [
      "За инструкцией к тостеру",
      "За выкройкой папахи",
      "За местным фольклором",
    ],
    2,
    "Хотел записывать обряды и тосты. Блокнот к такому сюжету готов не был.",
  ],
];

function quiz(index, points) {
  const [film, title, answers, correct, explanation] = questions[index];
  screen(
    "04 / Киновикторина",
    "Вопрос " + (index + 1) + " из 3 · " + film,
    title,
  );
  const list = element("div", "", "answers");
  page.append(list);
  answers.forEach((answer, i) =>
    button(
      answer,
      () => {
        const total = points + Number(i === correct);
        list.remove();
        const response = element(
          "p",
          (i === correct
            ? "Верно! "
            : "Правильный ответ — " + answers[correct] + ". ") + explanation,
        );
        response.setAttribute("role", "status");
        page.append(response);
        if (index === 2) {
          page.append(element("p", "Твой счёт: " + total + " из 3.", "score"));
          button("Перейти к погоне", () => briefing(palace)).focus();
        } else button("Следующий вопрос", () => quiz(index + 1, total)).focus();
      },
      list,
      "",
    ),
  );
}

function greeting() {
  screen(
    "06 / Фотооткрытка",
    "Лично для тебя",
    "С Новым годом!",
    "Пусть в 2027-м у нас будет побольше вечеров, когда ёлка горит, чай ещё горячий, а ты рядом и смеёшься за секунду до любимой реплики. Обнимаю!",
    "ending",
  );
  const picture = document.createElement("img");
  picture.src = "new-year.webp";
  picture.alt = "Новогодняя ёлка с игрушкой-часами, огоньками и мандаринами";
  picture.className = "greeting-photo";
  page.insertBefore(picture, page.querySelector("h1"));
  button("Посмотреть сначала", () => location.reload());
}

document
  .querySelector("#start")
  .addEventListener("click", () => briefing(kitchen));
