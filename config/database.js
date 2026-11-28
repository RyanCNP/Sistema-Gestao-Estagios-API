"use strict";

require("dotenv").config();

const path = require("node:path");
const storage = path.resolve(
  process.env.DATABASE_PATH || "./database.sqlite"
);

module.exports = {
  development: {
    dialect: "sqlite",
    storage,
  },
  test: {
    dialect: "sqlite",
    storage,
  },
  production: {
    dialect: "sqlite",
    storage,
  },
};
