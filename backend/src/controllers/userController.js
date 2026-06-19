import { ApiError } from "../utils/errors.js";
import * as userService from "../services/userService.js";

export const getUser = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new ApiError(400, "INVALID_USER_ID", "User id must be a positive integer");
    }

    const user = await userService.getUserForRequester(id, req.auth.sub);
    return res.status(200).json({ user });
  } catch (error) {
    return next(error);
  }
};
