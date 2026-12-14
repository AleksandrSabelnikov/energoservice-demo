# Развёртывание сайта «Энергосервис ЦС» в REG.RU

Пакет для **Linux VPS с SSH и Docker Compose v2**. Это приложение Next.js с Payload CMS и PostgreSQL, а не набор статических HTML-страниц. На тарифе с доступом только к PHP/FTP загрузка ZIP в `public_html` сайт не запустит.

## Первый запуск на отдельном VPS

1. Для `demo.neshtat.ru` откройте управление DNS-зоной `neshtat.ru` на действующих NS. Для `ns1.hosting.reg.ru` и `ns2.hosting.reg.ru` это панель хостинга REG.RU. Добавьте запись `demo`, тип `A`, значение — публичный IPv4 вашего VPS. Если поле просит полное имя, укажите `demo.neshtat.ru.`. Не изменяйте записи `@`, `www` или NS всего домена. Если уже есть запись `demo`, проверьте её назначение до изменений. Если есть AAAA-запись, она тоже должна вести на этот сервер.
2. Загрузите ZIP через SFTP в домашнюю папку пользователя сервера, **вне каталога публичных файлов**. Нужны `unzip`, `openssl`, Docker и команда `docker compose`, доступ к Docker Hub и npm для первой сборки.
3. Выполните по SSH:

   ```sh
   unzip energoservice-reg-ru.zip
   cd energoservice-reg-ru
   sh init-env.sh demo.neshtat.ru
   docker compose build app
   docker compose up -d --wait db
   docker compose run --rm app npm run payload -- migrate
   docker compose run --rm app node --import tsx scripts/migration/seed.ts
   docker compose up -d --wait app
   curl -fsS http://127.0.0.1:3137/health
   ```

   Ожидается `{"status":"ok"}`. Материалы импортируются из снимка в поставке: 59 редакционных записей, оригинальные PDF, фотографии и видео. Тестовые заявки, пароли и пользователи локального стенда не импортируются.
4. Если порты 80 и 443 свободны и доступны из интернета, включите HTTPS:

   ```sh
   docker compose --profile https up -d https
   ```

   Caddy получит сертификат автоматически. Если на VPS уже работает Nginx, Apache или панель управления хостингом, **пропустите эту команду**: настройте у существующего HTTPS-сайта проксирование на `http://127.0.0.1:3137`, сохраняя исходный `Host` и протокол `https`.
5. Откройте `https://demo.neshtat.ru/` и `https://demo.neshtat.ru/admin`. Реквизиты нового администратора сгенерированы на VPS:

   ```sh
   docker compose cp app:/app/.local/staging-login.json ./initial-admin.json
   chmod 600 initial-admin.json
   ```

   Перенесите реквизиты в менеджер паролей, задайте рабочую почту и новый пароль через кабинет. Не отправляйте файл в поддержку или в публичный чат.

## Эксплуатация

`docker compose ps` — состояние, `docker compose logs --tail=80 app` — журнал приложения. БД и приватные данные находятся в именованных томах. Сохраняйте `.env`, делайте резервные копии PostgreSQL и тома `private`. Не используйте `docker compose down -v` для обычного перезапуска: ключ `-v` удаляет данные.

Индексация тестового домена выключена. Перед переключением основного домена проверьте DNS, контакты, права на материалы, HTTPS, отправку обращения и его появление в `/admin`. Почтовый транспорт отдельно не настроен. Для переноса на конечный домен измените `DOMAIN` в `.env`, сохранив оба секрета, и пересоберите приложение. Для включения индексации задайте `INDEX_SITE=true` и на этапе сборки Dockerfile, и в окружении приложения `compose.yaml`, затем пересоберите и перезапустите.
