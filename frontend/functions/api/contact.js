const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

export async function onRequestPost({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ detail: "Invalid JSON payload." }, 400);
  }

  // Honeypot anti-spam check
  if (body?.website) {
    return json(
      {
        ok: true,
        message: "Thank you. Your appointment request has been received.",
        delivered: false,
      },
      201
    );
  }

  const name = String(body?.name || "").trim();
  const email = String(body?.email || "").trim();
  const phone = String(body?.phone || "").trim();
  const subject = String(body?.subject || "General Enquiry").trim();
  const message = String(body?.message || "").trim();

  if (!name || name.length < 2) {
    return json({ detail: "Please provide your full name." }, 422);
  }
  if (!EMAIL_RE.test(email)) {
    return json({ detail: "Please provide a valid email address." }, 422);
  }

  // Optional live email delivery via Resend (configure RESEND_API_KEY + CONTACT_TO_EMAIL in Cloudflare)
  if (env?.RESEND_API_KEY && env?.CONTACT_TO_EMAIL) {
    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.CONTACT_FROM_EMAIL || "AAIWay Website <onboarding@resend.dev>",
        to: [env.CONTACT_TO_EMAIL],
        reply_to: email,
        subject: `[AAIWay Enquiry] ${subject}`,
        text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone || "N/A"}\nSubject: ${subject}\n\nMessage:\n${message || "(none)"}`,
      }),
    });

    if (!resendRes.ok) {
      return json(
        { detail: "Unable to send email right now. Please try again later." },
        503
      );
    }

    return json(
      {
        ok: true,
        message: "Thank you. Your appointment request has been sent.",
        delivered: true,
      },
      201
    );
  }

  // Clean fallback until email credentials are added in Cloudflare Pages settings
  return json(
    {
      ok: true,
      message: "Thank you. Your appointment request has been received.",
      delivered: false,
    },
    201
  );
}
