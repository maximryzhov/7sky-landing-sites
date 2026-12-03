# Handoff: работа с макетом Figma

Универсальная инструкция для агента новой сессии. Не привязана к конкретному проекту: заполни раздел «0. Параметры» и используй остальное как есть.

Скопируй файл целиком в начало задачи. Всё, что выделено `<...>`, — плейсхолдеры, их нужно заменить.

Проектные детали (key файла, id страниц и экранов, ограничения заказчика) в этот файл не вписывай — держи их в отдельном handoff проекта.

---

## 0. Параметры (заполнить)

| Параметр | Значение |
|---|---|
| Проект / макет | `<название>` |
| Файл Figma (key) | `<FILE_KEY>` |
| Ссылка | `https://www.figma.com/design/<FILE_KEY>/` |
| Аккаунт Figma | `<email>` |
| Тариф | `<Starter / Professional / Organization>` |
| Токен | `<путь к файлу вне git>` или env `FIGMA_TOKEN` |
| Источник истины по экранам | `<файл с правилами / требованиями>` |
| Рабочая папка | `<work>/figma/` (вне git) |

Перед стартом проверь:

- [ ] файл открывается у аккаунта (доступ есть);
- [ ] для **записи** нужен Figma **Desktop** и право редактирования (локальные dev-плагины в браузере не запускаются);
- [ ] рабочая папка исключена из git;
- [ ] понятно, что именно нужно: только прочитать, поправить существующее или собрать новый набор экранов.

Запись без подтверждённого доступа и без согласованного плана не начинай.

---

## 1. Как это устроено

Работа идёт по двум каналам:

| Канал | Что умеет | Когда использовать |
|---|---|---|
| Figma REST API | читать дерево, тексты, стили, рендерить PNG | разведка, инвентаризация, выгрузки |
| Плагин + локальный мост | всё, что умеет Plugin API: создавать и менять узлы, прототипы, экспорт | любая запись; чтение, когда REST упёрся в лимит |

REST API **только читает**. Никаких POST/PUT для изменения макета в нём нет.

```
агент → HTTP :8765 → мост (python) → очередь → плагин в Figma → Plugin API → макет
                                        ↑                                  │
                                        └────── результат / ошибка ────────┘
```

Плагин — обычный dev-плагин Figma, который держит скрытый UI и опрашивает мост. Мост принимает JS-фрагменты, плагин исполняет их в контексте Plugin API и возвращает результат.

Если в проекте уже есть готовая рабочая папка (мост, плагин, обёртки), не пересобирай её: проверь `/health`, запусти плагин и работай через `figcmd.py`. Полный комплект для установки с нуля — в §5.

Дальше процесс идёт по шагам: разведка → сверка с правилами → план → пилотный экран → сборка → проверка → выгрузка → уборка (§6).

---

## 2. Чего не делать (экономит часы)

1. **Не пытайся подключиться через Dev Mode MCP, пока не проверил, что есть Dev/Full-место.** Признаки: тумблер «Dev Mode MCP Server» серый, порт `127.0.0.1:3845` не слушается. Проверка занимает минуту (`Get-NetTCPConnection -LocalPort 3845 -State Listen` или `netstat -ano | findstr 3845`). Если места нет — работать через плагин, MCP не ждать.
2. **Не парси локальный экспорт `.fig`.** Формат закрытый, пользователь может прямо запретить его анализ. Единственный надёжный источник — API или сам Figma.
3. **Не пытайся писать через REST.** Только чтение.
4. **Не создавай новую страницу на Starter.** `figma.createPage()` отвечает: «The Starter plan only comes with 3 pages», даже если страниц в файле уже больше. Новый набор — новая **секция** на существующей странице.
5. **Не перезаписывай существующие фреймы** без явной просьбы. Новое — рядом, старое не трогать.
6. **Не коммить токен, дампы JSON, логи и временные PNG.** Рабочая папка — в `.gitignore`.

---

## 3. Токен и проверка доступа

- Нужен **personal access token** в режиме read-only. Для чтения достаточно скоупа `file_content:read`; для записи токен не нужен вообще (пишет плагин).
- Порядок поиска: env `FIGMA_TOKEN` → файл `figma_token.txt` рядом со скриптом → `~/.dsh/figma_token.txt`.
- Файл токена — вне git, без публичного доступа. Не вставляй токен в чат, логи, скриншоты, commit message.
- Проверка:

```powershell
python figma_api.py me
```

Ожидается JSON с `id`, `email`, `handle`. `HTTP 403` — токен отозван/просрочен; `HTTP 429` — исчерпан лимит чтения (см. §8).

- Ротация: Figma → Settings → Security → Personal access tokens → Revoke, выпустить новый, положить в файл. Токен, засветившийся в переписке, считай скомпрометированным.

---

## 4. Чтение через REST API

База — `https://api.figma.com`, заголовок `X-Figma-Token: <token>`.

| Запрос | Что даёт |
|---|---|
| `GET /v1/me` | кто я, проверка токена |
| `GET /v1/files/:key?depth=1` | только страницы: id, имя, `lastModified` |
| `GET /v1/files/:key/nodes?ids=ID&depth=N` | поддерево узла: типы, имена, размеры, тексты, стили |
| `GET /v1/images/:key?ids=ID&format=png&scale=N&use_absolute_bounds=true` | временная ссылка на PNG |

Node id: в ссылке Figma выглядит как `?node-id=12-345` (дефис), в API передаётся `12:345` (двоеточие).

Обёртка `figma_api.py` (проверена, read-only):

```python
"""Figma REST API helper (read-only).

  python figma_api.py me
  python figma_api.py pages --file KEY
  python figma_api.py node 12:345 --depth 2 --file KEY
  python figma_api.py render 12:678 --out out.png --scale 1 --file KEY
"""
import json
import os
import sys
import urllib.error
import urllib.request

for _stream in (sys.stdout, sys.stderr):
    if hasattr(_stream, "reconfigure"):
        _stream.reconfigure(encoding="utf-8", errors="replace")

API = "https://api.figma.com/v1"
HERE = os.path.dirname(os.path.abspath(__file__))


def token():
    tok = os.environ.get("FIGMA_TOKEN", "").strip()
    if tok:
        return tok
    for path in (os.path.join(HERE, "figma_token.txt"),
                 os.path.join(os.path.expanduser("~"), ".dsh", "figma_token.txt")):
        if os.path.exists(path):
            value = open(path, encoding="utf-8").read().strip()
            if value:
                return value
    raise SystemExit("no Figma token: set FIGMA_TOKEN or create figma_token.txt")


def get(url):
    req = urllib.request.Request(url)
    req.add_header("X-Figma-Token", token())
    try:
        with urllib.request.urlopen(req, timeout=90) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        detail = e.read().decode("utf-8", "replace")[:800]
        raise SystemExit("HTTP %s %s\n%s" % (e.code, url, detail))


def opt(flag, default=None):
    if flag in sys.argv:
        return sys.argv[sys.argv.index(flag) + 1]
    return default


def need_file():
    key = opt("--file", os.environ.get("FIGMA_FILE_KEY", ""))
    if not key:
        raise SystemExit("pass --file FILE_KEY or set FIGMA_FILE_KEY")
    return key


def walk(node, depth, maxdepth, rows):
    box = node.get("absoluteBoundingBox") or {}
    rows.append((depth, node.get("id"), node.get("type"),
                 node.get("name"), round(box.get("width", 0)), round(box.get("height", 0))))
    if depth < maxdepth:
        for child in node.get("children") or []:
            walk(child, depth + 1, maxdepth, rows)


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else "me"

    if cmd == "me":
        print(json.dumps(get(API + "/me"), ensure_ascii=False, indent=2))
        return

    if cmd == "pages":
        doc = get(API + "/files/" + need_file() + "?depth=1")
        print(doc.get("name"), "| lastModified", doc.get("lastModified"))
        for page in (doc.get("document") or {}).get("children") or []:
            print("  %-10s %-8s %s" % (page["id"], page["type"], page["name"]))
        return

    if cmd == "node":
        node_id = sys.argv[2]
        depth = int(opt("--depth", "2"))
        res = get(API + "/files/" + need_file() + "/nodes?ids=" + node_id + "&depth=" + str(depth))
        for nid, payload in (res.get("nodes") or {}).items():
            node = (payload or {}).get("document")
            if not node:
                print(nid, "-> not found")
                continue
            rows = []
            walk(node, 0, depth, rows)
            print("%s  %s  %s" % (nid, node.get("type"), node.get("name")))
            for d, i, t, n, w, h in rows[1:]:
                print("  " * d + "%-12s %-14s %-60s %sx%s" % (i, t, n[:60], w, h))
        return

    if cmd in ("image", "render"):
        node_id = sys.argv[2]
        scale = opt("--scale", "1")
        key = need_file()
        res = get(API + "/images/" + key + "?ids=" + node_id + "&format=png&scale=" + scale +
                  "&use_absolute_bounds=true")
        if res.get("err"):
            raise SystemExit("figma error: " + res["err"])
        url = (res.get("images") or {}).get(node_id)
        if not url:
            raise SystemExit("no image for " + node_id)
        if cmd == "image":
            print(json.dumps({node_id: url}, indent=2))
            return
        out = opt("--out", "render_%s.png" % node_id.replace(":", "_"))
        os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
        with urllib.request.urlopen(url, timeout=180) as resp, open(out, "wb") as f:
            f.write(resp.read())
        print(out, os.path.getsize(out), "bytes")
        return

    raise SystemExit("unknown command " + cmd)


if __name__ == "__main__":
    main()
```

Порядок разведки:

1. `pages` — зафиксируй id и имена страниц.
2. `node <page-id> --depth 2`, затем `--depth 3-4` для нужных фреймов.
3. `render` двух-трёх ключевых экранов, чтобы увидеть макет глазами.
4. Тексты и стили: либо из ответа `/nodes` (`characters`, `fills`, `style`), либо одним проходом через плагин — быстрее и без лимита.
5. Сырые ответы складывай в рабочую папку: повторные запросы тратят квоту.

Помни: `GET /files/:key` без `depth` отдаёт весь файл (десятки и сотни МБ). Начинай всегда с `?depth=1`.

---

## 5. Запись через локальный плагин

### 5.1. Раскладка

```
<work>/figma/
├── figma_api.py          # REST-чтение (§4)
├── figma_token.txt       # не в git
├── bridge.py             # HTTP-мост
├── figcmd.py             # отправить JS в плагин и дождаться ответа
├── scripts/              # рабочие JS-фрагменты и сборки
└── plugin/
    ├── manifest.json
    ├── code.js
    └── ui.html
```

Всё — в рабочей папке вне git.

### 5.2. Установка плагина (один раз)

1. Figma Desktop → меню → `Plugins` → `Development` → **`Import plugin from manifest…`** → выбрать `plugin/manifest.json`.
2. Плагин появится в том же меню как `Plugins → Development → <name>`.
3. Запасной путь — файл настроек `%APPDATA%\Figma\settings.json`, массив `localFileExtensions`. Figma сама добавляет туда записи вида `{"manifestPath": "...", "lastKnownName": "...", "fileMetadata": {...}}`. Вручную править не нужно: используй импорт.

Если менял `manifest.json` (например, домен моста), плагин нужно переимпортировать/перезапустить.

### 5.3. `plugin/manifest.json`

```json
{
  "name": "Agent Bridge",
  "id": "<уникальный 19-значный id>",
  "api": "1.0.0",
  "main": "code.js",
  "ui": "ui.html",
  "editorType": ["figma"],
  "documentAccess": "dynamic-page",
  "networkAccess": {
    "allowedDomains": ["http://localhost:8765"],
    "reasoning": "Local bridge for automated prototyping"
  }
}
```

- `id` — идентификатор плагина; для локальной разработки подойдёт любой уникальный номер, Figma сохранит его в настройках.
- `documentAccess: "dynamic-page"` — рекомендованный режим: страницы грузятся по требованию (см. §8).
- `networkAccess` разрешает только мост. Для `localhost` обязателен `reasoning`. IP-литерал `127.0.0.1` Figma в этом поле отвергает.

### 5.4. `plugin/code.js`

```javascript
figma.showUI(__html__, { width: 360, height: 120, visible: false });

figma.ui.onmessage = async function (msg) {
  if (!msg || msg.type !== 'run') return;
  try {
    const runner = new Function('figma', 'html',
      'return (async function(){\n' + msg.code + '\n})();');
    const value = await runner(figma, __html__);
    figma.ui.postMessage({
      type: 'result', id: msg.id, ok: true,
      value: value === undefined ? null : value
    });
  } catch (err) {
    figma.ui.postMessage({
      type: 'result', id: msg.id, ok: false,
      error: String((err && err.stack) || err)
    });
  }
};
```

### 5.5. `plugin/ui.html`

```html
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><style>
body{margin:0;background:#1a1a1a;color:#eee;font:12px sans-serif}
</style></head>
<body>
<div id="s">agent bridge…</div>
<script>
  var BASE = 'http://localhost:8765';
  var statusEl = document.getElementById('s');
  var busy = false;

  function setStatus(t) { statusEl.textContent = t; }

  function post(path, body) {
    return fetch(BASE + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
  }

  async function poll() {
    if (!busy) {
      try {
        var r = await fetch(BASE + '/next', { cache: 'no-store' });
        if (r.status === 200) {
          var cmd = await r.json();
          busy = true;
          setStatus('running ' + cmd.id);
          parent.postMessage({ pluginMessage: { type: 'run', id: cmd.id, code: cmd.code } }, '*');
        }
      } catch (e) { /* мост не запущен */ }
    }
    setTimeout(poll, 350);
  }

  window.onmessage = function (e) {
    var msg = e.data && e.data.pluginMessage;
    if (!msg) return;
    if (msg.type === 'result') {
      busy = false;
      setStatus('done ' + msg.id);
      post('/result', { id: msg.id, ok: msg.ok, value: msg.value, error: msg.error })
        .catch(function () {});
    } else if (msg.type === 'log') {
      post('/log', { message: msg.message }).catch(function () {});
    }
  };

  poll();
</script>
</body>
</html>
```

### 5.6. `bridge.py`

```python
"""HTTP-мост «агент ⇄ плагин Figma». Запуск: python bridge.py"""
import json
import os
import queue
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = int(os.environ.get("BRIDGE_PORT", "8765"))
cmds = queue.Queue()
last = {}
counter = [0]
lock = threading.Lock()


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def _send(self, code, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "*")
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "*")
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self):
        path = self.path.split("?")[0]
        if path == "/health":
            return self._send(200, {"ok": True, "service": "figma-bridge"})
        if path == "/next":
            try:
                return self._send(200, cmds.get_nowait())
            except queue.Empty:
                self.send_response(204)
                self.send_header("Access-Control-Allow-Origin", "*")
                self.send_header("Content-Length", "0")
                self.end_headers()
                return
        if path == "/last":
            with lock:
                return self._send(200, last)
        return self._send(404, {"error": "not found"})

    def do_POST(self):
        global last
        path = self.path.split("?")[0]
        length = int(self.headers.get("Content-Length") or 0)
        data = json.loads(self.rfile.read(length) or b"{}")
        if path == "/cmd":
            with lock:
                counter[0] += 1
                cid = counter[0]
            cmds.put({"id": cid, "code": data.get("code", "")})
            return self._send(200, {"id": cid})
        if path == "/result":
            with lock:
                last = data
            return self._send(200, {"ok": True})
        if path == "/log":
            print("[plugin]", data.get("message"), flush=True)
            return self._send(200, {"ok": True})
        return self._send(404, {"error": "not found"})

    def log_message(self, *args):
        return


if __name__ == "__main__":
    print("bridge on http://localhost:%d" % PORT, flush=True)
    ThreadingHTTPServer(("", PORT), Handler).serve_forever()
```

Порт 8765 зашит в трёх местах: `bridge.py`, `ui.html`, `manifest.json`. Меняешь один — меняй все три.

### 5.7. Управление из терминала

Запуск (в отдельном окне/фоне, до запуска плагина):

```powershell
python bridge.py
```

Отправить JS-фрагмент и дождаться ответа:

```powershell
python figcmd.py scripts/tree.js --save out/tree.json
python figcmd.py scripts/build.js --timeout 300
```

`figcmd.py`:

```python
import json
import os
import sys
import time
import urllib.request

BASE = os.environ.get("BRIDGE_URL", "http://localhost:8765")


def post(path, payload):
    req = urllib.request.Request(BASE + path,
        data=json.dumps(payload).encode("utf-8"), method="POST")
    req.add_header("Content-Type", "application/json")
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode("utf-8"))


def get(path):
    with urllib.request.urlopen(BASE + path, timeout=30) as r:
        raw = r.read().decode("utf-8")
        return json.loads(raw) if raw.strip() else None


def main():
    path = sys.argv[1]
    save = None
    timeout = 180
    if "--save" in sys.argv:
        save = sys.argv[sys.argv.index("--save") + 1]
    if "--timeout" in sys.argv:
        timeout = int(sys.argv[sys.argv.index("--timeout") + 1])

    code = open(path, encoding="utf-8").read()
    if "--arg" in sys.argv:
        arg = sys.argv[sys.argv.index("--arg") + 1]
        code = "const ARG = " + json.dumps(arg, ensure_ascii=False) + ";\n" + code

    cid = post("/cmd", {"code": code})["id"]
    print("[figcmd] queued #%d (%d chars)" % (cid, len(code)), flush=True)

    deadline = time.time() + timeout
    while time.time() < deadline:
        result = get("/last")
        if result and result.get("id") == cid:
            if save:
                with open(save, "w", encoding="utf-8") as f:
                    json.dump(result.get("value"), f, ensure_ascii=False, indent=2)
                print("[figcmd] saved " + save)
            if not result.get("ok"):
                print("[figcmd] ERROR:\n" + (result.get("error") or ""))
                sys.exit(1)
            print(json.dumps(result.get("value"), ensure_ascii=False, indent=2)[:20000])
            return
        time.sleep(0.6)
    print("[figcmd] timeout waiting for result")
    sys.exit(2)


if __name__ == "__main__":
    main()
```

Фрагмент — обычный JS в контексте Plugin API: `figma`, `html`, `await`, `return`. Пример `scripts/tree.js`:

```javascript
const page = figma.currentPage;
const out = [];
for (const node of page.children) {
  out.push({ id: node.id, name: node.name, type: node.type, w: node.width, h: node.height });
}
return out;
```

Рендер узла без лимитов REST — через `exportAsync`:

```javascript
const node = figma.getNodeById('12:678');
const bytes = await node.exportAsync({
  format: 'PNG',
  constraint: { type: 'SCALE', value: 1 }
});
return { b64: figma.base64Encode(bytes), w: node.width, h: node.height };
```

На клиенте дождись результата, декодируй `b64` из base64 в файл и проверь `w`/`h`.

### 5.8. Запуск и ограничения

- Плагин запускается вручную: правый клик по холсту → `Plugins` → `Development` → `<name>`. UI скрыт, плагин держится открытым и принимает команды.
- Плагин закрыли — очередь не выполняется. Открыть снова: `Ctrl+Alt+P` («Run last plugin») или через меню.
- Правки `code.js`/`ui.html` применяются после повторного запуска плагина.
- Порядок неважен: плагин опрашивает мост каждые ~350 мс и подхватит команду, как только мост появится.

---

## 6. Процесс работы

### Этап 0. Подготовка

Проверь токен (`me`), запусти Desktop, создай рабочую папку, убедись, что она в `.gitignore`. Зафиксируй исходное состояние: список страниц и фреймов до правок — позже это докажет, что чужое не сломано.

### Этап 1. Разведка

`pages` → структура страниц → деревья нужных секций → рендеры 2–3 экранов. Смотри на актуальный макет, а не на старые PNG или README: они могли устареть.

Результат этапа — инвентаризация (JSON/текст) и несколько PNG. Не держи структуру «в голове».

### Этап 2. Сверка с требованиями

Сравни источник истины с тем, что есть в макете. Составь список: что уже есть, чего не хватает, что противоречит правилам. Спорные места — вопрос пользователю, а не «додумать». Если правил нет, предложи структуру и согласуй до записи.

### Этап 3. План набора

Зафиксируй до сборки:

- где размещается набор (страница и **секция**), сколько фреймов и какие;
- размеры фреймов, сетку, отступы;
- палитру и типографику — из существующих фреймов, а не из головы;
- имена фреймов и слоёв, коды экранов;
- прототипные переходы и стартовую точку flow;
- что в набор **не** входит (служебные подписи, пояснения, коды на экране).

### Этап 4. Пилотный экран

Собери один самый показательный фрейм, отрендерь и сравни с ожиданием. Только после этого масштабируй на весь набор. Собирать весь набор вслепую — почти гарантированная переделка.

### Этап 5. Сборка

- Один скрипт на набор, лежит в рабочей папке, запускается повторно.
- Сборка идемпотентна: скрипт находит свой прошлый результат (по имени секции или `pluginData`) и пересобирает его целиком, не трогая чужие узлы.
- Все изменения — через Plugin API. Ручные правки будут потеряны при следующем запуске.
- Пиши лог: создано/обновлено фреймов, ошибки, время.

### Этап 6. Проверка

- Рендер каждого фрейма (`scale=1` даёт точные пиксели) и визуальное сравнение с референсом.
- Тексты: без обрезки, без плейсхолдеров, кириллица на месте, переносы как в макете.
- Размеры, координаты и цвета при сомнении — через `getNodeById` + `absoluteBoundingBox` / `fills`.
- Состояния: disabled, hover, empty, длинные значения — если они есть в продукте.

### Этап 7. Выгрузка и документация

- PNG по одному на фрейм в репозиторий + README-индекс: frame id, назначение, связь с пунктами правил.
- Имена файлов предсказуемые: `<код> — <название>.png`.
- Запиши в документацию проекта id секции и фреймов, чтобы следующая сессия не искала их заново.
- Если выгрузка в репозитории уже есть — обнови её вместе с макетом, иначе она начнёт врать.

### Этап 8. Уборка

- Останови мост, закрой плагин (или предупреди, что он остался открытым).
- `git status`: в коммит не должны попасть токен, логи, дампы и временные PNG.
- Сохрани скрипт сборки — он понадобится для следующей итерации.

---

## 7. Правила безопасной записи

- Сначала чтение, потом запись. Не меняй то, чего не посмотрел.
- Новое — рядом со старым. Существующие фреймы не перезаписывай и не удаляй.
- Один набор — одна секция с осмысленным именем.
- Цвета и шрифты бери из макета, а не из общей памяти.
- Никакой служебной информации на экранах (коды экранов, пункты правил, подписи «как это работает»), если продукт этого не просит.
- Если требование противоречит макету — остановись и спроси.

---

## 8. Грабли и обходные пути

### REST API

- `use_absolute_bounds` принимает только `true`/`false`; `1` даёт `HTTP 400`.
- Ссылки на изображения живут ~30 дней — рендерь и скачивай сразу.
- PNG скачивай питоном (`urllib`). `Invoke-WebRequest` по S3-ссылке может падать с «Базовое соединение закрыто».
- `scale=1` для фрейма 1920×1080 даёт ровно 1920×1080; для ретины — `scale=2`.
- `GET /files/:key?depth=1` отдаёт только страницы. Глубокое дерево тяни через `/nodes?ids=...&depth=N`, иначе ответ слишком большой.
- Лимиты чтения: на Starter квота выгорает быстро. `HTTP 429` с `Retry-After` до нескольких суток и `x-figma-rate-limit-type: low`. После 429 чтение через REST (включая images/nodes) недоступно — переключайся на плагин. `me` и `?depth=1` при этом могут ещё отвечать: проверяй фактически, а не по памяти.
- Кириллица в консоли Windows: без `sys.stdout.reconfigure(encoding="utf-8")` печать падает с `UnicodeEncodeError` или показывает мусор.

### Плагин

- `networkAccess.allowedDomains` — `http://localhost:8765`; `127.0.0.1` Figma отвергает, для localhost обязателен `reasoning`.
- Порт может быть занят другим процессом. Проверяй, что `/health` отвечает именно мостом (по уникальному полю `service`). На Windows два процесса иногда слушают один порт из-за `SO_REUSEADDR` — запросы молча уходят «не туда».
- Если порт занят: `BRIDGE_PORT` + правка `ui.html` и `manifest.json`; клиентам — `BRIDGE_URL`.
- Закрытый плагин = мёртвая очередь. Держи окно Figma открытым.
- Режим `dynamic-page`: до обращения к другим страницам нужен `await figma.loadAllPagesAsync()`, переключение — `await figma.setCurrentPageAsync(page)`. Присваивание `figma.currentPage = page` не работает.
- Текст: перед `characters` или `createText` вызови `await figma.loadFontAsync({ family, style })` для каждого используемого шрифта.
- Цвета в `fills` — `{r, g, b}` в диапазоне 0..1, не 0..255; прозрачность — отдельным `opacity`.
- Результат должен быть JSON-сериализуемым: узлы не возвращай, только id, имена и числа. Картинки — через `figma.base64Encode`.
- Прототипы: переходы — `node.reactions`, стартовая точка flow — `figma.currentPage.flowStartingPoints`. Сверяй сигнатуры с текущей версией Plugin API.
- `figma.createPage()` на Starter упирается в лимит трёх страниц. Новый лист заменяет новая секция.

### Figma Desktop и Windows

- Свёрнутое окно не поднимается `ShowWindow`/`SetForegroundWindow`; помогает `PostMessage(hwnd, WM_SYSCOMMAND, SC_RESTORE, 0)`.
- Клики и клавиши из процесса низкой целостности молча не доходят до Figma (UIPI): автоматизация должна идти с обычного уровня. Иначе скриншоты «не меняются» без единой ошибки.
- Путь к плагину в меню зависит от версии: правый клик по холсту → `Plugins` → `Development` → `<name>`. `Ctrl+/` может не открывать quick actions — не полагайся на него.
- Перед кликами делай скриншот и проверяй, что окно на переднем плане и в нужном состоянии.

### Лимиты и тариф

- Starter: лимит страниц (3) и быстрое выгорание квоты чтения.
- Dev Mode MCP требует платного Dev/Full-места.
- Ретраи по 429 бессмысленны: `Retry-After` измеряется часами и сутками.

---

## 9. Чек-лист перед сдачей

- [ ] токен не попал в git, логи и переписку;
- [ ] сборка идемпотентна и запускается повторно;
- [ ] каждый фрейм отрендерен и проверен глазами;
- [ ] тексты, цвета и шрифты сверены с источником истины;
- [ ] id секции и фреймов записаны в документацию проекта;
- [ ] PNG-выгрузка обновлена и названа по шаблону;
- [ ] мост остановлен, плагин закрыт или это явно оговорено;
- [ ] `git status` чистый от временных файлов.

---

## 10. Ссылки

- REST API: https://www.figma.com/developers/api
- Plugin API: https://www.figma.com/plugin-docs/
- Манифест плагина: https://developers.figma.com/docs/plugins/manifest/
