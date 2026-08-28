import { Container, getContainer } from "@cloudflare/containers";
import { env } from "cloudflare:workers";

export class Backend extends Container {
  defaultPort = 8000;
  sleepAfter = "10m";
  envVars = {
    PROJECT_NAME: env.PROJECT_NAME,
    POSTGRES_SERVER: env.POSTGRES_SERVER,
    POSTGRES_DB: env.POSTGRES_DB,
    POSTGRES_USER: env.POSTGRES_USER,
    POSTGRES_PASSWORD: env.POSTGRES_PASSWORD,
    FIRST_SUPERUSER: env.FIRST_SUPERUSER,
    FIRST_SUPERUSER_PASSWORD: env.FIRST_SUPERUSER_PASSWORD,
    SECRET_KEY: env.SECRET_KEY,
    BACKEND_CORS_ORIGINS: env.BACKEND_CORS_ORIGINS,
    GLM_OCR_SERVICE_URL: env.GLM_OCR_SERVICE_URL,
  };
}

export default {
  async fetch(request, envParam) {
    const container = getContainer(envParam.BACKEND);
    return container.fetch(request);
  },
};
