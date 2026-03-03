# Quantum Level Ops Dashboard

Небольшое тестовое приложение в Retool для внутреннего просмотра lead / payout метрик из MongoDB.

## Как запускать
1. Поднять MongoDB и загрузить тестовые данные.
2. Подключить MongoDB resource в Retool.
3. Импортировать JSON export приложения.
4. Открыть приложение **Quantum Level Ops Dashboard**.

В приложении есть:
- фильтр по дате
- фильтр по offer
- фильтр по country
- таблица **Offer Performance**
- таблица **Affiliate ROI Proxy**

Все aggregation pipelines вынесены в файл `pipelines.js`.

## Предложенные индексы
### leads
- `{ createdAt: 1 }`
- `{ offerId: 1 }`
- `{ affiliateId: 1 }`
- `{ country: 1 }`

Если запросов станет больше, можно добавить составной индекс под частую фильтрацию:
- `{ createdAt: 1, offerId: 1, country: 1 }`

### payments
- `{ leadId: 1 }`
- `{ createdAt: 1 }`

## Безопасность
### Retool
- доступ к приложению только нужным ролям
- отдельно ограничить права на редактирование и на просмотр
- не давать всем доступ к resource settings

### MongoDB
- для Retool использовать read-only пользователя
- не использовать root / admin учётку в приложении
- ограничить доступ по IP / network rules

### PII
Поля `email` и `phone` в таблицах не выводятся.

## Как уменьшить риск тяжёлых запросов
- ограничивать date range
- использовать pagination там, где это нужно
- включить caching для повторяющихся запросов
- выставить timeout
- не тянуть лишние поля в таблицы
