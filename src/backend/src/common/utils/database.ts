import dns from "node:dns";
import { Pool } from "pg";
import pino from "pino";
import { env } from "./envConfig";

const logger = pino({
	name: "database",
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

// DATABASE_URL 사용 (Supabase)
if (!env.DATABASE_URL || env.DATABASE_URL.trim() === "") {
	throw new Error("DATABASE_URL is required. Please set it in your .env file.");
}

const poolConfig = {
	connectionString: env.DATABASE_URL,
	max: 20,
	idleTimeoutMillis: 30000,
	connectionTimeoutMillis: 2000,
};

export const pool = new Pool(poolConfig);

pool.on("error", (err: Error) => {
	logger.error(`Unexpected database error: ${err.message}`);
	// 테스트 환경에서는 process.exit를 호출하지 않음
	if (env.NODE_ENV !== "test") {
		process.exit(-1);
	}
});

pool.on("connect", () => {
	logger.info("New database connection established");
});

// Query helper function (Repository에서 사용)
export const query = async (text: string, params?: unknown[]) => {
	const client = await pool.connect();
	try {
		const result = await client.query(text, params);
		return result;
	} finally {
		client.release();
	}
};

export async function initializeDatabase() {
	const client = await pool.connect();
	try {
		// 기존 테이블이 있는지 확인
		const tableCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'users'
      );
    `);

		if (tableCheck.rows[0].exists) {
			logger.info("Database tables already exist, skipping initialization");
			return;
		}

		logger.info("Initializing database tables...");

		// User 테이블
		await client.query(`
      CREATE TABLE users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(50) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        is_child BOOLEAN DEFAULT FALSE,
        zodiac_sign VARCHAR(20) NOT NULL DEFAULT 'None',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

		// App 테이블
		await client.query(`
      CREATE TABLE apps (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        img_path TEXT NOT NULL,
        run_path TEXT NOT NULL
      )
    `);

		// UserApp 테이블 (사용자별 앱 순서)
		await client.query(`
      CREATE TABLE user_apps (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        app_id INTEGER REFERENCES apps(id) ON DELETE CASCADE,
        sort_order INTEGER NOT NULL,
        UNIQUE(user_id, app_id)
      )
    `);

		// Memo 테이블
		await client.query(`
      CREATE TABLE memos (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        memo_type INTEGER NOT NULL CHECK (memo_type IN (1, 2, 3, 4)),
        title VARCHAR(255) NOT NULL,
        subtitle VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

		// 성능을 위한 인덱스
		await client.query("CREATE INDEX idx_memos_user_id ON memos(user_id)");
		await client.query("CREATE INDEX idx_memos_memo_type ON memos(memo_type)");
		await client.query("CREATE INDEX idx_user_apps_user_id ON user_apps(user_id)");
		await client.query("CREATE INDEX idx_user_apps_app_id ON user_apps(app_id)");

		logger.info("Database initialized successfully");
	} catch (error) {
		const errorMessage = error instanceof Error ? error.message : "Unknown error";
		logger.error(`Failed to initialize database: ${errorMessage}`);
		throw error;
	} finally {
		client.release();
	}
}
