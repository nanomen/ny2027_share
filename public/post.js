const page = document.querySelector("#page");
const program = document.querySelector("#program");
const films = [
  ["Операция «Ы» и другие приключения Шурика", montage],
  ["Бриллиантовая рука", luggage],
  ["Ирония судьбы, или С лёгким паром!", ticket],
  ["Кавказская пленница, или Новые приключения Шурика", rhythm],
  ["Иван Васильевич меняет профессию", timeMachine]
];

function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(text, onClick, className) {
  const node = element("button", text, className);
  node.addEventListener("click", onClick);
  return node;
}

for (const [title] of films) program.append(element("li", title));

function render(label, title, description) {
  page.className = "stage";
  const heading = element("h1", title);
  heading.tabIndex = -1;
  page.replaceChildren(element("p", label, "kicker"), heading, element("p", description));
  heading.focus();
}

function play(index) {
  const [film, game] = films[index];
  for (const item of program.children) item.removeAttribute("aria-current");
  program.children[index].setAttribute("aria-current", "step");
  const setup = (title, description) => render(film, title, description);
  const finish = (message) => {
    setup("Снято!", message);
    page.append(button(index === 4 ? "К финальным титрам →" : "Следующий фильм →",
      () => index === 4 ? credits() : play(index + 1), "action"));
  };
  game(setup, finish);
}

function options(labels, select) {
  const choices = element("div", "", "choices");
  labels.forEach((label, i) => {
    const item = button(label, () => select(i, item));
    choices.append(item);
  });
  page.append(choices);
  return choices;
}

function feedback() {
  const line = element("p", "", "status");
  line.setAttribute("role", "status");
  page.append(line);
  return line;
}

function montage(setup, finish) {
  setup("В монтажной Шурика", "Три новеллы рассыпались на монтажном столе. Поставь их в порядке показа. Сначала Шурик встречает Федю, затем сдаёт экзамен, а под конец выходит на дежурство.");
  const order = ["Напарник", "Наваждение", "Операция «Ы»"];
  let next = 0;
  const titles = [order[2], order[0], order[1]];
  options(titles, (i, item) => {
    if (titles[i] !== order[next]) {
      note.textContent = "Склейка не сходится. Попробуй другую новеллу.";
      return;
    }
    item.disabled = true;
    next++;
    note.textContent = order.slice(0, next).join(" → ");
    if (next === order.length) finish("Плёнка собрана. Шурик успел и на экзамен, и на склад. Можно выдохнуть и почистить мандарин.");
  });
  const note = feedback();
}

function luggage(setup, finish) {
  setup("Чемодан Горбункова", "Семён Семёнович собирается в круиз. Запомни три вещи в его чемодане, затем закрой крышку.");
  const props = ["Панама", "Бинокль", "Полотенце", "Будильник", "Мандарины", "Открытка"];
  const shuffled = [...props];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const packed = shuffled.slice(0, 3);
  page.append(element("p", packed.join(" · "), "clue"), button("Закрыть чемодан", () => {
    setup("Проверка багажа", "Назови три вещи, которые только что лежали в чемодане.");
    let found = 0;
    options(props, (i, item) => {
      if (!packed.includes(props[i])) {
        note.textContent = "Эта вещь осталась дома. Попробуй ещё.";
        return;
      }
      item.disabled = true;
      found++;
      note.textContent = "Найдено вещей: " + found + " из 3.";
      if (found === 3) finish("Багаж сошёлся до последней вещи. Гипс в обратную опись пока не вносим.");
    });
    const note = feedback();
  }, "action"));
}

function ticket(setup, finish) {
  setup("Куда улетел Женя?", "На билете расплылись чернила. Вылет — из Москвы, в графе прибытия видны буквы «Л…д». В каком городе Женя своим ключом открыл чужую квартиру?");
  options(["Москва", "Ленинград", "Свердловск"], (i) => {
    if (i === 1) finish("Конечно, Ленинград! На 3-й улице Строителей Женю ждали знакомая планировка и совершенно незнакомая Надя.");
    else note.textContent = "Сверь первую и последнюю буквы города на билете.";
  });
  const note = feedback();
}

function rhythm(setup, finish) {
  setup("Тост на три такта", "Шурик собирает фольклор. Помоги записать ритм праздничного тоста в горах. Прочти строку вслух и отбей её кнопками.");
  const beats = ["Хлоп", "Топ", "Топ", "Хлоп"];
  page.append(element("p", beats.join(" · "), "clue"));
  let step = 0;
  const sounds = ["Топ", "Хлоп"];
  options(sounds, (i) => {
    if (sounds[i] !== beats[step]) {
      step = 0;
      note.textContent = "Сбились! Начни с первого хлопка.";
      return;
    }
    step++;
    note.textContent = "Записано: " + beats.slice(0, step).join(" · ");
    if (step === beats.length) finish("Тост записан. Пока Шурик искал карандаш, за здоровье кинооператора успели чокнуться дважды.");
  });
  const note = feedback();
}

function timeMachine(setup, finish) {
  const props = [["Кассетный магнитофон", 1], ["Царский посох", 0], ["Телефон с диском", 1]];
  let next = 0;
  setup("Верни реквизит в эпоху", "У машины времени снова замкнуло контакты. Отправь каждый предмет туда, где его уже ищут.");
  const prop = element("p", props[next][0], "clue");
  page.append(prop);
  options(["Палаты царя", "Москва Шурика"], (i) => {
    if (i !== props[next][1]) {
      note.textContent = "В этой декорации предмет выглядит подозрительно. Попробуй другую эпоху.";
      return;
    }
    next++;
    if (next === props.length) {
      finish("Контакт есть! Царь у себя, магнитофон в Москве, до полуночи ещё хватает времени накрыть на стол.");
      return;
    }
    prop.textContent = props[next][0];
    note.textContent = "Доставлено. Теперь следующий предмет.";
  });
  const note = feedback();
}

function credits() {
  for (const item of program.children) item.removeAttribute("aria-current");
  render("Финальные титры", "С Новым годом!", "Пусть в 2027-м у нас будет побольше вечеров, когда можно сесть рядом, включить любимую комедию и рассмеяться за секунду до знакомой реплики. Обнимаю. Как же здорово, что ты есть!");
  page.append(button("Повторить сеанс", () => play(0), "action"));
}

document.querySelector("#start").addEventListener("click", () => play(0));
