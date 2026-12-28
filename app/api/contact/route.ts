const LIMITS = { message: 4000, name: 120, email: 200, topic: 80 } as const;

const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > 20_000) {
    return Response.json({ error: "too_large" }, { status: 413 });
  }
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object") throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  // Hidden field that only bots fill in. Look successful, deliver nothing.
  if (text(body.website, 200)) return Response.json({ ok: true });

  const message = text(body.message, LIMITS.message);
  const name = text(body.name, LIMITS.name);
  const email = text(body.email, LIMITS.email);
  const topic = text(body.topic, LIMITS.topic);
  if (message.length < 10 || !name || !/^\S+@\S+\.\S{2,}$/.test(email)) {
    return Response.json({ error: "invalid" }, { status: 422 });
  }

  const webhook = process.env.CONTACT_WEBHOOK_URL;
  if (!webhook) {
    console.error("Contact form: CONTACT_WEBHOOK_URL is not set, so this message was not delivered.");
    return Response.json({ error: "not_configured" }, { status: 503 });
  }

  try {
    const response = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: `New enquiry from ${name} <${email}>${topic ? ` about ${topic}` : ""}\n\n${message}`,
        name,
        email,
        topic: topic || null,
        message,
        sentAt: new Date().toISOString(),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`webhook answered ${response.status}`);
  } catch (error) {
    console.error("Contact form: delivery failed.", error instanceof Error ? error.message : error);
    return Response.json({ error: "delivery_failed" }, { status: 502 });
  }
  return Response.json({ ok: true });
}
