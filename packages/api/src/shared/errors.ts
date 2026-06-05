export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const invalidPayloadMessage = "Dados inválidos. Revise os campos e tente novamente.";
export const unexpectedErrorMessage = "Não foi possível concluir a operação agora.";

export const badRequest = (message: string) => new ApiError(400, message);
export const unauthorized = () => new ApiError(401, "authentication required");
export const notFound = (message = "resource not found") => new ApiError(404, message);
export const externalService = (message: string) => new ApiError(502, message);

type ErrorCode = string | number | undefined;

export function errorResponse(error: unknown, code?: ErrorCode) {
  if (error instanceof ApiError) {
    return {
      status: error.status,
      body: { error: error.message },
    };
  }

  if (code === "VALIDATION") {
    return {
      status: 400,
      body: { error: invalidPayloadMessage },
    };
  }

  return {
    status: 500,
    body: { error: unexpectedErrorMessage },
  };
}

export function shouldReportError(error: unknown, code?: ErrorCode) {
  return !(error instanceof ApiError) && code !== "VALIDATION";
}
