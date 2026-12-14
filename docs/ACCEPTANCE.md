# Приёмка локального стенда · 8 декабря 2026

**Доступен для редакционной и инженерной проверки. Решение о production-релизе: не выпускать.** Исходный каталог `/home/otto/project/Energo_sernice` был пуст и не являлся Git-репозиторием. Предыдущего commit SHA, ветки и локальных изменений не было. Новый Git: `rebuild/astra`, точный SHA рабочей поставки — `git rev-parse HEAD`. Действующий сайт использовался только для чтения.

## Что проверено

- Production-сборка Next и TypeScript завершились успешно. Состав маршрутов: [`build.log`](../artifacts/build.log).
- Vitest: **7/7** проверок валидации. Playwright: **4/4** сценария, включая проверку всех 59 импортированных материалов, 52 листов каталога, 51 перенаправления файлов, поиска, фильтра, сравнения, 404, редакторской роли, предпросмотра, публикации, заявки и закрытого вложения. [`unit.log`](../artifacts/unit.log), [`e2e.json`](../artifacts/e2e.json).
- Проверены SHA-256 оригиналов и четыре архивных файла. PostgreSQL dump восстановлен в отдельную БД; [контрольные количества](../artifacts/restore-check.txt). Тестовая БД восстановления удалена.
- Lighthouse CI 12.6.1, мобильная лабораторная эмуляция, три прогона `/`: Performance **90, 90, 91**, Accessibility **100**, Best Practices **100**, SEO **69**. Медиана LCP **3,58 с**, CLS **0**. SEO включает преднамеренный запрет индексации staging. INP на реальном трафике не измерялся; TBT не приравнивался к INP. [Результаты](../artifacts/lighthouse-home.json).
- `npm audit --omit=dev`: **5 moderate, 0 high, 0 critical**. Это проверка зависимостей времени исполнения, не полный аудит приложения. [`security-audit.json`](../artifacts/security-audit.json).
- CMS на `/admin`: авторизация, три роли, фото, новые версии PDF, черновики, история, публикация, редакторская навигация, журнал действий коллекций, назначение обращений, приватные вложения и CSV. Проверена недоступность обращений редактору и анонимному пользователю. Почтовый транспорт и доставка внешнему получателю не настроены.

## Визуальная приёмка

1. **Композиция:** [первый проход](../artifacts/screenshots/gate1/home.jpg). Уменьшено избыточное поле между решениями и услугами; скорректирован трекинг заголовка.
2. **Экспозиция:** [пластина прибора](../artifacts/screenshots/gate2/equipment.jpg), [мобильная обложка](../artifacts/screenshots/gate2/home.jpg). Увеличены зоны нажатия; GSAP загружается для видимого прибора, у фотографии hero отдельный мобильный кроп.
3. **Внутренние страницы и адаптивность:** найден лишний горизонтальный вылет пластины на 320 px и растянутая служебная иконка на контактах. Исправлены минимальный размер grid-колонки и шаблон контактов. Финальный прогон: 28 снимков, все ответы 200, без обнаруженного горизонтального переполнения и сломанных изображений. Главная и каталог проверены на всех девяти ширинах задания. Для четырёх основных шаблонов axe с тегами WCAG 2 A/AA, 2.1 AA не вернул нарушений. [Журнал](../artifacts/gate-3.json). Это не полная ручная проверка доступности.

| Экран | Снимки |
|---|---|
| Главная | [desktop](../artifacts/screenshots/desktop/home.jpg), [390](../artifacts/screenshots/mobile/home-390.jpg), [768](../artifacts/screenshots/tablet/home-768.jpg) |
| Компания, каталог, прибор | [компания](../artifacts/screenshots/desktop/company.jpg), [каталог](../artifacts/screenshots/desktop/products.jpg), [мобильный каталог](../artifacts/screenshots/mobile/products-390.jpg), [ЭНИП-2](../artifacts/screenshots/desktop/detail.jpg), [Showcase](../artifacts/screenshots/desktop/equipment.jpg) |
| Решение, проект | [цифровая подстанция](../artifacts/screenshots/desktop/solution.jpg), [Милодежская 1](../artifacts/screenshots/desktop/project.jpg) |
| Информационный центр | [документы](../artifacts/screenshots/desktop/documents.jpg), [новости](../artifacts/screenshots/desktop/news.jpg), [контакты](../artifacts/screenshots/desktop/contacts.jpg) |
| Заявки и управление | [форма](../artifacts/screenshots/desktop/request.jpg), [панель](../artifacts/screenshots/admin/dashboard.jpg) |

## Статусы

PASS относится к указанной проверке на локальном стенде.

```text
REFERENCE_RESEARCH=BLOCKED
DESIGN_SYSTEM=PASS
HOMEPAGE=PASS
INTERNAL_PAGES=PASS
CONTENT_INVENTORY=PASS
CONTENT_MIGRATION=BLOCKED
PRODUCT_CATALOG=BLOCKED
TECHNOLOGY_EXPLORER=NOT_RUN
EQUIPMENT_SHOWCASE=PASS
DOCUMENTATION_CENTER=PASS
SEARCH=PASS
INQUIRY_SYSTEM=PASS
ADMIN_PANEL=PASS
RESPONSIVE_GATE=PASS
VISUAL_GATE_1=PASS
VISUAL_GATE_2=PASS
VISUAL_GATE_3=PASS
SECURITY_GATE=BLOCKED
TEST_GATE=PASS
PERFORMANCE_GATE=FAIL
SEO_GATE=BLOCKED
STAGING_READY=PASS
PRODUCTION_READY=BLOCKED
```

`REFERENCE_RESEARCH`: оригинал и кейс студии доступны, Pixlpin возвратил 403. `TECHNOLOGY_EXPLORER` заменён Equipment Showcase по уточнению задания. `STAGING_READY` означает работающий **локальный** стенд с БД и администратором, не внешний хостинг.

**До релиза:** инженерная приёмка извлечённых таблиц, исполнений и перечня проектов из презентаций; сверка прав, юридического лица и актуальности сертификатов; согласование обработки заявок, сроков хранения и антивирусной проверки вложений; настройка SMTP, внешнего staging/TLS и мониторинга; разбор зависимостей; достижение целевого LCP; SEO-проверка с конечным доменом. Для текущей версии глобальные контакты и часть копирайтинга главной меняются в коде; матрица совместимости между конкретными исполнениями не подтверждена производителем. Не настроены автоматическое продвижение сборки на сервер и внешние уведомления сотрудников. Полевая производительность и внешние интеграции не принимались. Порядок запуска, выпуска и отката — в [README](../README.md).
