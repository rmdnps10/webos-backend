// src/backend/src/tests/api.test.ts

import { app } from "@/server";
import { pool, initializeDatabase } from "@/common/utils/database";
import request from "supertest";
import {
  describe,
  expect,
  it,
  beforeAll,
  afterAll,
  beforeEach,
  afterEach,
} from "vitest";
import bcrypt from "bcryptjs";

/**
 * 테스트 계획 문서 기반 API 테스트
 * @see document/test-plan-case-docs.md
 *
 * ⚠️ 주의: 이 테스트는 테스트 데이터만 정리합니다.
 * - 테스트 사용자: 'testuser', 'testuser2', 'test_%' 패턴
 * - 테스트 앱: 'Test App', 'App 1', 'App 2', 'New App' 이름의 앱만 삭제
 *
 * 프로덕션 데이터베이스에서 실행하지 마세요!
 * 테스트 전용 데이터베이스를 사용하거나 .env.test 파일을 설정하세요.
 */

describe("API Tests - Test Plan Based", () => {
  let authToken: string;
  let testUserId: number;
  let testAppId: number;
  const testUserNames = ["testuser", "testuser2"];

  // 테스트 전 데이터베이스 초기화 및 테스트 데이터 정리
  beforeAll(async () => {
    try {
      // 데이터베이스 테이블 초기화 (없으면 생성)
      await initializeDatabase();
    } catch (error) {
      console.warn("⚠️  데이터베이스 초기화 실패:", error);
      throw error;
    }

    try {
      // 테스트용 사용자 및 관련 데이터만 정리
      for (const userName of testUserNames) {
        const userResult = await pool.query(
          "SELECT id FROM users WHERE name = $1",
          [userName]
        );
        if (userResult.rows.length > 0) {
          const userId = userResult.rows[0].id;
          // 해당 사용자의 user_apps만 삭제
          await pool.query("DELETE FROM user_apps WHERE user_id = $1", [
            userId,
          ]);
        }
      }
      // 테스트 사용자 삭제
      await pool.query("DELETE FROM users WHERE name = ANY($1)", [
        testUserNames,
      ]);
      // 테스트 앱만 삭제 (테스트에서 생성한 앱 이름)
      await pool.query(
        "DELETE FROM apps WHERE name IN ('Test App', 'App 1', 'App 2', 'New App')"
      );
    } catch (error) {
      console.warn("⚠️  테스트 데이터 정리 중 오류 (무시됨):", error);
    }
  });

  afterAll(async () => {
    try {
      // 테스트 후 테스트 데이터만 정리
      for (const userName of testUserNames) {
        const userResult = await pool.query(
          "SELECT id FROM users WHERE name = $1",
          [userName]
        );
        if (userResult.rows.length > 0) {
          const userId = userResult.rows[0].id;
          await pool.query("DELETE FROM user_apps WHERE user_id = $1", [
            userId,
          ]);
        }
      }
      await pool.query("DELETE FROM users WHERE name = ANY($1)", [
        testUserNames,
      ]);
      await pool.query(
        "DELETE FROM apps WHERE name IN ('Test App', 'App 1', 'App 2', 'New App')"
      );
    } catch (error) {
      console.warn("⚠️  테스트 데이터 정리 중 오류 (무시됨):", error);
    }
  });

  beforeEach(async () => {
    try {
      // 각 테스트 전에 테스트 사용자만 정리 (중복 방지)
      await pool.query("DELETE FROM users WHERE name = ANY($1)", [
        testUserNames,
      ]);
    } catch (error) {
      // 연결 실패 시 무시
    }
  });

  // ========== TC-AUTH-001: 회원가입 - 성공 ==========
  describe("TC-AUTH-001: 회원가입 - 성공", () => {
    it("should register a new user successfully", async () => {
      const response = await request(app).post("/auth/signup").send({
        name: "testuser",
        password: "password123",
        zodiacSign: "Aries",
        isChild: false,
      });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.responseObject).toHaveProperty("id");
      expect(response.body.responseObject).toHaveProperty("name", "testuser");
      expect(response.body.responseObject).toHaveProperty(
        "zodiacSign",
        "Aries"
      );
      expect(response.body.responseObject).toHaveProperty("isChild", false);
      expect(response.body.responseObject).toHaveProperty("createdAt");
      expect(response.body.statusCode).toBe(201);

      testUserId = response.body.responseObject.id;
    });
  });

  // ========== TC-AUTH-002: 회원가입 - 중복 이름 ==========
  describe("TC-AUTH-002: 회원가입 - 중복 이름", () => {
    it("should fail when registering with duplicate name", async () => {
      // 먼저 사용자 생성
      await request(app).post("/auth/signup").send({
        name: "testuser",
        password: "password123",
        zodiacSign: "Aries",
        isChild: false,
      });

      // 동일한 이름으로 다시 회원가입 시도
      const response = await request(app).post("/auth/signup").send({
        name: "testuser",
        password: "password123",
        zodiacSign: "Aries",
        isChild: false,
      });

      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain("already exists");
      expect(response.body.statusCode).toBe(409);
    });
  });

  // ========== TC-AUTH-003: 로그인 - 성공 ==========
  describe("TC-AUTH-003: 로그인 - 성공", () => {
    it("should login successfully and return JWT token", async () => {
      // 먼저 사용자 생성
      await request(app).post("/auth/signup").send({
        name: "testuser",
        password: "password123",
        zodiacSign: "Aries",
        isChild: false,
      });

      // 로그인 요청
      const response = await request(app).post("/auth/login").send({
        name: "testuser",
        password: "password123",
      });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.responseObject).toHaveProperty("token");
      expect(response.body.responseObject).toHaveProperty("user");
      expect(response.body.responseObject.user).toHaveProperty("id");
      expect(response.body.responseObject.user).toHaveProperty(
        "name",
        "testuser"
      );
      expect(response.body.responseObject.user).toHaveProperty(
        "isChild",
        false
      );
      expect(response.body.statusCode).toBe(200);

      authToken = response.body.responseObject.token;
      testUserId = response.body.responseObject.user.id;
    });
  });

  // ========== TC-AUTH-004: 로그인 - 잘못된 비밀번호 ==========
  describe("TC-AUTH-004: 로그인 - 잘못된 비밀번호", () => {
    it("should fail with wrong password", async () => {
      // 먼저 사용자 생성
      await request(app).post("/auth/signup").send({
        name: "testuser",
        password: "password123",
        zodiacSign: "Aries",
        isChild: false,
      });

      // 잘못된 비밀번호로 로그인 시도
      const response = await request(app).post("/auth/login").send({
        name: "testuser",
        password: "wrongpassword",
      });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain("Invalid name or password");
      expect(response.body.statusCode).toBe(401);
    });
  });

  // ========== TC-AUTH-005: JWT 토큰 검증 ==========
  describe("TC-AUTH-005: JWT 토큰 검증", () => {
    it("should successfully call authenticated API with valid JWT token", async () => {
      // 먼저 사용자 생성 및 로그인
      await request(app).post("/auth/signup").send({
        name: "testuser",
        password: "password123",
        zodiacSign: "Aries",
        isChild: false,
      });

      const loginResponse = await request(app).post("/auth/login").send({
        name: "testuser",
        password: "password123",
      });

      const token = loginResponse.body.responseObject.token;

      // 인증이 필요한 API 호출
      const response = await request(app)
        .get("/apps")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.responseObject)).toBe(true);
    });

    it("should fail without token", async () => {
      const response = await request(app).get("/apps");

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it("should fail with invalid token", async () => {
      const response = await request(app)
        .get("/apps")
        .set("Authorization", "Bearer invalid_token");

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  // ========== TC-APP-001: 앱 목록 조회 ==========
  describe("TC-APP-001: 앱 목록 조회", () => {
    beforeEach(async () => {
      // 테스트용 사용자 생성 및 로그인
      await request(app).post("/auth/signup").send({
        name: "testuser",
        password: "password123",
        zodiacSign: "Aries",
        isChild: false,
      });

      const loginResponse = await request(app).post("/auth/login").send({
        name: "testuser",
        password: "password123",
      });

      authToken = loginResponse.body.responseObject.token;
      testUserId = loginResponse.body.responseObject.user.id;

      // 기존 테스트 앱 정리
      try {
        await pool.query("DELETE FROM user_apps WHERE user_id = $1", [
          testUserId,
        ]);
        await pool.query("DELETE FROM apps WHERE name = 'Test App'");
      } catch (error) {
        // 무시
      }

      // 테스트용 앱 생성
      const appResult = await pool.query(
        "INSERT INTO apps (name, img_path, run_path) VALUES ($1, $2, $3) RETURNING id",
        ["Test App", "/images/test.png", "app://test"]
      );
      testAppId = appResult.rows[0].id;

      // 사용자에게 앱 할당
      await pool.query(
        "INSERT INTO user_apps (user_id, app_id, sort_order) VALUES ($1, $2, $3)",
        [testUserId, testAppId, 1]
      );
    });

    afterEach(async () => {
      // 각 테스트 후 테스트 데이터만 정리
      try {
        if (testUserId) {
          await pool.query("DELETE FROM user_apps WHERE user_id = $1", [
            testUserId,
          ]);
        }
        await pool.query("DELETE FROM apps WHERE name = 'Test App'");
      } catch (error) {
        // 무시
      }
    });

    it("should get user's app list with order", async () => {
      const response = await request(app)
        .get("/apps")
        .set("Authorization", `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.responseObject)).toBe(true);

      if (response.body.responseObject.length > 0) {
        const app = response.body.responseObject[0];
        expect(app).toHaveProperty("appId");
        expect(app).toHaveProperty("name");
        expect(app).toHaveProperty("imgPath");
        expect(app).toHaveProperty("runPath");
        expect(app).toHaveProperty("order");
      }
    });

    it("should return empty array when user has no apps", async () => {
      // 새 사용자 생성
      await request(app).post("/auth/signup").send({
        name: "testuser2",
        password: "password123",
        zodiacSign: "Leo",
        isChild: false,
      });

      const loginResponse = await request(app).post("/auth/login").send({
        name: "testuser2",
        password: "password123",
      });

      const token = loginResponse.body.responseObject.token;

      const response = await request(app)
        .get("/apps")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.responseObject)).toBe(true);
      expect(response.body.responseObject.length).toBe(0);
    });
  });

  // ========== TC-APP-002: 앱 순서 변경 ==========
  describe("TC-APP-002: 앱 순서 변경", () => {
    beforeEach(async () => {
      // 테스트용 사용자 생성 및 로그인
      await request(app).post("/auth/signup").send({
        name: "testuser",
        password: "password123",
        zodiacSign: "Aries",
        isChild: false,
      });

      const loginResponse = await request(app).post("/auth/login").send({
        name: "testuser",
        password: "password123",
      });

      authToken = loginResponse.body.responseObject.token;
      testUserId = loginResponse.body.responseObject.user.id;

      // 기존 테스트 앱 데이터만 정리
      try {
        await pool.query("DELETE FROM user_apps WHERE user_id = $1", [
          testUserId,
        ]);
        await pool.query(
          "DELETE FROM apps WHERE name IN ('App 1', 'App 2', 'New App')"
        );
      } catch (error) {
        // 무시
      }

      // 테스트용 앱 2개 생성
      const app1Result = await pool.query(
        "INSERT INTO apps (name, img_path, run_path) VALUES ($1, $2, $3) RETURNING id",
        ["App 1", "/images/app1.png", "app://1"]
      );
      const app2Result = await pool.query(
        "INSERT INTO apps (name, img_path, run_path) VALUES ($1, $2, $3) RETURNING id",
        ["App 2", "/images/app2.png", "app://2"]
      );

      const app1Id = app1Result.rows[0].id;
      const app2Id = app2Result.rows[0].id;

      // 초기 순서 설정 (App 1이 먼저)
      await pool.query(
        "INSERT INTO user_apps (user_id, app_id, sort_order) VALUES ($1, $2, $3), ($4, $5, $6)",
        [testUserId, app1Id, 1, testUserId, app2Id, 2]
      );
    });

    it("should update app order successfully", async () => {
      // 현재 앱 목록 조회
      const beforeResponse = await request(app)
        .get("/apps")
        .set("Authorization", `Bearer ${authToken}`);

      const apps = beforeResponse.body.responseObject;
      expect(apps.length).toBeGreaterThan(0);

      // 순서 변경 (App 2를 첫 번째로)
      const updateResponse = await request(app)
        .put("/apps/order")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          apps: [
            {
              id: apps[1].appId,
              name: apps[1].name,
              imgPath: apps[1].imgPath,
              runPath: apps[1].runPath,
            },
            {
              id: apps[0].appId,
              name: apps[0].name,
              imgPath: apps[0].imgPath,
              runPath: apps[0].runPath,
            },
          ],
        });

      expect(updateResponse.status).toBe(200);
      expect(updateResponse.body.success).toBe(true);
      expect(updateResponse.body.responseObject.success).toBe(true);

      // 변경된 순서 확인
      const afterResponse = await request(app)
        .get("/apps")
        .set("Authorization", `Bearer ${authToken}`);

      expect(afterResponse.body.responseObject[0].appId).toBe(apps[1].appId);
      expect(afterResponse.body.responseObject[0].order).toBe(1);
      expect(afterResponse.body.responseObject[1].appId).toBe(apps[0].appId);
      expect(afterResponse.body.responseObject[1].order).toBe(2);
    });

    it("should create new app when id is not provided", async () => {
      const response = await request(app)
        .put("/apps/order")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          apps: [
            {
              name: "New App",
              imgPath: "/images/newapp.png",
              runPath: "app://newapp",
            },
          ],
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      // 새로 생성된 앱이 목록에 있는지 확인
      const listResponse = await request(app)
        .get("/apps")
        .set("Authorization", `Bearer ${authToken}`);

      const newApp = listResponse.body.responseObject.find(
        (app: { name: string }) => app.name === "New App"
      );
      expect(newApp).toBeDefined();
    });

    afterEach(async () => {
      // 각 테스트 후 테스트 데이터만 정리
      try {
        if (testUserId) {
          await pool.query("DELETE FROM user_apps WHERE user_id = $1", [
            testUserId,
          ]);
        }
        await pool.query(
          "DELETE FROM apps WHERE name IN ('App 1', 'App 2', 'New App')"
        );
      } catch (error) {
        // 무시
      }
    });
  });

  // ========== TC-LUCK-001: 운세 조회 ==========
  describe("TC-LUCK-001: 운세 조회", () => {
    beforeEach(async () => {
      // 테스트용 사용자 생성 및 로그인
      await request(app).post("/auth/signup").send({
        name: "testuser",
        password: "password123",
        zodiacSign: "양자리",
        isChild: false,
      });

      const loginResponse = await request(app).post("/auth/login").send({
        name: "testuser",
        password: "password123",
      });

      authToken = loginResponse.body.responseObject.token;
    });

    it("should get luck based on user's zodiac sign", async () => {
      const response = await request(app)
        .get("/luck")
        .set("Authorization", `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.responseObject).toHaveProperty("luck");
      expect(typeof response.body.responseObject.luck).toBe("string");
      expect(response.body.responseObject.luck.length).toBeGreaterThan(0);
    });

    it("should fail without authentication", async () => {
      const response = await request(app).get("/luck");

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  // ========== TC-SEC-001: 비밀번호 해싱 ==========
  describe("TC-SEC-001: 비밀번호 해싱", () => {
    it("should hash password with bcrypt before storing", async () => {
      const plainPassword = "password123";

      // 회원가입
      const signupResponse = await request(app).post("/auth/signup").send({
        name: "testuser",
        password: plainPassword,
        zodiacSign: "Aries",
        isChild: false,
      });

      expect(signupResponse.status).toBe(201);
      testUserId = signupResponse.body.responseObject.id;

      // 데이터베이스에서 비밀번호 해시 확인
      const result = await pool.query(
        "SELECT password_hash FROM users WHERE id = $1",
        [testUserId]
      );

      const storedHash = result.rows[0].password_hash;

      // 평문 비밀번호가 저장되지 않았는지 확인
      expect(storedHash).not.toBe(plainPassword);
      expect(storedHash.length).toBeGreaterThan(20); // bcrypt 해시는 길다

      // bcrypt 해시 형식 확인 (bcrypt 해시는 $2a$, $2b$, $2y$로 시작)
      expect(storedHash).toMatch(/^\$2[aby]\$/);

      // 해시된 비밀번호로 검증 가능한지 확인
      const isValid = await bcrypt.compare(plainPassword, storedHash);
      expect(isValid).toBe(true);

      // 잘못된 비밀번호로는 검증 실패하는지 확인
      const isInvalid = await bcrypt.compare("wrongpassword", storedHash);
      expect(isInvalid).toBe(false);
    });
  });
});
