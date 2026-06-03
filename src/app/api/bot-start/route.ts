import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

type BotStartPayload = {
  click_id?: unknown;
  telegram_user_id?: unknown;
  telegram_username?: unknown;
  first_name?: unknown;
  last_name?: unknown;
};

export async function POST(request: Request) {
  let payload: BotStartPayload;

  try {
    payload = (await request.json()) as BotStartPayload;
  } catch {
    return NextResponse.json(
      { success: false, error: "Некорректный JSON" },
      { status: 400 },
    );
  }

  const clickId = toOptionalString(payload.click_id);
  const telegramUserId = toOptionalString(payload.telegram_user_id);

  if (!clickId || !telegramUserId) {
    return NextResponse.json(
      { success: false, error: "click_id и telegram_user_id обязательны" },
      { status: 400 },
    );
  }

  const result = await prisma.$transaction(async (tx) => {
    const click = await tx.trackingClick.findUnique({
      where: {
        clickId,
      },
    });

    if (!click) {
      return { found: false, counted: false };
    }

    const previousStart = await tx.trackingClick.findFirst({
      where: {
        telegramUserId,
        botStartedAt: {
          not: null,
        },
      },
      select: {
        id: true,
      },
    });

    if (previousStart || click.botStartedAt) {
      return { found: true, counted: false };
    }

    await tx.trackingClick.update({
      where: {
        clickId,
      },
      data: {
        botStartedAt: new Date(),
        telegramUserId,
        telegramUsername: toOptionalString(payload.telegram_username),
        firstName: toOptionalString(payload.first_name),
        lastName: toOptionalString(payload.last_name),
      },
    });

    return { found: true, counted: true };
  });

  return NextResponse.json({
    success: true,
    ...result,
  });
}

function toOptionalString(value: unknown) {
  if (typeof value === "number") return String(value);
  if (typeof value !== "string") return undefined;

  const trimmed = value.trim();
  return trimmed || undefined;
}
