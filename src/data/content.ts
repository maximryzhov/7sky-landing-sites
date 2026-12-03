export type ImageMatrix = [number, number, number, number];
export type ImageTransform = [[number, number, number], [number, number, number]];

export type Service = {
  id: string;
  title: string;
  description: string;
  price: string;
  image: string;
  /* Design-space geometry of the decorative image inside the 593×493 card */
  imageBox: {
    cx: number;
    cy: number;
    w: number;
    h: number;
    matrix: ImageMatrix;
  };
};

export const services: Service[] = [
  {
    id: "landing",
    title: "Лендинг",
    description:
      "Одна страница для услуги, продукта или рекламной кампании. Всё необходимое для знакомства с предложением и отправки заявки",
    price: "От 60 000 ₽",
    image: "/media/service-landing.webp",
    imageBox: { cx: 463.5, cy: 314.5, w: 505, h: 337, matrix: [0.923, -0.384, 0.384, 0.923] },
  },
  {
    id: "corporate",
    title: "Корпоративный сайт",
    description:
      "Услуги, проекты, команда и информация о компании. Покажем, чем вы занимаетесь и почему к вам стоит обратиться",
    price: "От 100 000 ₽",
    image: "/media/service-corporate.webp",
    imageBox: { cx: 471, cy: 366.5, w: 390, h: 260, matrix: [-0.886, -0.464, -0.464, 0.886] },
  },
  {
    id: "catalog",
    title: "Сайт-каталог",
    description:
      "Товары, характеристики, фильтры и запрос стоимости. Поможем покупателю разобраться в ассортименте и выбрать",
    price: "От 100 000 ₽",
    image: "/media/service-catalog.webp",
    imageBox: { cx: 498, cy: 354, w: 333, h: 410, matrix: [-0.628, -0.779, -0.779, 0.628] },
  },
  {
    id: "shop",
    title: "Интернет-магазин",
    description:
      "От выбора товара до оформления заказа. Каталог, корзина, оплата и доставка — в согласованном составе проекта",
    price: "От 120 000 ₽",
    image: "/media/service-shop.webp",
    imageBox: { cx: 412.5, cy: 382.5, w: 606, h: 404, matrix: [0.986, -0.165, 0.165, 0.986] },
  },
  {
    id: "portal",
    title: "Веб-сервис или портал",
    description:
      "Личные кабинеты, роли пользователей, интеграции и функции под ваши процессы",
    price: "Индивидуальная оценка",
    image: "/media/service-portal.webp",
    imageBox: { cx: 496, cy: 334, w: 360, h: 360, matrix: [0.918, 0.397, -0.397, 0.918] },
  },
];

export type CaseItem = {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  chips: string[];
  text: string;
  image: string;
  coverTransform: ImageTransform;
  theme: "blue" | "light";
};

const leto = {
  title: "LETO",
  subtitle: "Сеть автосервисов",
  tag: "Сайты-каталоги",
  chips: ["Разработка", "Поддержка и развитие"],
  text: "Каталог с фильтрами и обменом товарами с 1С",
};

const coverBlue: ImageTransform = [
  [0.738, 0, 0.085],
  [0, 0.8278, 0.1627],
];
const coverLight: ImageTransform = [
  [0.7453, 0, 0.0728],
  [0, 0.836, 0.1634],
];

export const cases: CaseItem[] = [
  {
    ...leto,
    id: "leto-1",
    image: "/media/case-cover-blue.webp",
    coverTransform: coverBlue,
    theme: "blue",
  },
  {
    ...leto,
    id: "leto-2",
    image: "/media/case-cover-light.webp",
    coverTransform: coverLight,
    theme: "light",
  },
  {
    ...leto,
    id: "leto-3",
    image: "/media/case-cover-light.webp",
    coverTransform: coverLight,
    theme: "light",
  },
  {
    ...leto,
    id: "leto-4",
    image: "/media/case-cover-light.webp",
    coverTransform: coverLight,
    theme: "light",
  },
];

export const heroBackgroundTransform: ImageTransform = [
  [0.7436849, 0, 0.108453],
  [0, 0.7432898, 0.2567103],
];

export const casesBullTransform: ImageTransform = [
  [0.725, 0, 0.0322],
  [0, 1, 0],
];

export const faqAvatarTransform: ImageTransform = [
  [0.6463, 0, 0.1594],
  [0, 0.5172, 0.0597],
];

export const processHoverLeftTransform: ImageTransform = [
  [0.1645435, 0, 0],
  [0, 0.3850252, 0.0002354],
];

export const features: { title: string; description: string }[] = [
  {
    title: "Понятная структура",
    description: "Выстраиваем страницы вокруг вопросов посетителя и целей бизнеса",
  },
  {
    title: "Дизайн под ваш бренд",
    description: "Создаём визуальную концепцию и макеты ключевых страниц",
  },
  {
    title: "Удобство на любом экране",
    description: "Адаптируем навигацию, контент и формы для компьютеров и смартфонов",
  },
  {
    title: "Управление сайтом",
    description: "Подключаем CMS, чтобы вы могли обновлять согласованные разделы самостоятельно",
  },
  {
    title: "Нужный функционал",
    description: "Настраиваем формы, каталог, поиск, фильтры и интеграции по задаче",
  },
  {
    title: "Проверка и запуск",
    description: "Тестируем основные сценарии, настраиваем базовые SEO-параметры и публикуем сайт",
  },
];

export type ProcessStep = {
  id: string;
  number: string;
  title: string;
  description: string;
  image: string;
  imageBox: {
    cx: number;
    cy: number;
    w: number;
    h: number;
    matrix: ImageMatrix;
  };
};

export const processSteps: ProcessStep[] = [
  {
    id: "step-1",
    number: "01 /",
    title: "С вами на одной волне",
    description: "Уточняем задачу. Определяем формат, бюджет и сроки",
    image: "/media/process-01.webp",
    imageBox: { cx: 320, cy: 141, w: 336, h: 224, matrix: [0.983, -0.181, 0.181, 0.983] },
  },
  {
    id: "step-2",
    number: "02/",
    title: "Разложим всё по полочкам",
    description: "Собираем структуру и прототип. Согласуем логику страниц",
    image: "/media/process-02.webp",
    imageBox: { cx: 190, cy: 118, w: 373, h: 249, matrix: [-0.973, 0.231, 0.231, 0.973] },
  },
  {
    id: "step-3",
    number: "03 /",
    title: "Подбираем то, что к лицу",
    description: "Показываем концепцию и макеты для компьютеров и смартфонов",
    image: "/media/process-03.webp",
    imageBox: { cx: 292.5, cy: 109, w: 393, h: 262, matrix: [0.271, -0.963, 0.963, 0.271] },
  },
  {
    id: "step-4",
    number: "04/",
    title: "Вдохнём жизнь",
    description: "Собираем рабочий сайт. Подключаем CMS и функции",
    image: "/media/process-04.webp",
    imageBox: { cx: 317.5, cy: 116.5, w: 390, h: 260, matrix: [0.792, -0.611, 0.611, 0.792] },
  },
  {
    id: "step-5",
    number: "05/",
    title: "Даём идее крылья",
    description: "Проверяем, исправляем ошибки, публикуем и передаём доступы",
    image: "/media/process-05.webp",
    imageBox: { cx: 165, cy: 150, w: 496, h: 331, matrix: [-0.981, -0.192, -0.192, 0.981] },
  },
];

export const faq: { question: string; answer: string }[] = [
  {
    question: "Готового ТЗ нет. Это проблема?",
    answer: "Нет. Обсудим идею и подготовим требования к проекту.",
  },
  {
    question: "Сколько времени займёт разработка?",
    answer:
      "Срок зависит от объёма, функций и готовности материалов. График согласуем после обсуждения задачи.",
  },
  {
    question: "Кто готовит контент?",
    answer: "Используем ваши материалы или включаем подготовку контента в расчёт.",
  },
  {
    question: "Смогу самостоятельно менять информацию?",
    answer: "Да, если проект предусматривает CMS. Настроим управление нужными разделами.",
  },
  {
    question: "Поможете после запуска?",
    answer: "Да. Можно подключить поддержку, доработки, SEO-продвижение и рекламу.",
  },
];

export const siteFormats = [
  "Лендинг",
  "Корпоративный сайт",
  "Сайт-каталог",
  "Интернет-магазин",
  "Веб-сервис или портал",
];
