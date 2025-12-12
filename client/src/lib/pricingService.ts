import { Product, PRICES, STORES } from "./mockData";

export type PriceData = {
  productId: string;
  productName: string;
  storeId: string;
  storeName: string;
  price: number;
  currency: string;
  source: 'instacart' | 'open_prices' | 'mock' | 'estimated';
  lastUpdated?: string;
};

export type StorePrice = {
  storeId: string;
  storeName: string;
  price: number;
  source: string;
};

export type ProductPricing = {
  productId: string;
  productName: string;
  prices: StorePrice[];
  cheapestPrice: number;
  cheapestStore: string;
  averagePrice: number;
};

const priceCache = new Map<string, { data: ProductPricing; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export async function fetchProductPrices(products: Product[]): Promise<ProductPricing[]> {
  const results: ProductPricing[] = [];
  
  for (const product of products) {
    const cached = priceCache.get(product.id);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      results.push(cached.data);
      continue;
    }
    
    let foundRealPrices = false;
    
    try {
      // Use the backend compare endpoint which handles barcode lookup, 
      // geo-filtering, and currency conversion
      const response = await fetch('/api/pricing/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ products: [product] })
      });
      
      if (response.ok) {
        const data = await response.json();
        const result = data.results?.[0];
        
        if (result && result.prices && result.prices.length > 0) {
          const pricing: ProductPricing = {
            productId: product.id,
            productName: product.name,
            prices: result.prices.map((p: any) => ({
              storeId: p.storeId || p.store?.replace(/\s+/g, '-').toLowerCase() || 'unknown',
              storeName: p.store || 'Unknown Store',
              price: p.price,
              source: p.source || 'open_prices'
            })),
            cheapestPrice: Math.min(...result.prices.map((p: any) => p.price)),
            cheapestStore: result.prices.reduce((min: any, p: any) => 
              p.price < min.price ? p : min, result.prices[0])?.store || 'Unknown',
            averagePrice: result.estimatedPrice || 
              result.prices.reduce((sum: number, p: any) => sum + p.price, 0) / result.prices.length
          };
          
          priceCache.set(product.id, { data: pricing, timestamp: Date.now() });
          results.push(pricing);
          foundRealPrices = true;
        }
      }
    } catch (error) {
      console.log(`API pricing not available for ${product.name}, using mock data`);
    }
    
    // Fall back to mock pricing only if no real prices found
    if (!foundRealPrices) {
      const pricing = getMockPricing(product);
      priceCache.set(product.id, { data: pricing, timestamp: Date.now() });
      results.push(pricing);
    }
  }
  
  return results;
}

export function getMockPricing(product: Product): ProductPricing {
  const productPrices = PRICES.filter(p => p.productId === product.id);
  
  const prices: StorePrice[] = productPrices.map(p => {
    const store = STORES.find(s => s.id === p.storeId);
    return {
      storeId: p.storeId,
      storeName: store?.name || 'Unknown Store',
      price: p.price,
      source: 'mock'
    };
  });
  
  const cheapestPrice = Math.min(...prices.map(p => p.price));
  const cheapestStore = prices.find(p => p.price === cheapestPrice)?.storeName || 'Unknown';
  const averagePrice = prices.reduce((sum, p) => sum + p.price, 0) / prices.length;
  
  return {
    productId: product.id,
    productName: product.name,
    prices,
    cheapestPrice,
    cheapestStore,
    averagePrice
  };
}

export function getPriceForStore(product: Product, storeId: string): number {
  const cached = priceCache.get(product.id);
  if (cached) {
    const storePrice = cached.data.prices.find(p => p.storeId === storeId);
    if (storePrice) return storePrice.price;
  }
  
  const mockPrice = PRICES.find(p => p.productId === product.id && p.storeId === storeId);
  if (mockPrice) return mockPrice.price;
  
  return getCheapestPrice(product);
}

export function getCheapestPrice(product: Product): number {
  const cached = priceCache.get(product.id);
  if (cached) return cached.data.cheapestPrice;
  
  const prices = PRICES.filter(p => p.productId === product.id);
  if (prices.length === 0) return 0;
  
  return Math.min(...prices.map(p => p.price));
}

export function getMaxPrice(product: Product): number {
  const prices = PRICES.filter(p => p.productId === product.id);
  if (prices.length === 0) return 0;
  
  return Math.max(...prices.map(p => p.price));
}

export async function searchProducts(query: string): Promise<any[]> {
  try {
    const response = await fetch(`/api/products/search?query=${encodeURIComponent(query)}`);
    if (response.ok) {
      const data = await response.json();
      return data.products || [];
    }
  } catch (error) {
    console.error('Product search error:', error);
  }
  return [];
}

export function clearPriceCache(): void {
  priceCache.clear();
}

export function getPricingSource(): string {
  const cachedItems = Array.from(priceCache.values());
  if (cachedItems.length === 0) return 'mock';
  
  const sources = cachedItems.flatMap(c => c.data.prices.map(p => p.source));
  if (sources.includes('instacart')) return 'instacart';
  if (sources.includes('open_prices')) return 'open_prices';
  return 'mock';
}
