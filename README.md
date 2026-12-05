# devops-kt3

Учебное Node.js-приложение для задания KT3: Jest, ESLint, Docker и GitHub Actions.

## Требования
- Node.js 20+
- npm и Git
- Docker Desktop (для локальной сборки)
- Аккаунт GitHub

HTTP-сервер написан на встроенном модуле Node.js. Jest и ESLint запускаются через `npx`, поэтому `npm ci` не устанавливает runtime-зависимости.

## Запуск
```bash
npm ci
npm start
```
Проверки в браузере:
- http://localhost:3000/ — `KT3 App`
- http://localhost:3000/health — `{"status":"ok"}`

Остановка: `Ctrl + C`.

## Тесты и линтер
```bash
npm test
npm run lint
```
Два Jest-теста проверяют маршруты. Дополнительный тест в CI проверяет доступность PostgreSQL по TCP. Локально без `DATABASE_URL` он пропускает проверку подключения.

## Docker
```bash
docker build -t devops-kt3 .
docker run --rm -p 3000:3000 devops-kt3
```
Затем открой http://localhost:3000/health.

## 1. Создание GitHub-репозитория
Создай на GitHub пустой репозиторий `devops-kt3`. Не добавляй README или .gitignore через сайт — они уже находятся в проекте.

Открой PowerShell в папке проекта:
```powershell
git init
git branch -M main
git add .
git commit -m "Initial KT3 application and CI/CD"
git remote add origin https://github.com/ТВОЙ-ЛОГИН/devops-kt3.git
git push -u origin main
```
Замени `ТВОЙ-ЛОГИН` на свой GitHub username.

Создай `develop`:
```powershell
git switch -c develop
git push -u origin develop
```

Создай feature-ветку:
```powershell
git switch -c feature/kt3
```
Чтобы появился отдельный коммит для PR, добавь в конец README строку `Feature KT3 implementation`, затем:
```powershell
git add README.md
git commit -m "Add KT3 feature notes"
git push -u origin feature/kt3
```

## 2. PR в develop
1. GitHub → Pull requests → New pull request.
2. Base: `develop`; Compare: `feature/kt3`.
3. Создай PR и дождись успешных `lint` и `test`.
4. Нажми Merge pull request.
Для PR в develop публикация Docker-образа не запускается.

## 3. PR из develop в main
1. Создай новый PR: base `main`, compare `develop`.
2. Дождись успешных `lint` и `test`.
3. Смержи PR.
После слияния в `main` возникает событие push, поэтому запускается `build-and-push`.

## 4. Защита main
После появления `main` на GitHub:
1. Settings → Branches → Add branch protection rule.
2. Branch name pattern: `main`.
3. Включи **Require a pull request before merging**.
4. Включи **Require status checks to pass before merging**.
5. Выбери проверки `lint` и `test` (они появятся после первого запуска workflow).
6. Сохрани правило.

Не добавляй `build-and-push` в обязательные проверки: он выполняется уже после push в main.

## 5. Проверка GHCR
После слияния PR в main:
1. Actions → запуск `KT3 CI/CD`.
2. Проверь, что `lint`, `test`, `build-and-push` завершились успешно.
3. Открой профиль GitHub → Packages и найди `devops-kt3`.

Workflow публикует два тега: `latest` и полный SHA коммита. Если публикация не прошла, проверь логи Actions и разрешение `packages: write`.

## 6. Демонстрация упавшего теста
Не ломай тест прямо в main. Создай ветку от develop:
```powershell
git switch develop
git pull
git switch -c feature/broken-test
```
В `tests/app.test.js` временно измени ожидаемую строку `"KT3 App"` на `"Wrong App"`. Затем:
```powershell
git add tests/app.test.js
git commit -m "Test CI failure"
git push -u origin feature/broken-test
```
Открой PR из `feature/broken-test` в `develop`.

Ожидаемый результат:
- `lint` — успешно;
- `test` — ошибка;
- `build-and-push` — не запускается.

Сделай скриншот Actions с упавшим `test`. Не сливай сломанный PR. После демонстрации закрой PR или исправь тест отдельным коммитом.

## Как работает pipeline
- `lint` запускается первым.
- `test` зависит от `lint` через `needs: lint`.
- `build-and-push` зависит от `test` через `needs: test`.
- Публикация выполняется только при `push` в `main`.
- PostgreSQL 16 запускается как сервисный контейнер job `test`; health check ждёт готовности базы, а тест проверяет TCP-доступность адреса из `DATABASE_URL`.
Feature KT3 implementation