# Telegram Tracking Redirect

Мини-приложение для трекинга рекламного трафика Meta на Telegram-бота.

## Запуск

1. Установите зависимости:

```bash
npm install
```

2. Создайте `.env` по примеру `.env.example`:

```env
TELEGRAM_BOT_USERNAME=rbhdfxbot
DATABASE_URL="file:./dev.db"
```

3. Подготовьте базу:

```bash
npm run prisma:generate
npm run db:push
```

4. Запустите проект:

```bash
npm run dev
```

## Трекинг Telegram Bot Starts

Ссылка для Meta Ads должна вести на публичный route `/r` вашего домена:

```text
https://site.kz/r?utm_source=meta&utm_medium=paid&utm_campaign={{campaign.name}}&utm_content={{ad.name}}&campaign_id={{campaign.id}}&adset_id={{adset.id}}&ad_id={{ad.id}}&placement={{placement}}
```

При открытии `/r` приложение сохраняет клик, генерирует короткий безопасный `click_id` и показывает быструю мобильную страницу с автоматическим переходом в Telegram:

```text
https://t.me/rbhdfxbot?start=click_id
```

Когда бот получает команду:

```text
/start abc123
```

он должен передать `click_id` и данные пользователя в endpoint:

```http
POST /api/bot-start
Content-Type: application/json

{
  "click_id": "abc123",
  "telegram_user_id": "123456789",
  "telegram_username": "username",
  "first_name": "Name",
  "last_name": "Surname"
}
```

Пример интеграции для Node.js-бота:

```ts
bot.start(async (ctx) => {
  const clickId = ctx.startPayload;

  if (clickId) {
    await fetch("https://site.kz/api/bot-start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        click_id: clickId,
        telegram_user_id: String(ctx.from.id),
        telegram_username: ctx.from.username,
        first_name: ctx.from.first_name,
        last_name: ctx.from.last_name,
      }),
    });
  }
});
```

Один `telegram_user_id` засчитывается как один уникальный старт. Повторные старты не увеличивают статистику.
# rbhoodredirect
