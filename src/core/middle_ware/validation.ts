import { ZodObject, ZodError } from "zod";
import type { Request, Response, NextFunction } from "express";

export const validate =
  (schema: ZodObject) =>
  (request: Request, resesponse: Response, next: NextFunction) => {
    try {
       schema.parse({
        body: request.body,
        query: request.query,
        params: request.params,
        
      });
  
      next();
    } catch (error) {
if (error instanceof ZodError) {
  return resesponse.status(400).json({
    message: "Validation failed",
    errors: error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
      code: issue.code,
    })),
  });
}


      next(error);
    }
  };
