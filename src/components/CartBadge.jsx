import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";

export default function CartBadge({ mobile }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const fetchCount = async () => {
      const user = await base44.auth.me();
      const items = await base44.entities.CartItem.filter({ user_email: user.email });
      const total = items.reduce((sum, item) => sum + (item.quantity || 1), 0);
      setCount(total);
    };
    fetchCount();

    const unsub = base44.entities.CartItem.subscribe(() => fetchCount());
    return unsub;
  }, []);

  if (count === 0) return null;

  return (
    <span className={`${
      mobile 
        ? "absolute -top-1 -right-1 w-4 h-4 text-[9px]" 
        : "ml-1 w-5 h-5 text-[10px]"
    } bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold`}>
      {count > 99 ? "99+" : count}
    </span>
  );
}