import { query } from "../config/database.js";

const publicColumns = "id, username, email, address, created_at AS createdAt, updated_at AS updatedAt";

export const findByEmail = async (email) => {
  const rows = await query(
    `SELECT id, username, email, password_hash AS passwordHash, address, created_at AS createdAt, updated_at AS updatedAt
     FROM users
     WHERE email = :email
     LIMIT 1`,
    { email }
  );
  return rows[0] || null;
};

export const findById = async (id) => {
  const rows = await query(
    `SELECT ${publicColumns}
     FROM users
     WHERE id = :id
     LIMIT 1`,
    { id }
  );
  return rows[0] || null;
};

export const createUser = async ({ username, email, passwordHash, address }) => {
  const result = await query(
    `INSERT INTO users (username, email, password_hash, address)
     VALUES (:username, :email, :passwordHash, :address)`,
    { username, email, passwordHash, address }
  );

  return findById(result.insertId);
};
