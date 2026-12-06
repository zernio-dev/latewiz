import { z } from "zod";

const usageUrl = "https://zernio.com/api/v1/usage";
const verifyUrl = "https://zernio.com/api/v1/auth/verify";
const upstreamErrorMessage = "Zernio could not complete API key validation. Please try again.";

const requestBody = z.object({ apiKey: z.string().trim().min(1) });

const usageCounts = z.object({
  uploads: z.number().optional(),
  profiles: z.number().optional(),
});

const usageStats = z.object({
  planName: z.string().trim().min(1),
  limits: usageCounts.optional(),
  usage: usageCounts.optional(),
});

const verifiedKey = z.object({
  valid: z.literal(true),
  authType: z.literal("api_key"),
});

function json(
  body: { error: string } | { data: z.infer<typeof usageStats> | null },
  status = 200,
  retryAfter?: string,
) {
  const headers = new Headers({ "Cache-Control": "no-store" });
  if (retryAfter && /^\d+$/.test(retryAfter)) {
    headers.set("Retry-After", retryAfter);
  }
  return Response.json(body, { status, headers });
}

function upstreamError(response: Response) {
  if (response.status === 401) {
    return json({ error: "Invalid API key" }, 401);
  }
  if (response.status === 403) {
    return json({ error: "Zernio denied access for this API key" }, 403);
  }
  if (response.status === 429) {
    const retryAfter = response.headers.get("Retry-After") ?? undefined;
    return json({ error: "Zernio is rate limiting validation. Please try again later." }, 429, retryAfter);
  }
  return json({ error: upstreamErrorMessage }, 502);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON request" }, 400);
  }

  const parsedBody = requestBody.safeParse(body);
  if (!parsedBody.success) {
    return json({ error: "API key is required" }, 400);
  }

  const { apiKey } = parsedBody.data;
  if (!/^(?:sk_|zrk_)[A-Za-z0-9_-]+$/.test(apiKey)) {
    return json({ error: "Invalid API key format. Use a key starting with 'sk_' or 'zrk_'." }, 400);
  }

  const signal = AbortSignal.timeout(10_000);
  const options = {
    headers: { Authorization: `Bearer ${apiKey}`, Accept: "application/json" },
    cache: "no-store",
    redirect: "error",
    signal,
  } satisfies RequestInit;

  try {
    const usage = await fetch(usageUrl, options);
    if (usage.ok) {
      const stats = usageStats.safeParse(await usage.json());
      if (!stats.success) {
        return json({ error: "Zernio returned invalid usage data. Please try again." }, 502);
      }
      return json({ data: stats.data });
    }

    void usage.body?.cancel().catch(() => {});
    if (usage.status !== 403) {
      return upstreamError(usage);
    }

    // A valid restricted key can lack access to billing.
    const verification = await fetch(verifyUrl, options);
    if (!verification.ok) {
      void verification.body?.cancel().catch(() => {});
      return upstreamError(verification);
    }
    if (!verifiedKey.safeParse(await verification.json()).success) {
      return json({ error: "Zernio returned an unexpected validation response. Please try again." }, 502);
    }
    return json({ data: null });
  } catch {
    if (signal.aborted) {
      return json({ error: "Zernio did not respond in time. Please try again." }, 504);
    }
    return json({ error: upstreamErrorMessage }, 502);
  }
}
