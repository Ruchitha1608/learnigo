import { differenceInSeconds } from "date-fns";
import { useCallback, useEffect, useState } from "react";

const CountdownTimer = ({ nextBillingDate }: { nextBillingDate: Date }) => {
  const calculateTimeLeft = useCallback(() => {
    const now = new Date();
    const totalSeconds = differenceInSeconds(nextBillingDate, now);

    if (totalSeconds <= 0) return "0h:0m:0s"; // Billing time reached

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return `${hours}h:${minutes}m:${seconds}s`;
  }, [nextBillingDate]);

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [nextBillingDate, calculateTimeLeft]);

  return <div>{timeLeft}</div>;
};

export default CountdownTimer;
