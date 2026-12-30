import { errorResponse } from "./apiResponse";

type AsyncRouteHandler<TArgs extends unknown[]> = (
  ...args: TArgs
) => Promise<Response>;

export function asyncHandler<TArgs extends unknown[]>(
  handler: AsyncRouteHandler<TArgs>,
  errorMessage = "Something went wrong"
): AsyncRouteHandler<TArgs> {
  return async (...args: TArgs) => {
    try {
      return await handler(...args);
    } catch (error) {
      console.error(error);
      return errorResponse(errorMessage);
    }
  };
}