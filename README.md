# Middle Fullstack Roadmap — статический сайт

Это персональный сайт-трекер на основе документа [`Middle-Fullstack-Roadmap.md`](../Middle-Fullstack-Roadmap.md): дорожная карта развития до уверенного Middle Fullstack Developer на 12–14 месяцев.

Сайт построен на чистом HTML/CSS/JS **без сборщиков, npm-зависимостей и CDN-загрузок**. Работает оффлайн, открывается двойным кликом по `index.html`.

## Структура

```
MiddleFullstackRoadmap/
├── index.html    — весь контент (всё уже отрендерено в HTML)
├── styles.css    — оформление, тёмная/светлая темы, адаптив
├── app.js        — интерактивность (темы, чек-листы, поиск, прогресс)
└── README.md     — этот файл
```

## Что умеет сайт

- **Тёмная тема по умолчанию** + переключение на светлую (значок луны/солнца в шапке). Выбор сохраняется в `localStorage` (`mfr-theme`).
- **Sticky-сайдбар** с двухуровневым содержанием. На мобильном — через гамбургер-меню.
- **Scroll-spy**: активный пункт меню выделяется по мере чтения.
- **Прогресс чтения** — узкая полоска под шапкой.
- **Интерактивные чек-листы**: галочки сохраняются в `localStorage` (ключи `mfr-check-<id>`). В шапке справа — счётчик «X / Y задач выполнено».
- **Поиск по странице** (значок лупы или **Ctrl+K / Cmd+K**): подсвечивает совпадения, есть навигация «следующее/предыдущее», счётчик. `Esc` — закрыть.
- **Кнопка «наверх»** — появляется после прокрутки на 500px.
- **Адаптив**: всё корректно от 360px до 4K.
- **Печать**: вёрстка готова и для `Ctrl+P` (сайдбар и кнопки скрываются).

## Как открыть локально

Просто открой `index.html` двойным кликом — он работает прямо из файловой системы. Никакого Node / PHP / OSPanel не нужно, это **чистая статика**.

> Замечание про Chrome/Edge: при открытии через `file://` в некоторых браузерах могут быть ограничения на `localStorage` для отдельных доменов — но для большинства сценариев всё работает. Если хочешь полную идентичность с продакшеном — открой через любой простой статический сервер:
>
> ```bash
> # Любой из этих способов (на выбор)
> python -m http.server 8000        # Python
> npx serve .                       # Node (или серверный JS)
> php -S localhost:8000              # PHP
> ```
>
> и зайди на <http://localhost:8000>.

## Как залить на хостинг

Это статический сайт — никаких настроек сервера не требуется. Любой из вариантов работает:

### Вариант 1. Обычный shared-хостинг (через FTP/SFTP)

1. Открой FileZilla/WinSCP/Cyberduck.
2. Залей **всё содержимое папки** `MiddleFullstackRoadmap/` (то есть `index.html`, `styles.css`, `app.js`) в корень сайта (`public_html` / `htdocs` / `www`).
3. Открой `https://your-domain/index.html` — готово.

### Вариант 2. Поддомен на твоём VPS

Положи файлы в `/var/www/roadmap.your-domain/htdocs/`, настрой server-block в Nginx:

```nginx
server {
    listen 443 ssl http2;
    server_name roadmap.your-domain;
    root /var/www/roadmap.your-domain/htdocs;
    index index.html;
    ssl_certificate     /etc/letsencrypt/live/roadmap.your-domain/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/roadmap.your-domain/privkey.pem;

    location / {
        try_files $uri $uri/ =404;
    }

    location ~* \.(css|js|woff2?|svg)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
```

### Вариант 3. GitHub Pages (бесплатно)

1. Создай репозиторий `roadmap` на GitHub.
2. Залей файлы в корень main-ветки.
3. `Settings → Pages → Source: Deploy from a branch → main / root`.
4. Через ~1 минуту сайт будет доступен на `https://username.github.io/roadmap/`.

### Вариант 4. Netlify / Cloudflare Pages / Vercel (бесплатно, своё доменное имя)

Перетащи папку `MiddleFullstackRoadmap` в [Netlify Drop](https://app.netlify.com/drop) — за 5 секунд получишь рабочий URL.

## Как редактировать

### Простые правки текста / опечатки

Открой `index.html` в редакторе (Cursor, VSCode, PhpStorm) — это семантический HTML, читается легко. Найди нужный фрагмент через `Ctrl+F`, замени, сохрани.

### Изменить цвета / шрифты / отступы

Все цвета и размеры вынесены в CSS-переменные в начале `styles.css`:

```css
:root[data-theme="dark"] {
  --accent: #f7a833;           /* тёплый янтарь — основной акцент */
  --bg-base: #1a1d23;          /* фон страницы */
  --text-primary: #e6e6e6;     /* основной текст */
  /* ... */
}
```

Меняй значения — изменения применяются сразу при перезагрузке страницы.

### Изменить логику / поведение

`app.js` разбит на пронумерованные секции с комментариями (`1. Theme`, `2. Sidebar`, `3. Reading progress bar`, и т.д.). Найди нужную и правь.

### Добавить новый чек-лист

В `index.html`:

```html
<ul class="checklist">
  <li><label><input type="checkbox" data-check-id="my-uniq-id-1"><span>Текст задачи</span></label></li>
</ul>
```

Главное — уникальный `data-check-id`. Состояние автоматически сохранится в `localStorage` под ключом `mfr-check-<id>`.

### Обновить содержание (TOC)

Найди блок `<ol class="toc-list">` в `index.html` и поправь. Ссылки должны указывать на существующие `id` секций.

### Полная регенерация из markdown (если очень нужно)

Сайт собран вручную из `Middle-Fullstack-Roadmap.md`. Если потребуется перегенерировать с нуля:

1. Можно использовать локальный конвертер: `pandoc Middle-Fullstack-Roadmap.md -o draft.html` — получишь base HTML, его уже встроишь в шаблон.
2. Или открыть `.md` в Cursor / VSCode с плагином Markdown Preview — скопировать оттуда.

Но это редкий сценарий — проще править `index.html` напрямую.

## Сброс прогресса по чек-листам

Открой DevTools (F12) → `Application` → `Local Storage` → удали все ключи, начинающиеся на `mfr-check-`. Или одной строкой в консоли:

```js
Object.keys(localStorage).filter(k => k.startsWith('mfr-')).forEach(k => localStorage.removeItem(k));
```

## Известные ограничения

- При открытии через `file://` поиск/чек-листы работают, но Chrome может ругаться на CORS, если ты попробуешь подгружать JS-модули (`type="module"`). У нас классический `<script>`, так что это не проблема.
- Поиск выполняется по DOM-тексту и не индексирует контент внутри `<title>` или мета-тегов.
- Чек-листы хранятся **только в браузере** — на другом устройстве прогресс будет нулевой. Это сознательное решение (не хочется выносить инфраструктуру ради синхронизации).

## Лицензия

Документ и сайт — твоя личная собственность. Делай с ним что хочешь.
