import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import * as userRepository from "../repositories/userRepository.js";
import { ApiError } from "../utils/errors.js";

const BCRYPT_ROUNDS = 12;

const signToken = (user) =>
  jwt.sign(
    {
      sub: String(user.id),
      email: user.email
    },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn }
  );

export const registerUser = async (input) => {
  const existing = await userRepository.findByEmail(input.email);
  if (existing) {
    throw new ApiError(409, "EMAIL_IN_USE", "Email already in use");
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

  try {
    return await userRepository.createUser({
      username: input.username,
      email: input.email,
      passwordHash,
      address: input.address
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      throw new ApiError(409, "EMAIL_IN_USE", "Email already in use");
    }
    throw error;
  }
};

export const loginUser = async ({ email, password }) => {
  const user = await userRepository.findByEmail(email);
  if (!user) {
    throw new ApiError(401, "INVALID_CREDENTIALS", "Invalid credentials");
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    throw new ApiError(401, "INVALID_CREDENTIALS", "Invalid credentials");
  }

  const publicUser = await userRepository.findById(user.id);

  return {
    token: signToken(publicUser),
    user: publicUser
  };
};

export const getUserForRequester = async (requestedId, requesterId) => {
  if (String(requestedId) !== String(requesterId)) {
    throw new ApiError(403, "FORBIDDEN", "You can only access your own user record");
  }

  const user = await userRepository.findById(requestedId);
  if (!user) {
    throw new ApiError(404, "USER_NOT_FOUND", "User not found");
  }

  return user;
};
