import { ServiceResponse } from "@/common/models/serviceResponse";
import { env } from "@/common/utils/envConfig";
import { logger } from "@/server";
import { StatusCodes } from "http-status-codes";
import OpenAI from "openai";
import { luckRepository } from "./luckRepository";

class LuckService {
	private openai: OpenAI;

	constructor() {
		this.openai = new OpenAI({
			apiKey: env.OPENAI_API_KEY,
		});
	}

	async getLuck(userId: number): Promise<ServiceResponse<{ luck: string } | null>> {
		try {
			// 1. userId로 zodiac_sign 조회
			const zodiacSign = await luckRepository.getZodiacSignByUserId(userId);

			if (!zodiacSign || zodiacSign === "None") {
				return ServiceResponse.failure("Zodiac sign not found for user", null, StatusCodes.NOT_FOUND);
			}

			// 2. OpenAI API 호출하여 오늘의 운세 조회
			const prompt = `${zodiacSign} 띠인 사람의 오늘의 운세를 알려주고 짧게 2-3문장으로 작성해줘. 마냥 긍정적인 답변만을 제공하지 말고, 별자리에 따른 운세에 부정적인 내용도 있다면 함께 제공해줘.`;

			const completion = await this.openai.chat.completions.create({
				model: "gpt-4o-mini",
				messages: [
					{
						role: "system",
						content: "당신은 운세 전문가입니다. ",
					},
					{
						role: "user",
						content: prompt,
					},
				],
				max_tokens: 150,
				temperature: 0.7,
			});

			const luck = completion.choices[0]?.message?.content || "운세를 불러올 수 없습니다.";

			return ServiceResponse.success("Luck retrieved successfully", { luck });
		} catch (error) {
			const errorMessage = error instanceof Error ? error.message : "Unknown error";
			logger.error(`Get luck error: ${errorMessage}`);
			return ServiceResponse.failure("Failed to retrieve luck", null, StatusCodes.INTERNAL_SERVER_ERROR);
		}
	}
}

export const luckService = new LuckService();
