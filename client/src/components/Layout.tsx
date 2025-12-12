import { Link, useLocation } from "wouter";
import { Home, List, Map, ShoppingBag, User } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { icon: Home, label: "Home", href: "/" },
    { icon: List, label: "List", href: "/list" },
    { icon: Map, label: "Route", href: "/route" },
    { icon: ShoppingBag, label: "Compare", href: "/compare" },
    { icon: User, label: "Profile", href: "/profile" },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col font-body">
      <header className="bg-card border-b border-border sticky top-0 z-50 px-4 py-3 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary text-primary-foreground p-1.5 rounded-md">
              <ShoppingBag size={20} strokeWidth={2.5} />
            </div>
            <span className="font-sans font-bold text-lg tracking-tight text-foreground">
              GoodGrocer
            </span>
          </div>

          {/* Navigation - inline with logo */}
          <nav className="flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = location === item.href;
              return (
                <Link key={item.href} href={item.href} className={cn(
                  "flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all duration-200 cursor-pointer text-sm",
                  isActive 
                    ? "text-primary font-medium bg-primary/10" 
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                )}>
                  <item.icon 
                    size={16} 
                    strokeWidth={isActive ? 2.5 : 2}
                  />
                  <span className="hidden sm:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1 container mx-auto max-w-md md:max-w-2xl p-4">
        {children}
      </main>
    </div>
  );
}
