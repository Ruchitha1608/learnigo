import { Connection, PublicKey, Transaction } from "@solana/web3.js";
import { env } from "@/env";

export type WalletProvider = {
  publicKey: PublicKey;
  signMessage: (message: Uint8Array, encoding: string) => Promise<Uint8Array>;
  signAndSendTransaction: (transaction: Transaction) => Promise<string>;
};

const USDC_MINT_ADDRESS = new PublicKey(env.NEXT_PUBLIC_SOLANA_USDC_ADDRESS || "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v");

// Token service for handling Solana token operations
export const tokenService = {
  async checkUserATABalance(
    connection: Connection,
    address: string,
  ): Promise<bigint> {
    if (!address) {
      return BigInt(0);
    }

    try {
      const userPubKey = new PublicKey(address);
      
      // Use getTokenAccountsByOwner instead of getAccount to avoid TokenAccountNotFoundError
      const tokenAccounts = await connection.getTokenAccountsByOwner(userPubKey, {
        mint: USDC_MINT_ADDRESS
      });

      if (tokenAccounts.value.length === 0) {
        return BigInt(0);
      }

      // Parse token amount from the first account
      const firstAccount = tokenAccounts.value[0];
      if (!firstAccount) {
        return BigInt(0);
      }
      
      const accountData = firstAccount.account.data;
      const dataView = new DataView(accountData.buffer, accountData.byteOffset, accountData.byteLength);
      const amount = dataView.getBigUint64(64, true); // little endian, amount at offset 64

     // console.log(`Successfully fetched USDC balance: ${Number(amount) / 1e6} USDC`);
      return amount;
    } catch (error) {
      console.error("Error fetching Solana USDC balance:", error);
      return BigInt(0);
    }
  },

  async transferUSDC(
    connection: Connection,
    walletProvider: WalletProvider,
    recipientAddress: string,
    amount: bigint,
  ): Promise<string> {
    const { getAssociatedTokenAddress, TOKEN_PROGRAM_ID, createTransferInstruction, createAssociatedTokenAccountInstruction } = await import("@solana/spl-token");

    const senderTokenAccount = await getAssociatedTokenAddress(
      USDC_MINT_ADDRESS,
      walletProvider.publicKey
    );

    const recipientPublicKey = new PublicKey(recipientAddress);
    const recipientTokenAccount = await getAssociatedTokenAddress(
      USDC_MINT_ADDRESS,
      recipientPublicKey
    );

    // Check if recipient token account exists using getTokenAccountsByOwner
    const recipientTokenAccounts = await connection.getTokenAccountsByOwner(recipientPublicKey, {
      mint: USDC_MINT_ADDRESS
    });

    const transaction = new Transaction();

    // Add create ATA instruction if recipient doesn't have a token account
    if (recipientTokenAccounts.value.length === 0) {
      const createATAInstruction = createAssociatedTokenAccountInstruction(
        walletProvider.publicKey, // payer
        recipientTokenAccount, // ata
        recipientPublicKey, // owner
        USDC_MINT_ADDRESS // mint
      );
      transaction.add(createATAInstruction);
    }

    // Create transfer instruction
    const transferInstruction = createTransferInstruction(
      senderTokenAccount,
      recipientTokenAccount,
      walletProvider.publicKey,
      amount,
      [],
      TOKEN_PROGRAM_ID
    );

    transaction.add(transferInstruction);

    // Send transaction
    const signature = await walletProvider.signAndSendTransaction(transaction);

    //console.log(`Successfully sent USDC transfer: ${signature}`);
    return signature;
  }
};