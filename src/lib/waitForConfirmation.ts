import type { Hash, PublicClient, TransactionReceipt } from "viem";

export async function waitForConfirmation(
  publicClient: PublicClient,
  hash: Hash,
  retries = 360,
  interval = 5000,
): Promise<TransactionReceipt> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      // Check transaction receipt to see if it's mined
      const receipt: TransactionReceipt =
        await publicClient.getTransactionReceipt({
          hash: hash,
        });
      if (receipt && receipt.status === "success") {
        return receipt; // Transaction is confirmed
      }
    } catch {
      // Error fetching transaction receipt
    }

    await new Promise((resolve) => setTimeout(resolve, interval));
  }

  throw new Error(
    `Transaction ${hash} was not confirmed after ${retries} retries.`,
  );
}
