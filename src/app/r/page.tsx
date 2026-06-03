import type { Metadata } from "next";
import { headers } from "next/headers";
import { createTrackingClick, getTelegramBotUrl } from "@/lib/tracking";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Открываем Telegram-бота",
  robots: {
    index: false,
    follow: false,
  },
};

type RedirectPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function RedirectPage({ searchParams }: RedirectPageProps) {
  const params = await searchParams;
  const headerStore = await headers();
  const click = await createTrackingClick({
    params,
    userAgent: headerStore.get("user-agent") || undefined,
    ip: getRequestIp(headerStore),
    referrer: headerStore.get("referer") || undefined,
  });
  const telegramUrl = getTelegramBotUrl(click.clickId);

  return (
    <main className="redirect-page">
      <section className="redirect-panel" aria-live="polite">
        <div className="redirect-brand">
          <img
            className="redirect-logo"
            src="/company-logo.png"
            alt="Robinhood Team"
            width={86}
            height={128}
          />
        </div>
        <div className="redirect-loader" aria-hidden="true" />
        <h1>Открываем Telegram-бота...</h1>
        <p>Если Telegram не открылся автоматически, нажмите кнопку ниже</p>
        {telegramUrl ? (
          <>
            <a className="button redirect-button" href={telegramUrl}>
              Открыть бота
            </a>
            <script
              dangerouslySetInnerHTML={{
                __html: `window.setTimeout(function(){ window.location.href = ${JSON.stringify(
                  telegramUrl,
                )}; }, 700);`,
              }}
            />
          </>
        ) : (
          <p className="error">TELEGRAM_BOT_USERNAME не настроен</p>
        )}
      </section>
    </main>
  );
}

function getRequestIp(headerStore: Awaited<ReturnType<typeof headers>>) {
  const forwardedFor = headerStore.get("x-forwarded-for")?.split(",")[0]?.trim();

  return (
    headerStore.get("cf-connecting-ip") ||
    headerStore.get("x-real-ip") ||
    forwardedFor ||
    undefined
  );
}
