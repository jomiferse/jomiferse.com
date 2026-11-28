import { DurableObject } from "cloudflare:workers";
import {
	CONTACT_FAILURE_COOLDOWN_MS,
	CONTACT_RATE_LIMIT_WINDOW_MS,
} from "./contact-handler.ts";

interface Reservation {
	acquiredAt: number;
	expiresAt: number;
}

export class ContactRateLimit extends DurableObject {
	async acquire(now: number): Promise<boolean> {
		return this.ctx.blockConcurrencyWhile(async () => {
			const current = await this.ctx.storage.get<Reservation>("reservation");
			if (current && current.expiresAt > now) return false;

			const expiresAt = now + CONTACT_RATE_LIMIT_WINDOW_MS;
			await this.ctx.storage.setAlarm(expiresAt);
			await this.ctx.storage.put("reservation", { acquiredAt: now, expiresAt });
			return true;
		});
	}

	async recordFailure(now: number, acquiredAt: number): Promise<void> {
		await this.ctx.blockConcurrencyWhile(async () => {
			const current = await this.ctx.storage.get<Reservation>("reservation");
			if (current?.acquiredAt !== acquiredAt) return;

			const expiresAt = Math.min(
				current.expiresAt,
				now + CONTACT_FAILURE_COOLDOWN_MS,
			);
			await this.ctx.storage.setAlarm(expiresAt);
			await this.ctx.storage.put("reservation", { acquiredAt, expiresAt });
		});
	}

	async alarm(): Promise<void> {
		await this.ctx.blockConcurrencyWhile(async () => {
			const reservation =
				await this.ctx.storage.get<Reservation>("reservation");
			if (reservation && reservation.expiresAt <= Date.now()) {
				await this.ctx.storage.delete("reservation");
			}
		});
	}
}
