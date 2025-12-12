import { useState, useRef, useEffect } from "react";
import Layout from "@/components/Layout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, ScanBarcode, ChevronDown } from "lucide-react";
import { PRODUCTS } from "@/lib/mockData";
import ProductCard from "@/components/ProductCard";
import { useCart } from "@/lib/cartContext";
import { PRICES } from "@/lib/mockData";
import { toast } from "@/hooks/use-toast";
import { Command, CommandGroup, CommandItem, CommandList } from "@/components/ui/command";

export default function ListBuilder() {
  const [search, setSearch] = useState("");
  const [showCategories, setShowCategories] = useState(false);
  const { addItem, removeItem, isInCart } = useCart();
  const wrapperRef = useRef<HTMLDivElement>(null);

  const categories = Array.from(new Set(PRODUCTS.map(p => p.category))).sort();

  const filteredProducts = PRODUCTS.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowCategories(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleToggle = (product: any) => {
    if (isInCart(product.id)) {
      removeItem(product.id);
      toast({
        title: "Removed from list",
        description: `${product.name} removed from your grocery list.`,
        duration: 1000,
      });
    } else {
      addItem(product);
      toast({
        title: "Added to list",
        description: `${product.name} added to your grocery list.`,
        duration: 1000,
      });
    }
  };

  const handleCategorySelect = (category: string) => {
    setSearch(category);
    setShowCategories(false);
  };

  return (
    <Layout>
      <div className="sticky top-[57px] bg-background z-40 pb-4 pt-2 -mx-4 px-4 border-b border-border/50 shadow-sm mb-4">
        <h1 className="text-2xl font-bold mb-4">Build Your List</h1>
        <div className="flex gap-2">
          <div className="relative flex-1" ref={wrapperRef}>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input 
              placeholder="Search milk, eggs, bread..." 
              className="pl-9 bg-secondary/30 border-transparent focus:bg-background focus:border-primary"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onFocus={() => setShowCategories(true)}
            />
            
            {showCategories && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-background/95 backdrop-blur-md border border-border rounded-md shadow-md overflow-hidden animate-in fade-in zoom-in-95 duration-100 z-50">
                <div className="p-0.5 max-h-[120px] overflow-y-auto">
                  <p className="text-[10px] font-medium text-muted-foreground px-2 py-1 mb-0">Categories</p>
                  <div className="grid grid-cols-1 gap-0">
                    {categories.map(category => (
                      <button
                        key={category}
                        className="flex items-center px-2 py-0.5 text-sm text-foreground hover:bg-accent/50 hover:text-accent-foreground rounded-sm text-left transition-colors"
                        onClick={() => handleCategorySelect(category)}
                      >
                        {category}
                      </button>
                    ))}
                  </div>
                  <div className="sticky bottom-0 bg-gradient-to-t from-background/95 to-transparent h-6 flex items-end justify-center pointer-events-none">
                    <ChevronDown className="h-3 w-3 text-muted-foreground mb-1 animate-bounce" />
                  </div>
                </div>
              </div>
            )}
          </div>
          <Button variant="outline" size="icon" className="shrink-0">
            <ScanBarcode className="h-5 w-5 text-foreground" />
          </Button>
        </div>
      </div>

      <div className="space-y-4 mt-2">
        {filteredProducts.map(product => {
          const productPrices = PRICES.filter(p => p.productId === product.id);
          const isAdded = isInCart(product.id);

          return (
            <div key={product.id} className="relative group">
              <ProductCard 
                product={product} 
                prices={productPrices}
                isAdded={isAdded}
                onToggle={() => handleToggle(product)}
              />
            </div>
          );
        })}
        
        {filteredProducts.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <p>No products found.</p>
            <Button variant="link" className="text-primary" onClick={() => setSearch("")}>Clear search</Button>
          </div>
        )}
      </div>
    </Layout>
  );
}
