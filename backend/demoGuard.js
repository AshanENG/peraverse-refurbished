// Fail closed before either server opens connections.
const env = process.env;
if (
  env.DEMO_MODE !== "true" ||
  env.DB_HOST !== "127.0.0.1" ||
  env.DB_NAME !== "peraverse_demo" ||
  env.DB_USER !== "pv_demo" ||
  !env.DB_PASSWORD ||
  env.DATABASE_URL ||
  env.PGSERVICE
)
  throw Error("Expected isolated PeraVerse demo database settings");
