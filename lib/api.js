import { ZodError } from "zod";

export class HttpError extends Error {
  constructor(status, message, errors = {}) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.errors = errors;
  }
}

const MAX_JSON_BODY_BYTES = 1024 * 1024;

export function requireSameOrigin(request, message = "This request was rejected.") {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) throw new HttpError(403, message);
}

function fieldErrors(error) {
  if (!(error instanceof ZodError)) return {};
  return error.issues.reduce((errors, issue) => {
    const key = issue.path.join(".") || "_form";
    (errors[key] ??= []).push(issue.message);
    return errors;
  }, {});
}

function safeErrorContext(error) {
  const context = {
    errorType: error instanceof Error && /^[A-Za-z][A-Za-z0-9]{0,63}$/.test(error.name) ? error.name : "UnknownError",
  };
  if (error && typeof error === "object" && "code" in error && typeof error.code === "string" && /^[A-Z][A-Z0-9_]{0,31}$/.test(error.code)) {
    context.code = error.code;
  }
  return context;
}

export function parse(schema, value) {
  const result = schema.safeParse(value);
  if (!result.success) throw new HttpError(422, "Check the submitted information.", fieldErrors(result.error));
  return result.data;
}

export function validation(result) {
  if (result?.success === false) {
    throw new HttpError(422, result.message || "Check the submitted information.", result.errors || {});
  }
  return result?.data ?? result;
}

export async function json(request) {
  const contentLength = request.headers.get("content-length");
  if (/^\d+$/.test(contentLength || "") && BigInt(contentLength) > BigInt(MAX_JSON_BODY_BYTES)) {
    throw new HttpError(413, "The request body is too large.");
  }

  const reader = request.body?.getReader();
  if (!reader) throw new HttpError(400, "The request body must be valid JSON.");
  const chunks = [];
  let length = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > MAX_JSON_BODY_BYTES) {
        await reader.cancel();
        throw new HttpError(413, "The request body is too large.");
      }
      chunks.push(Buffer.from(value));
    }
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    if (length > MAX_JSON_BODY_BYTES) throw new HttpError(413, "The request body is too large.");
    throw new HttpError(400, "The request body must be valid JSON.");
  } finally {
    reader.releaseLock();
  }
}

export function route(handler) {
  return async function apiRoute(request, context) {
    try {
      const result = await handler(request, context);
      return result instanceof Response ? result : Response.json(result);
    } catch (error) {
      if (error instanceof HttpError) {
        return Response.json(
          { message: error.message, errors: error.errors },
          { status: error.status, headers: { "Cache-Control": "private, no-store" } },
        );
      }
      console.error("Unhandled API route error.", safeErrorContext(error));
      return Response.json(
        { message: "The request could not be completed." },
        { status: 500, headers: { "Cache-Control": "private, no-store" } },
      );
    }
  };
}
