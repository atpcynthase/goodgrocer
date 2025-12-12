import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, TrendingDown, ShoppingCart, Clock } from "lucide-react";
import { Link } from "wouter";
import { useCart } from "@/lib/cartContext";
import generatedImage from "@assets/generated_images/fresh_groceries_with_digital_optimization_overlay.png";

const getGreeting = (): string => {
  const hour = new Date().getHours();
  if (hour >= 0 && hour < 12) return "Good Morning";
  if (hour >= 12 && hour < 17) return "Good Afternoon";
  return "Good Evening";
};

export default function Home() {
  const { items } = useCart();
  const greeting = getGreeting();

  return (
    <Layout>
      {/* Hero Section */}
      <div className="relative rounded-2xl overflow-hidden mb-6 bg-gradient-to-br from-primary/10 to-secondary/30 border border-border/50 shadow-sm">
        <div className="absolute inset-0 z-0 opacity-20">
            <img src={generatedImage} alt="Groceries" className="w-full h-full object-cover" />
        </div>
        <div className="relative z-10 p-6">
          <h1 className="text-2xl font-sans font-bold text-foreground mb-2">{greeting}, <br/>Ready to shop smart?</h1>
          <p className="text-muted-foreground text-sm mb-4 max-w-[80%]">
            You have <span className="font-bold text-primary">{items.length} items</span> in your list. 
            Prices near you have dropped by avg 5%.
          </p>
          <div className="flex gap-3">
            <Link href="/route">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-soft cursor-pointer">
                Start Route <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/list">
              <Button variant="outline" className="bg-background/50 backdrop-blur-sm hover:bg-background cursor-pointer">
                Edit List
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <Card className="bg-card border-border shadow-card">
          <CardContent className="p-4 flex flex-col items-center text-center">
            <div className="w-8 h-8 rounded-full bg-green-100 text-green-700 flex items-center justify-center mb-2">
              <TrendingDown size={16} />
            </div>
            <span className="text-2xl font-mono font-bold text-foreground">$12.40</span>
            <span className="text-xs text-muted-foreground">Saved last trip</span>
          </CardContent>
        </Card>
        <Card className="bg-card border-border shadow-card">
          <CardContent className="p-4 flex flex-col items-center text-center">
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center mb-2">
              <Clock size={16} />
            </div>
            <span className="text-2xl font-mono font-bold text-foreground">45m</span>
            <span className="text-xs text-muted-foreground">Avg trip time</span>
          </CardContent>
        </Card>
      </div>

      {/* Active List Preview */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-bold text-lg">Current List</h2>
          <Link href="/list" className="text-xs text-primary font-medium hover:underline cursor-pointer">
            View all
          </Link>
        </div>
        
        {items.length === 0 ? (
          <div className="text-center p-8 border border-dashed border-border rounded-xl bg-secondary/20">
            <ShoppingCart className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">Your list is empty</p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.slice(0, 3).map((item) => (
              <div key={item.id} className="flex items-center gap-3 p-3 bg-card rounded-lg border border-border shadow-sm">
                <img src={item.image} alt={item.name} className="w-10 h-10 rounded-md object-cover bg-secondary" />
                <div className="flex-1">
                  <h4 className="font-medium text-sm">{item.name}</h4>
                  <p className="text-[10px] text-muted-foreground">{item.size}</p>
                </div>
                <div className="text-xs font-mono text-muted-foreground">
                   ~${(Math.random() * 5 + 2).toFixed(2)}
                </div>
              </div>
            ))}
            {items.length > 3 && (
              <p className="text-xs text-center text-muted-foreground pt-1">
                + {items.length - 3} more items
              </p>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
