import { useState, useMemo, useEffect } from "react";
import Layout from "@/components/Layout";
import { useCart } from "@/lib/cartContext";
import { useLocation } from "@/lib/locationContext";
import { PRICES, STORES, Product, Store } from "@/lib/mockData";
import { fetchProductPrices, ProductPricing, getPricingSource } from "@/lib/pricingService";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, DollarSign, Navigation, Car, ShoppingCart, MapPin, Loader2, Info, Train, Bus, Footprints } from "lucide-react";
import StoreCard from "@/components/StoreCard";
import { Link } from "wouter";

type TransitStep = {
  line: string;
  vehicleType: string;
  departureStop: string;
  arrivalStop: string;
  departureTime: string;
  arrivalTime: string;
  numStops: number;
  duration: string;
  headsign: string;
};

type WalkingStep = {
  duration: string;
  distance: string;
  instructions: string;
};

type TransitRoute = {
  duration: string;
  durationValue: number;
  distance: string;
  departureTime: string;
  arrivalTime: string;
  transitSteps: TransitStep[];
  walkingSteps: WalkingStep[];
  numTransfers: number;
  totalWalkingTime: number;
};

type DrivingRoute = {
  duration: string;
  durationValue: number;
  distance: string;
};

type StoreWithDistance = Store & {
  distanceValue: number;
  distanceText: string;
  durationValue: number;
  durationText: string;
};

type RoutePlan = {
  type: "cheapest" | "fastest";
  totalCost: number;
  totalTime: number;
  savings: number;
  stops: {
    store: StoreWithDistance;
    items: Product[];
    cost: number;
  }[];
};

export default function RoutePlanner() {
  const [mode, setMode] = useState<"cheapest" | "fastest">("cheapest");
  const [travelMode, setTravelMode] = useState<"driving" | "transit">("driving");
  const { items } = useCart();
  const { latitude, longitude, address, requestLocation } = useLocation();
  const [storesWithDistances, setStoresWithDistances] = useState<StoreWithDistance[]>([]);
  const [isLoadingDistances, setIsLoadingDistances] = useState(false);
  const [productPricing, setProductPricing] = useState<ProductPricing[]>([]);
  const [isLoadingPrices, setIsLoadingPrices] = useState(false);
  const [pricingSource, setPricingSource] = useState<string>('loading');
  const [transitRoutes, setTransitRoutes] = useState<TransitRoute[]>([]);
  const [drivingComparison, setDrivingComparison] = useState<DrivingRoute | null>(null);
  const [isLoadingTransit, setIsLoadingTransit] = useState(false);
  const [transitError, setTransitError] = useState<string | null>(null);

  // Fetch prices when items change
  useEffect(() => {
    const fetchPrices = async () => {
      if (items.length === 0) {
        setProductPricing([]);
        setPricingSource('none');
        return;
      }
      
      setIsLoadingPrices(true);
      try {
        const pricing = await fetchProductPrices(items);
        setProductPricing(pricing);
        setPricingSource(getPricingSource());
      } catch (error) {
        console.error('Failed to fetch prices:', error);
        setPricingSource('mock');
      } finally {
        setIsLoadingPrices(false);
      }
    };
    
    fetchPrices();
  }, [items]);

  const handleRefreshStores = async () => {
    await requestLocation();
  };

  // Fetch transit directions when travel mode is transit and we have stores
  useEffect(() => {
    const fetchTransitDirections = async () => {
      if (travelMode !== "transit" || !latitude || !longitude || storesWithDistances.length === 0) {
        setTransitRoutes([]);
        return;
      }

      setIsLoadingTransit(true);
      setTransitError(null);

      try {
        // Get transit directions to the first store in the route
        const targetStore = storesWithDistances[0];
        
        const response = await fetch("/api/transit-directions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            origin: { lat: latitude, lng: longitude },
            destination: { lat: targetStore.latitude, lng: targetStore.longitude },
            departureTime: "now"
          })
        });

        if (response.ok) {
          const data = await response.json();
          
          // Store driving comparison
          if (data.driving) {
            setDrivingComparison(data.driving);
          }
          
          if (data.transit && data.transit.length > 0) {
            setTransitRoutes(data.transit);
          } else {
            setTransitError("No public transit routes found for this destination. Try driving instead.");
            setTransitRoutes([]);
          }
        } else {
          setTransitError("Failed to fetch transit directions");
        }
      } catch (error) {
        console.error("Transit directions error:", error);
        setTransitError("Failed to fetch transit directions");
      } finally {
        setIsLoadingTransit(false);
      }
    };

    fetchTransitDirections();
  }, [travelMode, latitude, longitude, storesWithDistances]);

  const handleStartNavigation = () => {
    if (!latitude || !longitude) {
      alert("Please set your location first");
      return;
    }

    if (items.length === 0) {
      alert("Please add items to your list first");
      return;
    }

    if (storesWithDistances.length === 0) {
      alert("No nearby stores found");
      return;
    }

    // Use calculated stops if available, otherwise use the closest stores
    const stopsToNavigate = route.stops.length > 0 
      ? route.stops.map(stop => stop.store) 
      : storesWithDistances.slice(0, 3); // Use top 3 closest stores

    const origin = `${latitude},${longitude}`;
    const destination = origin; // Return to starting point
    
    const waypoints = stopsToNavigate
      .map(store => {
        const coords = `${store.latitude},${store.longitude}`;
        return coords;
      })
      .join("|");

    const travelModeParam = travelMode === "transit" ? "transit" : "driving";
    const mapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&waypoints=${waypoints}&travelmode=${travelModeParam}`;
    window.open(mapsUrl, "_blank");
  };

  useEffect(() => {
    const fetchNearbyStores = async () => {
      if (!latitude || !longitude) {
        const defaultStores: StoreWithDistance[] = STORES.map(store => ({
          ...store,
          distanceValue: 0,
          distanceText: store.distance,
          durationValue: 0,
          durationText: "N/A",
        }));
        setStoresWithDistances(defaultStores);
        return;
      }

      setIsLoadingDistances(true);
      
      try {
        const response = await fetch("/api/nearby-stores", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            latitude,
            longitude,
            radius: 10000 // 10km radius
          })
        });

        if (response.ok) {
          const data = await response.json();
          const updatedStores: StoreWithDistance[] = data.stores.map((store: any) => ({
            id: store.id,
            name: store.name,
            address: store.address,
            color: "text-green-700",
            reliabilityScore: store.reliabilityScore,
            latitude: store.latitude,
            longitude: store.longitude,
            distanceValue: store.distanceValue || 0,
            distanceText: store.distance || "N/A",
            durationValue: store.duration ? parseInt(store.duration) * 60 : 0,
            durationText: store.duration || "N/A",
          }));
          setStoresWithDistances(updatedStores);
        } else {
          const defaultStores: StoreWithDistance[] = STORES.map(store => ({
            ...store,
            distanceValue: 0,
            distanceText: store.distance,
            durationValue: 0,
            durationText: "N/A",
          }));
          setStoresWithDistances(defaultStores);
        }
      } catch (error) {
        console.error("Failed to fetch nearby stores:", error);
        const defaultStores: StoreWithDistance[] = STORES.map(store => ({
          ...store,
          distanceValue: 0,
          distanceText: store.distance,
          durationValue: 0,
          durationText: "N/A",
        }));
        setStoresWithDistances(defaultStores);
      } finally {
        setIsLoadingDistances(false);
      }
    };

    fetchNearbyStores();
  }, [latitude, longitude]);

  const route = useMemo((): RoutePlan => {
    if (items.length === 0 || storesWithDistances.length === 0) {
      return { type: mode, totalCost: 0, totalTime: 0, savings: 0, stops: [] };
    }

    // Generate store-specific price multipliers based on store type
    // This simulates realistic pricing differences between store types
    const getStoreMultiplier = (storeName: string): number => {
      const name = storeName.toLowerCase();
      if (name.includes("whole foods") || name.includes("erewhon")) return 1.35;
      if (name.includes("trader joe")) return 0.95;
      if (name.includes("sprouts")) return 1.15;
      if (name.includes("safeway") || name.includes("pavilions") || name.includes("vons")) return 1.10;
      if (name.includes("ralphs") || name.includes("kroger")) return 1.05;
      if (name.includes("smart & final") || name.includes("costco")) return 0.85;
      if (name.includes("target")) return 1.00;
      if (name.includes("walmart") || name.includes("aldi")) return 0.80;
      if (name.includes("albertsons")) return 1.08;
      if (name.includes("99") || name.includes("dollar")) return 0.75;
      // Default for unknown stores
      return 1.0 + (Math.random() * 0.3 - 0.15); // Random variation
    };

    // Get base price for an item (from API or mock data)
    const getBasePrice = (productId: string): number => {
      const pricing = productPricing.find(p => p.productId === productId);
      if (pricing && pricing.cheapestPrice > 0) {
        return pricing.cheapestPrice;
      }
      // Fallback to mock data average
      const prices = PRICES.filter(p => p.productId === productId);
      if (prices.length > 0) {
        const avg = prices.reduce((sum, p) => sum + p.price, 0) / prices.length;
        return avg;
      }
      return 4.99; // Default fallback
    };

    // Get price for a specific item at a specific store
    const getPriceAtStore = (productId: string, store: StoreWithDistance): number => {
      const basePrice = getBasePrice(productId);
      const multiplier = getStoreMultiplier(store.name);
      // Add slight random variation per store-item combo for realism
      const variation = 1 + ((productId.charCodeAt(1) + store.name.charCodeAt(0)) % 10 - 5) / 100;
      return Number((basePrice * multiplier * variation).toFixed(2));
    };

    if (mode === "cheapest") {
      // Find the cheapest store for each item among the closest stores
      const closestStores = storesWithDistances.slice(0, 3);
      
      // Map to track which store has the cheapest price for each item
      const stopsMap = new Map<string, { store: StoreWithDistance, items: Product[], cost: number }>();
      let totalCost = 0;
      let maxCost = 0;
      
      items.forEach(item => {
        // Find cheapest price among the closest stores
        let cheapestStore = closestStores[0];
        let cheapestPrice = getPriceAtStore(item.id, closestStores[0]);
        let maxPrice = cheapestPrice;
        
        closestStores.forEach(store => {
          const price = getPriceAtStore(item.id, store);
          if (price < cheapestPrice) {
            cheapestPrice = price;
            cheapestStore = store;
          }
          if (price > maxPrice) {
            maxPrice = price;
          }
        });
        
        totalCost += cheapestPrice;
        maxCost += maxPrice;
        
        // Add item to the cheapest store's stop
        const storeKey = cheapestStore.id;
        if (!stopsMap.has(storeKey)) {
          stopsMap.set(storeKey, { store: cheapestStore, items: [], cost: 0 });
        }
        const stop = stopsMap.get(storeKey)!;
        stop.items.push(item);
        stop.cost += cheapestPrice;
      });
      
      // Convert map to array and round costs
      const stops = Array.from(stopsMap.values()).map(stop => ({
        ...stop,
        cost: Number(stop.cost.toFixed(2))
      }));
      
      const totalDriveTime = stops.reduce((sum, stop) => sum + (stop.store.durationValue / 60), 0);
      const shoppingTime = stops.length * 15;

      return {
        type: "cheapest",
        totalCost: Number(totalCost.toFixed(2)),
        totalTime: Math.round(totalDriveTime + shoppingTime),
        savings: Number((maxCost - totalCost).toFixed(2)),
        stops
      };
    } else {
      // For fastest mode, pick the closest store and buy all items there at THAT store's prices
      const bestStore = storesWithDistances[0];
      
      let totalCost = 0;
      let cheapestPossible = 0;
      
      // Calculate total cost at this specific store
      items.forEach(item => {
        const priceAtStore = getPriceAtStore(item.id, bestStore);
        totalCost += priceAtStore;
        
        // Also calculate what the cheapest option would be (for savings comparison)
        const basePrice = getBasePrice(item.id);
        cheapestPossible += basePrice * 0.80; // Assume cheapest store has 20% discount
      });
      
      const driveTime = (bestStore.durationValue / 60) * 2;
      const shoppingTime = items.length * 2;

      return {
        type: "fastest",
        totalCost: Number(totalCost.toFixed(2)),
        totalTime: Math.round(driveTime + shoppingTime),
        savings: Number((totalCost - cheapestPossible).toFixed(2)), // Shows how much more expensive vs cheapest
        stops: [{
          store: bestStore,
          items: [...items],
          cost: Number(totalCost.toFixed(2))
        }]
      };
    }
  }, [items, mode, storesWithDistances, productPricing]);

  if (items.length === 0) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-[60vh] text-center px-6">
          <div className="bg-secondary/50 p-4 rounded-full mb-4">
            <ShoppingCart size={32} className="text-muted-foreground" />
          </div>
          <h2 className="text-xl font-bold mb-2">Your list is empty</h2>
          <p className="text-muted-foreground mb-6">Add items to your list to generate an optimal shopping route.</p>
          <Link href="/list">
            <Button>Go to List Builder</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex justify-between items-start mb-4">
        <h1 className="text-2xl font-bold">Route Planner</h1>
        {!latitude && !longitude && (
          <Link href="/profile">
            <Button variant="outline" size="sm" className="gap-2">
              <MapPin size={14} /> Set Location
            </Button>
          </Link>
        )}
      </div>
      
      {isLoadingDistances && (
        <div className="mb-4 p-3 bg-secondary/30 rounded-lg border border-border flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span className="text-sm text-muted-foreground">Calculating distances from your location...</span>
        </div>
      )}

      {latitude && longitude && (
        <div className="mb-4 p-3 bg-primary/10 rounded-lg border border-primary/20">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2 flex-1 min-w-0">
              <MapPin className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">Starting from</p>
                <p className="text-xs text-muted-foreground truncate">{address || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`}</p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleRefreshStores}
              disabled={isLoadingDistances}
              data-testid="button-refresh-stores"
            >
              Refresh
            </Button>
          </div>
        </div>
      )}
      
      <Tabs defaultValue="cheapest" className="w-full mb-6" onValueChange={(v) => setMode(v as any)}>
        <TabsList className="grid w-full grid-cols-2 bg-secondary/50">
          <TabsTrigger value="cheapest" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <DollarSign size={16} className="mr-2" /> Cheapest (${route.type === "cheapest" ? route.totalCost : "..."})
          </TabsTrigger>
          <TabsTrigger value="fastest" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">
            <Clock size={16} className="mr-2" /> Fastest ({route.type === "fastest" ? route.totalTime : "..."}m)
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="bg-card border border-border rounded-xl p-5 shadow-sm mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
             <h2 className="text-lg font-bold flex items-center gap-2">
               {mode === "cheapest" ? "Best Value Route" : "Quickest Route"}
               <Badge variant={mode === "cheapest" ? "default" : "secondary"} className="capitalize">
                 {mode}
               </Badge>
             </h2>
             <p className="text-sm text-muted-foreground mt-1">
               {route.stops.length} Stops • {route.totalTime} min est.
             </p>
          </div>
          <div className="text-right">
            <span className="block text-2xl font-mono font-bold text-primary">
              ${route.totalCost.toFixed(2)}
            </span>
            <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded-full">
              Save ${route.savings.toFixed(2)}
            </span>
            <div className="flex items-center gap-1 mt-1 text-[10px] text-muted-foreground" title="Pricing data source">
              <Info size={10} />
              <span>Prices: {isLoadingPrices ? 'Loading...' : pricingSource === 'mock' ? 'Estimated' : pricingSource === 'open_prices' ? 'Open Prices' : pricingSource === 'instacart' ? 'Instacart' : 'Estimated'}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-2 mb-4">
          <Button 
            onClick={handleStartNavigation}
            className="flex-1 gap-2 shadow-sm" 
            data-testid="button-start-navigation"
          >
            <Navigation size={16} /> Start Navigation
          </Button>
        </div>
        
        {/* Travel Mode Toggle */}
        <div className="flex gap-2 p-1 bg-secondary/50 rounded-lg">
          <Button 
            variant={travelMode === "driving" ? "default" : "ghost"}
            size="sm"
            className="flex-1 gap-2"
            onClick={() => setTravelMode("driving")}
            data-testid="button-travel-driving"
          >
            <Car size={16} /> Driving
          </Button>
          <Button 
            variant={travelMode === "transit" ? "default" : "ghost"}
            size="sm"
            className="flex-1 gap-2"
            onClick={() => setTravelMode("transit")}
            data-testid="button-travel-transit"
          >
            <Train size={16} /> Public Transit
          </Button>
        </div>
      </div>

      {/* Transit Route Details */}
      {travelMode === "transit" && (
        <div className="bg-card border border-border rounded-xl p-4 shadow-sm mb-6">
          <h3 className="font-bold mb-3 flex items-center gap-2">
            <Train size={18} className="text-primary" />
            Public Transit Options
          </h3>
          
          {isLoadingTransit && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm">Finding transit routes...</span>
            </div>
          )}
          
          {transitError && (
            <div className="text-sm text-muted-foreground bg-secondary/30 p-3 rounded-lg">
              {transitError}
            </div>
          )}
          
          {/* Driving comparison */}
          {!isLoadingTransit && drivingComparison && (
            <div className="flex items-center gap-2 p-2 bg-blue-50 rounded-lg mb-3 text-sm">
              <Car size={14} className="text-blue-600" />
              <span className="text-blue-800">
                Driving: {drivingComparison.duration} ({drivingComparison.distance})
              </span>
            </div>
          )}
          
          {!isLoadingTransit && !transitError && transitRoutes.length > 0 && (
            <div className="space-y-4">
              {transitRoutes.slice(0, 3).map((route, index) => {
                // Calculate total walking time from walking steps
                const walkingMinutes = route.walkingSteps?.reduce((total, step) => {
                  const match = step.duration.match(/(\d+)\s*min/);
                  return total + (match ? parseInt(match[1]) : 0);
                }, 0) || 0;
                
                return (
                  <div key={index} className="border border-border rounded-lg p-3 bg-secondary/20">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="font-medium">{route.departureTime} - {route.arrivalTime}</span>
                        <p className="text-sm text-muted-foreground">{route.duration} • {route.distance}</p>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {route.numTransfers === 0 ? "Direct" : `${route.numTransfers} transfer${route.numTransfers > 1 ? 's' : ''}`}
                      </Badge>
                    </div>
                    
                    {/* Transit Steps */}
                    <div className="space-y-2 mt-3">
                      {route.transitSteps.map((step, stepIndex) => (
                        <div key={stepIndex} className="flex items-start gap-2 text-sm">
                          <div className="flex-shrink-0 mt-0.5">
                            {step.vehicleType === "BUS" ? (
                              <Bus size={14} className="text-blue-600" />
                            ) : step.vehicleType === "SUBWAY" || step.vehicleType === "RAIL" ? (
                              <Train size={14} className="text-purple-600" />
                            ) : (
                              <Train size={14} className="text-green-600" />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary" className="text-xs font-mono px-1.5">
                                {step.line}
                              </Badge>
                              <span className="text-xs text-muted-foreground">{step.headsign}</span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {step.departureStop} → {step.arrivalStop} ({step.numStops} stops, {step.duration})
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    {walkingMinutes > 0 && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-2 pt-2 border-t border-border">
                        <Footprints size={12} />
                        <span>~{walkingMinutes} min walking total</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
          
          {!isLoadingTransit && !transitError && transitRoutes.length === 0 && storesWithDistances.length > 0 && (
            <div className="text-sm text-muted-foreground">
              Transit information will appear here once routes are calculated.
            </div>
          )}
        </div>
      )}

      <div className="relative pl-4 border-l-2 border-dashed border-border space-y-8 ml-3">
        <div className="relative">
          <div className="absolute -left-[21px] top-0 h-3 w-3 rounded-full bg-muted-foreground ring-4 ring-background" />
          <div className="mb-2">
            <p className="text-sm font-medium text-muted-foreground">Start from Current Location</p>
          </div>
        </div>

        {route.stops.map((stop, index) => (
          <div key={index} className="relative">
            <div className={`absolute -left-[25px] top-6 h-5 w-5 rounded-full border-2 border-white ring-2 ${index === route.stops.length - 1 ? 'bg-red-500 ring-red-100' : 'bg-primary ring-green-100'} flex items-center justify-center z-10`}>
              <span className="text-[10px] font-bold text-white">{index + 1}</span>
            </div>
            
            <div className="bg-card border border-border rounded-lg p-4 shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className={`font-bold ${stop.store.color}`}>{stop.store.name}</h3>
                  <p className="text-xs text-muted-foreground">{stop.store.address}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono text-muted-foreground block">{stop.store.distanceText}</span>
                  <span className="text-[10px] text-muted-foreground">{stop.store.durationText}</span>
                </div>
              </div>
            </div>
            
            <div className="mt-3 ml-4">
              <div className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider flex justify-between">
                <span>Buy here ({stop.items.length} items)</span>
                <span>${stop.cost.toFixed(2)}</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {stop.items.map(item => (
                  <div key={item.id} className="flex flex-col gap-1">
                    <div className="aspect-square bg-white rounded-md border border-border p-1 shadow-sm" title={item.name}>
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover rounded-sm" />
                    </div>
                    <span className="text-[10px] font-medium text-center leading-tight line-clamp-2 text-muted-foreground">
                      {item.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}

        <div className="relative pt-4">
          <div className="absolute -left-[21px] top-5 h-3 w-3 rounded-full bg-foreground ring-4 ring-background" />
          <div className="">
            <p className="text-sm font-medium text-foreground">Home</p>
            <p className="text-xs text-muted-foreground">Trip Complete</p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
