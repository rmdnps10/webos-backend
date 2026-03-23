import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { authenticate } from "@/common/middleware/auth";
import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import express, { type Router } from "express";
import { z } from "zod";
import { luckController } from "./luckController";

export const luckRegistry = new OpenAPIRegistry();

const GetLuckResponseSchema = z.object({
	luck: z.string(),
});

luckRegistry.registerPath({
	method: "get",
	path: "/luck",
	tags: ["Luck"],
	summary: "Get luck",
	security: [{ bearerAuth: [] }],
	responses: createApiResponse(GetLuckResponseSchema, "Get Luck Success"),
});

export const luckRouter: Router = (() => {
	const router = express.Router();
	router.use(authenticate);
	router.get("/", luckController.getLuck);
	return router;
})();
