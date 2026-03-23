import { config } from "dotenv";
import { cleanEnv, host, num, port, str, testOnly } from "envalid";

config();

export const env = cleanEnv(process.env, {
	NODE_ENV: str({
		devDefault: testOnly("test"),
		choices: ["development", "production", "test"],
	}),
	HOST: host({ devDefault: testOnly("localhost") }),
	PORT: port({ devDefault: testOnly(8080) }),
	CORS_ORIGIN: str({ devDefault: testOnly("http://localhost:3000") }),
	COMMON_RATE_LIMIT_MAX_REQUESTS: num({ devDefault: testOnly(1000) }),
	COMMON_RATE_LIMIT_WINDOW_MS: num({ devDefault: testOnly(1000) }),
	// Supabase 연결 (필수)
	DATABASE_URL: str({
		desc: "PostgreSQL connection string (Supabase)",
		devDefault: testOnly("postgres://postgres:postgres@localhost:5432/test"),
	}),
	JWT_SECRET: str({
		devDefault: testOnly("your-secret-key-change-in-production"),
	}),
	JWT_EXPIRES_IN: str({ devDefault: testOnly("24h") }),
	LOG_FORMAT: str({
		devDefault: testOnly("pretty"),
		choices: ["pretty", "json"],
	}),
	OPENAI_API_KEY: str({
		desc: "OpenAI API key for fortune telling",
		devDefault: testOnly(""),
	}),
});
