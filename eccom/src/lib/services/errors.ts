export class ServiceError extends Error {
  readonly statusCode: number;
  readonly fieldErrors?: Record<string, string[] | undefined>;

  constructor(
    statusCode: number,
    message: string,
    fieldErrors?: Record<string, string[] | undefined>,
  ) {
    super(message);
    this.name = "ServiceError";
    this.statusCode = statusCode;
    this.fieldErrors = fieldErrors;
  }
}
