import { Product, Price, STORES } from "@/lib/mockData";
import { Plus, Check, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  prices: Price[];
  isAdded?: boolean;
  onToggle?: () => void;
}

export default function ProductCard({ product, prices, isAdded, onToggle }: ProductCardProps) {
  const sortedPrices = [...prices].sort((a, b) => a.price - b.price);
  const bestPrice = sortedPrices[0];
  const bestStore = STORES.find(s => s.id === bestPrice.storeId);

  return (
    <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden flex hover:shadow-md transition-shadow duration-200">
      <div className="w-24 h-auto relative bg-white">
        <img 
          src={product.image} 
          alt={product.name}
          className="w-full h-full object-cover absolute inset-0"
        />
      </div>
      <div className="flex-1 p-3 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold mb-0.5">{product.category}</p>
              <h3 className="font-bold text-sm text-foreground leading-tight">{product.name}</h3>
              <p className="text-xs text-muted-foreground">{product.brand} • {product.size}</p>
            </div>
            {onToggle && (
              <Button 
                size="icon" 
                variant={isAdded ? "default" : "ghost"} 
                className={cn(
                  "h-8 w-8 rounded-full transition-all duration-200 group",
                  isAdded 
                    ? "bg-primary text-primary-foreground hover:bg-destructive hover:text-destructive-foreground" 
                    : "hover:bg-secondary text-primary"
                )} 
                onClick={(e) => {
                  e.stopPropagation();
                  onToggle();
                }}
              >
                {isAdded ? (
                  <>
                    <Check size={18} className="group-hover:hidden" />
                    <X size={18} className="hidden group-hover:block" />
                  </>
                ) : (
                  <Plus size={18} />
                )}
              </Button>
            )}
          </div>
        </div>

        <div className="mt-3 flex items-end justify-between">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-mono font-bold text-foreground">${bestPrice.price.toFixed(2)}</span>
              {bestPrice.isDeal && (
                <Badge variant="destructive" className="h-5 px-1.5 text-[10px] bg-accent text-accent-foreground hover:bg-accent/90 border-none">
                  Deal
                </Badge>
              )}
            </div>
            <p className="text-[10px] text-muted-foreground flex items-center gap-1">
              at <span className={`font-medium ${bestStore?.color}`}>{bestStore?.name}</span>
            </p>
          </div>
          {product.nutrition && (
             <div className="text-[10px] text-muted-foreground bg-secondary/50 px-2 py-1 rounded-md">
               {product.nutrition.calories} cal
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
