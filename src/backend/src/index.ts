import { initializeDatabase, pool } from "@/common/utils/database";
import { env } from "@/common/utils/envConfig";
import { app, logger } from "@/server";

// 데이터베이스 연결 확인 및 초기화
// 프로덕션 환경에서는 기존 테이블이 있으면 스킵, 없으면 생성
// 개발 환경 또는 INIT_DB=true일 때만 초기화 실행
const initDatabase = async () => {
	try {
		// 데이터베이스 연결 확인
		await pool.query("SELECT 1");
		logger.info("Database connection verified");

		// INIT_DB 환경 변수가 설정되어 있거나 개발 환경일 때만 초기화
		if (process.env.INIT_DB === "true") {
			await initializeDatabase();
		} else {
			logger.info("Skipping database initialization (set INIT_DB=true to initialize)");
		}
	} catch (error) {
		const errorMessage = error instanceof Error ? error.message : "Unknown error";
		logger.error(`Database connection failed: ${errorMessage}`);
		process.exit(1);
	}
};

initDatabase();

// 서버 시작
const server = app.listen(env.PORT, () => {
	const { NODE_ENV, HOST, PORT } = env;
	logger.info(`Server (${NODE_ENV}) running on http://${HOST}:${PORT}`);
});

// Graceful Shutdown
const onCloseSignal = async () => {
	logger.info("SIGINT/SIGTERM received, shutting down gracefully");

	server.close(async () => {
		logger.info("HTTP server closed");

		try {
			await pool.end();
			logger.info("Database connection pool closed");
		} catch (error) {
			const errorMessage = error instanceof Error ? error.message : "Unknown error";
			logger.error(`Failed to close database pool: ${errorMessage}`);
		}

		logger.info("Process exiting gracefully");
		process.exit(0);
	});

	setTimeout(() => {
		logger.error("Forced shutdown after 10 seconds timeout");
		process.exit(1);
	}, 10000).unref();
};

process.on("SIGINT", onCloseSignal);
process.on("SIGTERM", onCloseSignal);

process.on("unhandledRejection", (reason) => {
	logger.error(`Unhandled Rejection: ${reason}`);
	process.exit(1);
});

process.on("uncaughtException", (error) => {
	logger.error(`Uncaught Exception: ${error.message}`);
	process.exit(1);
});
