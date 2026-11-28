import path from "node:path";
import { Sequelize } from "sequelize";

const storage = path.resolve(
  process.env.DATABASE_PATH || "./database.sqlite"
);

export const sequelize = new Sequelize({
  dialect: "sqlite",
  storage,
  logging: false,
});
