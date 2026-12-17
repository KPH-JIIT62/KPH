import { Code2, LayoutDashboard, MessageSquareHeart, Presentation, Trophy, Users, type LucideIcon } from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  // Shows a "Coming soon" dot in the sidebar.
  upcoming?: boolean;
  featured?: boolean;
};
export type NavGroup = { label: string; items: NavItem[] };

// A group with a single item is rendered without a heading (see dashboard-shell.tsx).
export const navigation: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/dashboard/contests", label: "Contests", icon: Trophy },
      { href: "/dashboard/sessions", label: "Sessions", icon: Presentation },
      { href: "/dashboard/codefied-26-2", label: "Codefied 26.2", icon: Code2, featured: true },
      { href: "/team", label: "Meet the Team", icon: Users },
      { href: "/dashboard/feedback", label: "Feedback", icon: MessageSquareHeart },
    ],
  },
];
