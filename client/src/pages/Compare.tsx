import Layout from "@/components/Layout";
import { useCart } from "@/lib/cartContext";
import { PRICES, STORES } from "@/lib/mockData";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Check, X, AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Compare() {
  const { items } = useCart();

  // Calculate total per store
  const storeTotals = STORES.map(store => {
    let total = 0;
    let foundCount = 0;
    
    items.forEach(item => {
      const price = PRICES.find(p => p.productId === item.id && p.storeId === store.id);
      if (price) {
        total += price.price;
        foundCount++;
      }
    });

    return { ...store, total, foundCount };
  });

  // Sort stores by cheapest total
  const sortedStores = [...storeTotals].sort((a, b) => a.total - b.total);
  const cheapestStore = sortedStores[0];

  if (items.length === 0) {
    return (
      <Layout>
         <div className="flex flex-col items-center justify-center h-[60vh] text-center px-6">
          <div className="bg-secondary/50 p-4 rounded-full mb-4">
            <AlertCircle size={32} className="text-muted-foreground" />
          </div>
          <h2 className="text-xl font-bold mb-2">Your list is empty</h2>
          <p className="text-muted-foreground mb-6">Add items to compare prices across stores.</p>
          <Link href="/list">
            <Button>Go to List Builder</Button>
          </Link>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <h1 className="text-2xl font-bold mb-6">Price Comparison</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 mb-8">
        {sortedStores.map((store, index) => (
          <div key={store.id} className={`
            relative p-4 rounded-xl border transition-all
            ${index === 0 ? 'bg-primary/5 border-primary shadow-sm ring-1 ring-primary/20' : 'bg-card border-border'}
          `}>
            {index === 0 && (
              <div className="absolute -top-3 left-4 bg-primary text-primary-foreground text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wide shadow-sm">
                Best Value
              </div>
            )}
            
            <div className="flex justify-between items-center mb-2">
              <h3 className={`font-bold ${store.color}`}>{store.name}</h3>
              <span className="text-2xl font-mono font-bold">${store.total.toFixed(2)}</span>
            </div>
            
            <div className="flex justify-between items-center text-xs text-muted-foreground">
              <span>{store.foundCount}/{items.length} items found</span>
              {index === 0 && (
                <span className="text-primary font-medium">
                  Save ${(sortedStores[1].total - store.total).toFixed(2)} vs next best
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Detailed Table */}
      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-secondary/30">
              <TableRow>
                <TableHead className="w-[140px]">Item</TableHead>
                {STORES.map(store => (
                  <TableHead key={store.id} className="text-right whitespace-nowrap min-w-[80px]">
                    <span className={store.color}>{store.name.split(' ')[0]}</span>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map(item => {
                // Find best price for this specific item to highlight it
                const itemPrices = PRICES.filter(p => p.productId === item.id);
                const minPrice = Math.min(...itemPrices.map(p => p.price));

                return (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium text-xs">
                      <div className="flex items-center gap-2">
                        <img src={item.image} className="w-6 h-6 rounded bg-secondary object-cover" />
                        <span className="truncate max-w-[100px]">{item.name}</span>
                      </div>
                    </TableCell>
                    {STORES.map(store => {
                      const price = PRICES.find(p => p.productId === item.id && p.storeId === store.id);
                      const isBest = price?.price === minPrice;
                      
                      return (
                        <TableCell key={store.id} className="text-right font-mono text-xs">
                          {price ? (
                            <span className={isBest ? "font-bold text-green-600 bg-green-50 px-1.5 py-0.5 rounded" : ""}>
                              ${price.price.toFixed(2)}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </div>
      
      <div className="mt-8 flex justify-center">
        <Link href="/route">
          <Button size="lg" className="w-full max-w-sm shadow-soft">
            Optimize Route for Savings <span className="ml-2">→</span>
          </Button>
        </Link>
      </div>
    </Layout>
  );
}
