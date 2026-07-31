import { Clock, CheckCircle, ChefHat, Truck, Package, XCircle } from "lucide-react";

const statusConfig = {
  Placed: { icon: Clock, color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  Confirmed: { icon: CheckCircle, color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
  Preparing: { icon: ChefHat, color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
  "Out for Delivery": { icon: Truck, color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" },
  Delivered: { icon: Package, color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" },
  Cancelled: { icon: XCircle, color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
};

export default function OrderStatusBadge({ status }) {
  const config = statusConfig[status] || statusConfig.Placed;
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${config.color}`}>
      <Icon className="w-3.5 h-3.5" />
      {status}
    </span>
  );
}