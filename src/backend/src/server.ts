import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import pino from "pino";

import { openAPIRouter } from "@/api-docs/openAPIRouter";
import { appsRouter } from "@/api/apps/appsRouter";
import { authRouter } from "@/api/auth/authRouter";
import { luckRouter } from "@/api/luck/luckRouter";
import { memoRouter } from "@/api/memo/memoRouter";
import errorHandler from "@/common/middleware/errorHandler";
import rateLimiter from "@/common/middleware/rateLimiter";
import requestLogger from "@/common/middleware/requestLogger";
import { env } from "@/common/utils/envConfig";

export const logger = pino({
	name: "server",
	level: env.isProduction ? "info" : "debug",
	transport:
		env.LOG_FORMAT === "pretty"
			? {
					target: "pino-pretty",
					options: {
						colorize: true,
						translateTime: "HH:MM:ss Z",
						ignore: "pid,hostname",
					},
				}
			: undefined,
});

const app: Express = express();

app.set("trust proxy", 1);

app.use(
	helmet({
		contentSecurityPolicy: false, // Swagger 정적 리소스 로딩 허용
		crossOriginEmbedderPolicy: false, // Swagger 내부 embed 허용
		crossOriginOpenerPolicy: false, // COOP 헤더 제거 → "HTTPS required" 경고 해결
		crossOriginResourcePolicy: false, // 외부 리소스 접근 허용
		hsts: false, // ⭐ HTTPS 강제끄기 → HTTP에서도 Swagger 동작
	}),
);

app.use(cors({ origin: true, credentials: true }));
app.use(rateLimiter);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(requestLogger);

app.use("/swagger", openAPIRouter);
app.use("/auth", authRouter);
app.use("/apps", appsRouter);
app.use("/luck", luckRouter);
app.use("/memos", memoRouter);

app.use((req, res) => {
	res.status(404).json({
		success: false,
		message: "Route not found",
		path: req.path,
		statusCode: 404,
	});
});

app.use(errorHandler());

export { app };
