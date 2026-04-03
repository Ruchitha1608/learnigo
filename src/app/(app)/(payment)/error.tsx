"use client";

import { useEffect } from "react";
import { PaymentError } from "@/components/ErrorPage";

export default function PaymentErrorPage({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
  }, [error]);

  return <PaymentError />;
}