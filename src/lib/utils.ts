import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  differenceInDays,
  differenceInHours,
  differenceInMinutes,
} from "date-fns";
import nacl from "tweetnacl";
import { PublicKey } from "@solana/web3.js";
import { type Address, recoverMessageAddress } from "viem";

import {
  CREDIT_PER_DOLLAR,
  CREDIT_PER_DOLLAR_TOP_UP,
  CREDIT_PER_DOLLAR_PAY_AS_YOU_GO,
} from "@/constant/wallet";
import { EConnectionType } from "@/types/payment";
import { PaymentPlan } from "@/types/payment";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const getTruncatedText = (text: string, length: number) => {
  const truncatedText =
    text.length > length ? `${text.slice(0, length)}...` : text;
  return truncatedText.trimEnd();
};

export function formatNumber(num: number | string) {
  // Convert to number and handle invalid inputs
  const value = typeof num === 'string' ? parseFloat(num) : num;
  
  if (isNaN(value) || !isFinite(value)) {
    return '0';
  }

  const format = (n: number) => {
    const fixed = n.toFixed(2);
    return parseFloat(fixed).toString(); // Remove trailing zeros
  };

  if (value >= 1_000_000) {
    return format(value / 1_000_000) + "M";
  } else if (value >= 1_000) {
    return format(value / 1_000) + "K";
  }
  return format(value);
}

export function getDateDifference(startDate: Date, endDate: Date) {
  const daysLeft = differenceInDays(endDate, startDate);

  if (daysLeft > 0) return `${daysLeft}d left`;

  const hoursLeft = differenceInHours(endDate, startDate) % 24;

  if (hoursLeft > 0) return `${hoursLeft}h left`;

  const minutesLeft = differenceInMinutes(endDate, startDate) % 60;

  if (minutesLeft > 0) return `${minutesLeft}m left`;
}

export const verifySignatureMessage = async ({
  message,
  signMessage,
  address,
  type,
}: {
  signMessage: string;
  message: string;
  address: string;
  type: EConnectionType;
}) => {
  try {
    if (type == EConnectionType.SOLANA) {
      const encodedMessage = new TextEncoder().encode(message);
      const publicKey = new PublicKey(address);
      const publicKeyBytes = publicKey.toBytes();
      const isValid = nacl.sign.detached.verify(
        encodedMessage,
        Buffer.from(signMessage, "hex"),
        publicKeyBytes,
      );
      return isValid;
    } else {
      const recoveredAddress = await recoverMessageAddress({
        message,
        signature: signMessage as Address,
      });

      return recoveredAddress.toLowerCase() === address.toLowerCase();
    }
  } catch {
    return false;
  }
};

export const getConversionValue = (type: PaymentPlan) => {
  switch (type) {
    case PaymentPlan.FREE:
      return CREDIT_PER_DOLLAR;
    case PaymentPlan.PAY_AS_YOU_GO:
      return CREDIT_PER_DOLLAR_PAY_AS_YOU_GO;
    case PaymentPlan.TOP_UP:
      return CREDIT_PER_DOLLAR_TOP_UP;
    default:
      return 0;
  }
};
