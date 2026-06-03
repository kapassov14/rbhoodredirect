import { randomBytes } from "crypto";
import { prisma } from "@/lib/db";

const TELEGRAM_START_SAFE = /^[A-Za-z0-9_-]+$/;

export function getTelegramBotUsername() {
  return process.env.TELEGRAM_BOT_USERNAME?.trim() || "";
}

export function getTelegramBotUrl(clickId: string) {
  const username = getTelegramBotUsername();

  if (!username) {
    return "";
  }

  return `https://t.me/${encodeURIComponent(username)}?start=${encodeURIComponent(clickId)}`;
}

export async function createTrackingClick({
  params,
  userAgent,
  ip,
  referrer,
}: {
  params: Record<string, string | string[] | undefined>;
  userAgent?: string;
  ip?: string;
  referrer?: string;
}) {
  const data = {
    utmSource: normalizeSingleValue(params.utm_source),
    utmMedium: normalizeSingleValue(params.utm_medium),
    utmCampaign: normalizeSingleValue(params.utm_campaign),
    utmContent: normalizeSingleValue(params.utm_content),
    campaignId: normalizeSingleValue(params.campaign_id),
    adsetId: normalizeSingleValue(params.adset_id),
    adId: normalizeSingleValue(params.ad_id),
    placement: normalizeSingleValue(params.placement),
    fbclid: normalizeSingleValue(params.fbclid),
    ip: ip || undefined,
    userAgent: userAgent || undefined,
    referrer: referrer || undefined,
    redirectedAt: new Date(),
  };

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const clickId = generateClickId();

    try {
      return await prisma.trackingClick.create({
        data: {
          clickId,
          ...data,
        },
      });
    } catch (error) {
      if (!isUniqueConstraintError(error)) {
        throw error;
      }
    }
  }

  throw new Error("Could not generate a unique click_id");
}

function normalizeSingleValue(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  const trimmed = raw?.trim();

  return trimmed || undefined;
}

function generateClickId() {
  const clickId = randomBytes(9).toString("base64url");

  if (clickId.length > 64 || !TELEGRAM_START_SAFE.test(clickId)) {
    return randomBytes(12).toString("hex");
  }

  return clickId;
}

function isUniqueConstraintError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2002"
  );
}
