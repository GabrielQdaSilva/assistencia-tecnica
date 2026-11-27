require("dotenv").config();
const { defineConfig } = require("prisma/config");

module.exports = defineConfig({
  schema: "./prisma/schema.prisma",
  datasource: {
    // Migrate (migrate dev/deploy) usa a conexao direta / session pooler (porta 5432),
    // que suporta migrations e prepared statements. O runtime da aplicacao continua
    // usando o pooler de transacoes (porta 6543) via @prisma/adapter-pg.
    url: process.env.DIRECT_URL || process.env.DATABASE_URL,
  },
});