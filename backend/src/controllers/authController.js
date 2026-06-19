import { loginSchema, parseBody, registerSchema } from "../validators/authValidators.js";
import * as userService from "../services/userService.js";

export const register = async (req, res, next) => {
  try {
    const input = parseBody(registerSchema, req.body);
    const user = await userService.registerUser(input);
    return res.status(201).json({ user });
  } catch (error) {
    return next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const input = parseBody(loginSchema, req.body);
    const result = await userService.loginUser(input);
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
};
