import { query } from "@/common/utils/database";

export class LuckRepository {
	async getZodiacSignByUserId(userId: number): Promise<string | null> {
		const result = await query("SELECT zodiac_sign FROM users WHERE id = $1", [userId]);
		return result.rows[0]?.zodiac_sign || null;
	}
}

export const luckRepository = new LuckRepository();
