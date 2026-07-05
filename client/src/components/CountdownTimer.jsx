import { useState, useEffect } from "react";

const getTimeLeft = (targetDate) => {
  const diff = new Date(targetDate).getTime() - new Date().getTime();
  if (diff <= 0) return null;

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
};

const CountdownTimer = ({ date }) => {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft(date));

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(getTimeLeft(date));
    }, 1000);
    return () => clearInterval(interval);
  }, [date]);

  if (!timeLeft) {
    return <span className="text-red-500 font-medium text-sm">Event has started/ended</span>;
  }

  const units = [
    { label: "Days", value: timeLeft.days },
    { label: "Hrs", value: timeLeft.hours },
    { label: "Min", value: timeLeft.minutes },
    { label: "Sec", value: timeLeft.seconds },
  ];

  return (
    <div className="flex gap-2">
      {units.map((u) => (
        <div key={u.label} className="bg-primary-50 rounded-lg px-2 py-1 text-center min-w-[48px]">
          <div className="text-primary-700 font-bold text-sm">{String(u.value).padStart(2, "0")}</div>
          <div className="text-[10px] text-gray-500">{u.label}</div>
        </div>
      ))}
    </div>
  );
};

export default CountdownTimer;
