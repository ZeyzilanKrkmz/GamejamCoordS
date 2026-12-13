import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import express from "express";
import { toNodeHandler } from "better-auth/node";
import { AppModule } from "./app.module";
import { AUTH } from "./common/auth.module";

export async function createApp() {
  const app = await NestFactory.create(AppModule, { bodyParser: false, logger: process.env.NODE_ENV === "test" ? false : undefined });
  // Better Auth gövdeyi kendisi okur: JSON ayrıştırıcıdan ÖNCE bağlanmalı.
  app.use("/api/v1/auth", toNodeHandler(app.get(AUTH)));
  app.use(express.json({ limit: "1mb" }));
  // Traefik arkasında gerçek istemci IP'si için güvenilen vekil sayısı (varsayılan 0: X-Forwarded-For yok sayılır).
  const hops = Number(process.env.TRUST_PROXY ?? 0);
  if (hops > 0) (app.getHttpAdapter().getInstance() as express.Express).set("trust proxy", hops);
  app.setGlobalPrefix("api/v1");
  app.enableShutdownHooks();
  (app.getHttpAdapter().getInstance() as express.Express).disable("x-powered-by");
  return app;
}
