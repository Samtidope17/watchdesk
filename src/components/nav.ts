import {
  CalendarClock, ChartColumn, Handshake, LayoutDashboard, Receipt, Settings, Truck, Users, Wallet, Watch,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon; blurb?: string; milestone?: number };

export const nav: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/inventory", label: "Inventory", icon: Watch },
  { href: "/reservations", label: "Reservations", icon: CalendarClock, milestone: 4, blurb: "Hold a watch for a buyer, take deposits and layaway payments, and get reminded before a reservation expires." },
  { href: "/sales", label: "Sales", icon: Receipt },
  { href: "/consignment", label: "Consignment", icon: Handshake, milestone: 4, blurb: "Sell watches for other owners. Track their payout, your commission, and what you still owe them." },
  { href: "/incoming", label: "Incoming", icon: Truck, milestone: 4, blurb: "Watches you have paid for or ordered that haven't arrived yet, with tracking and expected dates." },
  { href: "/expenses", label: "Expenses", icon: Wallet, milestone: 4, blurb: "Shipping, fees, servicing and shop costs, with receipt photos, so net profit is real." },
  { href: "/contacts", label: "Contacts", icon: Users, milestone: 3, blurb: "Buyers, suppliers and consignors in one list, each with their full history with you." },
  { href: "/reports", label: "Reports", icon: ChartColumn, milestone: 5, blurb: "Monthly sales and profit, inventory value and aging, best-selling brands, all exportable." },
  { href: "/settings", label: "Settings", icon: Settings, milestone: 2, blurb: "Your shop profile, team members, plan and preferences." },
];

