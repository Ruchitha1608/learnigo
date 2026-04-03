import { z } from "zod";

export const authSchema = z.object({
    address: z.string(),
    signature: z.string(),
    nonce: z.string(),
});

export enum apiStatus {
    SUCCESS = "success",
    REVERTED = "reverted",
    PENDING = "pending",
}