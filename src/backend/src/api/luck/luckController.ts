import type { AuthRequest } from "@/common/middleware/auth";
import { ServiceResponse } from "@/common/models/serviceResponse";
import { handleServiceResponse } from "@/common/utils/httpHandlers";
import type { Response } from "express";
import { StatusCodes } from "http-status-codes";
import { luckService } from "./luckService";

class LuckController {
	public async getLuck(req: AuthRequest, res: Response) {
		const userId = req.userId;
		if (!userId) {
			return handleServiceResponse(ServiceResponse.failure("Unauthorized", null, StatusCodes.UNAUTHORIZED), res);
		}

		const serviceResponse = await luckService.getLuck(userId);
		return handleServiceResponse(serviceResponse, res);
	}
}

export const luckController = new LuckController();
