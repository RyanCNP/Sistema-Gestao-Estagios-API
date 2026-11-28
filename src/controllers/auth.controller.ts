import type { Request, Response } from "express";
import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import { authenticateUser } from "../services/auth.service";
import { readBody, requiredString } from "./controller.utils";

export const login = async (req: Request, res: Response) => {
  const body = readBody(req.body);
  const email = requiredString(body, "email", 254).toLowerCase();
  const password = body.password;
  if (typeof password !== "string" || password.length === 0 || password.length > 1024) {
    throw new ApiError("Senha inválida", HttpCode.BadRequest);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError("E-mail inválido", HttpCode.BadRequest);
  }

  const result = await authenticateUser(email, password);
  res.status(200).json(result);
};
