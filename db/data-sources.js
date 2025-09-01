import { DataSource } from "typeorm";
require("dotenv").config();

const AppDataSource = new DataSource({
  type: "sqlite",
  database: process.env.DB_PATH,
  synchronize: true,
  entities: [__dirname + "/../entities/*.js"],
  logging: false,
});

export default { AppDataSource };
