import { ZodError } from "zod";

export class HttpError extends Error {
  constructor(status, message, errors = {}) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.errors = errors;
  }
}

function fieldErrors(error) {
  if (!(error instanceof ZodError)) return {};
  return error.issues.reduce((errors, issue) => {
    const key = issue.path.join(".") || "_form";
    (errors[key] ??= []).push(issue.message);
    return errors;
  }, {});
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
  try {
    return await request.json();
  } catch {
    throw new HttpError(400, "The request body must be valid JSON.");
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
      console.error("Unhandled API route error:", error);
      return Response.json(
        { message: "The request could not be completed." },
        { status: 500, headers: { "Cache-Control": "private, no-store" } },
      );
    }
  };
}
