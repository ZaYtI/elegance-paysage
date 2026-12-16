type Attachment = {
  filename: string;
  content: Buffer;
  contentType: string;
};

type InlineImage = {
  cid: string;
  filename: string;
  content: Buffer;
  contentType: string;
};

type SendMailParams = {
  from: string;
  to: string;
  replyTo: string;
  subject: string;
  text: string;
  html: string;
  attachments: Attachment[];
  inlineImages?: InlineImage[];
};

async function getAccessToken(clientId: string, clientSecret: string, refreshToken: string) {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to refresh Gmail access token: ${response.status}`);
  }

  const data = (await response.json()) as { access_token: string };
  return data.access_token;
}

function encodeHeaderWord(value: string) {
  return `=?UTF-8?B?${Buffer.from(value, "utf-8").toString("base64")}?=`;
}

function encodeAddressHeader(value: string) {
  const match = value.match(/^(.*?)\s*(<[^>]+>)$/);
  if (!match) return value;
  const [, name, email] = match;
  if (!name || /^[\x00-\x7F]*$/.test(name)) return value;
  return `${encodeHeaderWord(name)} ${email}`;
}

function buildMimeMessage(params: SendMailParams) {
  const boundary = `boundary_${crypto.randomUUID()}`;
  const relatedBoundary = `related_${crypto.randomUUID()}`;
  const altBoundary = `alt_${crypto.randomUUID()}`;
  const inlineImages = params.inlineImages ?? [];

  const headers = [
    `From: ${encodeAddressHeader(params.from)}`,
    `To: ${encodeAddressHeader(params.to)}`,
    `Reply-To: ${encodeAddressHeader(params.replyTo)}`,
    `Subject: ${encodeHeaderWord(params.subject)}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
  ];

  const parts: string[] = [];

  const relatedParts = [
    `--${relatedBoundary}`,
    `Content-Type: multipart/alternative; boundary="${altBoundary}"`,
    "",
    `--${altBoundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from(params.text, "utf-8").toString("base64"),
    "",
    `--${altBoundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from(params.html, "utf-8").toString("base64"),
    "",
    `--${altBoundary}--`,
  ];

  for (const image of inlineImages) {
    relatedParts.push(
      "",
      `--${relatedBoundary}`,
      `Content-Type: ${image.contentType}; name="${image.filename}"`,
      "Content-Transfer-Encoding: base64",
      `Content-ID: <${image.cid}>`,
      `Content-Disposition: inline; filename="${image.filename}"`,
      "",
      image.content.toString("base64"),
    );
  }

  relatedParts.push("", `--${relatedBoundary}--`);

  parts.push(
    [
      `--${boundary}`,
      `Content-Type: multipart/related; boundary="${relatedBoundary}"`,
      "",
      relatedParts.join("\r\n"),
    ].join("\r\n"),
  );

  for (const attachment of params.attachments) {
    parts.push(
      [
        `--${boundary}`,
        `Content-Type: ${attachment.contentType}; name="${attachment.filename}"`,
        "Content-Transfer-Encoding: base64",
        `Content-Disposition: attachment; filename="${attachment.filename}"`,
        "",
        attachment.content.toString("base64"),
      ].join("\r\n"),
    );
  }

  const message = [headers.join("\r\n"), "", parts.join("\r\n"), "", `--${boundary}--`].join("\r\n");

  return Buffer.from(message, "utf-8").toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function sendGmailMessage(
  credentials: { user: string; clientId: string; clientSecret: string; refreshToken: string },
  mail: SendMailParams,
) {
  const accessToken = await getAccessToken(credentials.clientId, credentials.clientSecret, credentials.refreshToken);
  const raw = buildMimeMessage(mail);

  const response = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ raw }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Gmail send failed: ${response.status} ${errorBody}`);
  }
}
