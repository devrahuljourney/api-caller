import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const DEFAULT_TRIPJACK_HOTEL_API_URL = "https://apitest.tripjack.com/hms/v1";
const DEFAULT_ENDPOINT = "/hotel-searchquery-list";

type ProxyRequest = {
  baseUrl?: string;
  endpoint?: string;
  payload?: unknown;
  method?: string;
  timeoutMs?: number;
};

const DEFAULT_TIMEOUT_MS = 30_000;
const MIN_TIMEOUT_MS = 1_000;
const MAX_TIMEOUT_MS = 120_000;

function stringifyForLog(value: unknown): string {
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

serve(async (req: Request): Promise<Response> => {
  console.log("[tripjack-hotel-proxy] Incoming request", {
    method: req.method,
    url: req.url,
  });

  if (req.method === "OPTIONS") {
    console.log("[tripjack-hotel-proxy] Handling CORS preflight");
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    console.log("[tripjack-hotel-proxy] Rejected non-POST request", {
      method: req.method,
    });
    return jsonResponse(
      {
        success: false,
        message: "Only POST requests are supported.",
      },
      405,
    );
  }

  try {
    const apiKey = Deno.env.get("TRIPJACK_API_KEY");
    console.log("[tripjack-hotel-proxy] API key present:", !!apiKey);
    if (apiKey) {
      const maskedApiKey = `${apiKey.slice(0, 4)}...${apiKey.slice(-4)}`;
      console.log("[tripjack-hotel-proxy] API key (masked):", maskedApiKey);
    }
    if (!apiKey) {
      console.log("[tripjack-hotel-proxy] Missing TRIPJACK_API_KEY");
      return jsonResponse(
        {
          success: false,
          message: "TRIPJACK_API_KEY is not configured.",
        },
        500,
      );
    }

    const body = (await req.json()) as ProxyRequest;
    const apiUrl = body.baseUrl?.trim() ||
      Deno.env.get("TRIPJACK_API_URL") ||
      DEFAULT_TRIPJACK_HOTEL_API_URL;
    const endpoint = body.endpoint?.trim() || DEFAULT_ENDPOINT;
    const method = body.method?.trim().toUpperCase() || "POST";
    const requestPayload = body.payload ?? {};
    const rawTimeoutMs = body.timeoutMs;
    const timeoutMs = typeof rawTimeoutMs === "number" &&
        Number.isFinite(rawTimeoutMs)
      ? Math.trunc(rawTimeoutMs)
      : DEFAULT_TIMEOUT_MS;

    console.log("[tripjack-hotel-proxy] Parsed proxy request body");
    console.log("[tripjack-hotel-proxy] Requested base URL:", apiUrl);
    console.log(
      "[tripjack-hotel-proxy] Requested endpoint:",
      `${apiUrl}${endpoint}`,
    );
    console.log("[tripjack-hotel-proxy] Requested method:", method);
    console.log(
      "[tripjack-hotel-proxy] Requested payload:",
      stringifyForLog(requestPayload),
    );
    console.log("[tripjack-hotel-proxy] Requested timeoutMs:", timeoutMs);

    if (!endpoint.startsWith("/")) {
      console.log("[tripjack-hotel-proxy] Invalid endpoint received", {
        endpoint,
      });
      return jsonResponse(
        {
          success: false,
          message: "endpoint must start with '/'.",
        },
        400,
      );
    }

    if (timeoutMs < MIN_TIMEOUT_MS || timeoutMs > MAX_TIMEOUT_MS) {
      console.log("[tripjack-hotel-proxy] Invalid timeoutMs received", {
        timeoutMs,
      });
      return jsonResponse(
        {
          success: false,
          message: `timeoutMs must be between ${MIN_TIMEOUT_MS} and ${MAX_TIMEOUT_MS}.`,
        },
        400,
      );
    }

    const finalUrl = `${apiUrl}${endpoint}`;
    const abortController = new AbortController();
    const timeoutHandle = setTimeout(() => abortController.abort(), timeoutMs);

    console.log("[tripjack-hotel-proxy] Calling TripJack now");

    let tripjackResponse: Response;
    try {
      tripjackResponse = await fetch(finalUrl, {
        method,
        headers: {
          "Content-Type": "application/json",
          apikey: apiKey,
        },
        body: method === "GET" ? undefined : JSON.stringify(requestPayload),
        signal: abortController.signal,
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        console.log("[tripjack-hotel-proxy] TripJack request timed out", {
          timeoutMs,
          url: finalUrl,
        });
        return jsonResponse(
          {
            success: false,
            message: `TripJack request timed out after ${timeoutMs} ms.`,
          },
          504,
        );
      }
      throw error;
    } finally {
      clearTimeout(timeoutHandle);
    }

    const rawText = await tripjackResponse.text();
    let data: unknown = rawText;

    try {
      data = rawText ? JSON.parse(rawText) : {};
    } catch {
      // Keep the raw response body if TripJack does not return JSON.
    }

    console.log("[tripjack-hotel-proxy] TripJack response status", {
      status: tripjackResponse.status,
      ok: tripjackResponse.ok,
      url: finalUrl,
    });
    console.log(
      "[tripjack-hotel-proxy] TripJack raw response:",
      rawText || "<empty>",
    );

    return jsonResponse(data, tripjackResponse.status);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown proxy error";

    console.log("[tripjack-hotel-proxy] Proxy error:", message);
    if (error instanceof Error && error.stack) {
      console.log("[tripjack-hotel-proxy] Error stack:", error.stack);
    }

    return jsonResponse(
      {
        status: { success: false, httpStatus: 500 },
        errors: [{ message }],
      },
      500,
    );
  }
});
