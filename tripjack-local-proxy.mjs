import { createServer } from "node:http";
import { existsSync, readFileSync } from "node:fs";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const DEFAULT_TRIPJACK_HOTEL_API_URL = "https://apitest.tripjack.com/hms/v1";
const DEFAULT_ENDPOINT = "/hotel-searchquery-list";
const PORT = Number(process.env.PORT || 8787);

if (existsSync(".env")) {
  const envContent = readFileSync(".env", "utf8");

  for (const line of envContent.split("\n")) {
    const trimmedLine = line.trim();

    if (!trimmedLine || trimmedLine.startsWith("#")) {
      continue;
    }

    const separatorIndex = trimmedLine.indexOf("=");
    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmedLine.slice(0, separatorIndex).trim();
    const value = trimmedLine.slice(separatorIndex + 1).trim();

    if (key && !process.env[key]) {
      process.env[key] = value;
    }
  }
}

function sendJson(res, statusCode, body) {
  res.writeHead(statusCode, {
    ...corsHeaders,
    "Content-Type": "application/json",
  });
  res.end(JSON.stringify(body));
}

createServer(async (req, res) => {
  if (!req.url || req.url !== "/tripjack-hotel-proxy") {
    sendJson(res, 404, {
      success: false,
      message: "Use POST /tripjack-hotel-proxy",
    });
    return;
  }

  if (req.method === "OPTIONS") {
    res.writeHead(204, corsHeaders);
    res.end();
    return;
  }

  if (req.method !== "POST") {
    sendJson(res, 405, {
      success: false,
      message: "Only POST requests are supported.",
    });
    return;
  }

  try {
    const apiKey = process.env.TRIPJACK_API_KEY;
    if (!apiKey) {
      sendJson(res, 500, {
        success: false,
        message: "TRIPJACK_API_KEY is not configured.",
      });
      return;
    }

    const apiUrl =
      process.env.TRIPJACK_API_URL || DEFAULT_TRIPJACK_HOTEL_API_URL;

    let rawBody = "";
    for await (const chunk of req) {
      rawBody += chunk;
    }

    const requestBody = rawBody ? JSON.parse(rawBody) : {};
    const endpoint = (requestBody.endpoint || DEFAULT_ENDPOINT).trim();
    const method = (requestBody.method || "POST").trim().toUpperCase();
    const payload = requestBody.payload || {};

    if (!endpoint.startsWith("/")) {
      sendJson(res, 400, {
        success: false,
        message: "endpoint must start with '/'.",
      });
      return;
    }

    const tripjackResponse = await fetch(`${apiUrl}${endpoint}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        apikey: apiKey,
      },
      body: method === "GET" ? undefined : JSON.stringify(payload),
    });

    const rawResponse = await tripjackResponse.text();
    let parsedResponse = rawResponse;

    try {
      parsedResponse = rawResponse ? JSON.parse(rawResponse) : {};
    } catch {
      // Return the raw TripJack response if it is not valid JSON.
    }

    sendJson(res, tripjackResponse.status, parsedResponse);
  } catch (error) {
    sendJson(res, 500, {
      status: { success: false, httpStatus: 500 },
      errors: [
        {
          message:
            error instanceof Error ? error.message : "Unknown proxy error",
        },
      ],
    });
  }
}).listen(PORT, () => {
  console.log(
    `TripJack local proxy is running on http://127.0.0.1:${PORT}/tripjack-hotel-proxy`,
  );
});
