export type Env = {
  Bindings: {
    DB: D1Database
    JWT_SECRET: string
  }
  Variables: {
    user: { id: string; email: string }
  }
}
