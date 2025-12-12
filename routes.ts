import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserLocationSchema } from "@shared/schema";
import { z } from "zod";

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Geocode an address to lat/lng
  app.post("/api/geocode", async (req, res) => {
    try {
      const { address } = req.body;
      
      if (!address) {
        return res.status(400).json({ error: "Address is required" });
      }

      const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${GOOGLE_MAPS_API_KEY}`;
      const response = await fetch(url);
      const data = await response.json();

      if (data.status === "OK" && data.results.length > 0) {
        const location = data.results[0].geometry.location;
        const formattedAddress = data.results[0].formatted_address;
        
        res.json({
          latitude: location.lat.toString(),
          longitude: location.lng.toString(),
          address: formattedAddress
        });
      } else {
        res.status(404).json({ error: "Location not found" });
      }
    } catch (error) {
      console.error("Geocode error:", error);
      res.status(500).json({ error: "Failed to geocode address" });
    }
  });

  // Get user's current location (save/update)
  app.get("/api/user-location/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const location = await storage.getUserLocation(userId);
      
      if (!location) {
        return res.status(404).json({ error: "Location not found" });
      }
      
      res.json(location);
    } catch (error) {
      console.error("Get user location error:", error);
      res.status(500).json({ error: "Failed to get user location" });
    }
  });

  // Save user location
  app.post("/api/user-location", async (req, res) => {
    try {
      const validatedData = insertUserLocationSchema.parse(req.body);
      const location = await storage.saveUserLocation(validatedData);
      res.json(location);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      console.error("Save user location error:", error);
      res.status(500).json({ error: "Failed to save user location" });
    }
  });

  // Update user location
  app.patch("/api/user-location/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { latitude, longitude, address } = req.body;
      
      if (!latitude || !longitude) {
        return res.status(400).json({ error: "Latitude and longitude are required" });
      }
      
      const location = await storage.updateUserLocation(id, latitude, longitude, address);
      
      if (!location) {
        return res.status(404).json({ error: "Location not found" });
      }
      
      res.json(location);
    } catch (error) {
      console.error("Update user location error:", error);
      res.status(500).json({ error: "Failed to update user location" });
    }
  });

  // Calculate distances between user location and store addresses
  app.post("/api/calculate-distances", async (req, res) => {
    try {
      const { origin, destinations } = req.body;
      
      if (!origin || !destinations || !Array.isArray(destinations)) {
        return res.status(400).json({ error: "Origin and destinations array are required" });
      }

      // Format: origins and destinations as lat,lng
      const originsParam = `${origin.lat},${origin.lng}`;
      const destinationsParam = destinations.map((d: any) => `${d.lat},${d.lng}`).join('|');

      const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${originsParam}&destinations=${encodeURIComponent(destinationsParam)}&key=${GOOGLE_MAPS_API_KEY}&units=imperial`;
      
      const response = await fetch(url);
      const data = await response.json();

      if (data.status === "OK") {
        const distances = data.rows[0].elements.map((element: any, index: number) => ({
          storeId: destinations[index].storeId,
          address: destinations[index].address,
          distance: element.distance?.text || "N/A",
          distanceValue: element.distance?.value || 0, // in meters
          duration: element.duration?.text || "N/A",
          durationValue: element.duration?.value || 0, // in seconds
        }));
        
        res.json({ distances });
      } else {
        res.status(500).json({ error: "Failed to calculate distances" });
      }
    } catch (error) {
      console.error("Calculate distances error:", error);
      res.status(500).json({ error: "Failed to calculate distances" });
    }
  });

  // Optimize route for multiple stores
  app.post("/api/optimize-route", async (req, res) => {
    try {
      const { origin, waypoints } = req.body;
      
      if (!origin || !waypoints || !Array.isArray(waypoints) || waypoints.length === 0) {
        return res.status(400).json({ error: "Origin and waypoints array are required" });
      }

      // Use Directions API with waypoint optimization
      const waypointsParam = waypoints.map((wp: any) => `${wp.lat},${wp.lng}`).join('|');
      const originParam = `${origin.lat},${origin.lng}`;

      const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${originParam}&destination=${originParam}&waypoints=optimize:true|${encodeURIComponent(waypointsParam)}&key=${GOOGLE_MAPS_API_KEY}`;
      
      const response = await fetch(url);
      const data = await response.json();

      if (data.status === "OK" && data.routes.length > 0) {
        const route = data.routes[0];
        const optimizedOrder = route.waypoint_order || [];
        
        // Map optimized order back to store data
        const optimizedStores = optimizedOrder.map((index: number) => waypoints[index]);
        
        res.json({
          optimizedStores,
          totalDistance: route.legs.reduce((sum: number, leg: any) => sum + (leg.distance?.value || 0), 0),
          totalDuration: route.legs.reduce((sum: number, leg: any) => sum + (leg.duration?.value || 0), 0),
          overviewPolyline: route.overview_polyline?.points || "",
        });
      } else {
        res.status(500).json({ error: "Failed to optimize route" });
      }
    } catch (error) {
      console.error("Optimize route error:", error);
      res.status(500).json({ error: "Failed to optimize route" });
    }
  });

  // Find nearby grocery stores using Google Places API
  app.post("/api/nearby-stores", async (req, res) => {
    try {
      const { latitude, longitude, radius } = req.body;
      
      console.log("Nearby stores request - received coordinates:", { latitude, longitude, radius });
      
      if (!latitude || !longitude) {
        return res.status(400).json({ error: "Latitude and longitude are required" });
      }

      const searchRadius = radius || 5000; // Default 5km

      // Use Places API to find nearby grocery stores
      // Note: type=supermarket is the valid type, not grocery_or_supermarket
      const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${latitude},${longitude}&radius=${searchRadius}&type=supermarket&key=${GOOGLE_MAPS_API_KEY}`;
      console.log("Places API URL:", url.replace(GOOGLE_MAPS_API_KEY || "", "***KEY***"));
      console.log("API Response status will be logged below:");
      
      const response = await fetch(url);
      const data = await response.json();

      console.log("Places API response status:", data.status, "- Found", data.results?.length || 0, "results");

      if (data.status === "OK" && data.results.length > 0) {
        const stores = data.results
          .slice(0, 8)
          .map((place: any) => ({
            id: place.place_id,
            name: place.name,
            address: place.vicinity || "",
            latitude: place.geometry.location.lat,
            longitude: place.geometry.location.lng,
            reliabilityScore: Math.min(100, Math.round((place.rating || 4) / 5 * 100)),
            distance: "Calculating...",
          }));

        const destinationsParam = stores
          .map((s: any) => `${s.latitude},${s.longitude}`)
          .join("|");

        const distanceUrl = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${latitude},${longitude}&destinations=${encodeURIComponent(destinationsParam)}&key=${GOOGLE_MAPS_API_KEY}&units=imperial`;
        
        const distanceResponse = await fetch(distanceUrl);
        const distanceData = await distanceResponse.json();

        if (distanceData.status === "OK") {
          const distances = distanceData.rows[0].elements;
          stores.forEach((store: any, index: number) => {
            if (distances[index] && distances[index].status === "OK") {
              store.distance = distances[index].distance.text;
              store.distanceValue = distances[index].distance.value;
              store.duration = distances[index].duration.text;
            }
          });

          stores.sort((a: any, b: any) => (a.distanceValue || 0) - (b.distanceValue || 0));

          res.json({ stores });
        } else {
          res.json({ stores });
        }
      } else {
        res.status(404).json({ error: "No stores found nearby" });
      }
    } catch (error) {
      console.error("Nearby stores error:", error);
      res.status(500).json({ error: "Failed to find nearby stores" });
    }
  });

  // Get transit directions between two points
  app.post("/api/transit-directions", async (req, res) => {
    try {
      const { origin, destination, departureTime } = req.body;
      
      if (!origin || !destination) {
        return res.status(400).json({ error: "Origin and destination are required" });
      }
      
      const originStr = typeof origin === 'string' ? origin : `${origin.lat},${origin.lng}`;
      const destStr = typeof destination === 'string' ? destination : `${destination.lat},${destination.lng}`;
      
      // Get transit directions
      const transitUrl = `https://maps.googleapis.com/maps/api/directions/json?origin=${encodeURIComponent(originStr)}&destination=${encodeURIComponent(destStr)}&mode=transit&departure_time=${departureTime || 'now'}&alternatives=true&key=${GOOGLE_MAPS_API_KEY}`;
      
      const transitResponse = await fetch(transitUrl);
      const transitData = await transitResponse.json();
      
      // Also get driving directions for comparison
      const drivingUrl = `https://maps.googleapis.com/maps/api/directions/json?origin=${encodeURIComponent(originStr)}&destination=${encodeURIComponent(destStr)}&mode=driving&key=${GOOGLE_MAPS_API_KEY}`;
      
      const drivingResponse = await fetch(drivingUrl);
      const drivingData = await drivingResponse.json();
      
      const results: any = {
        transit: null,
        driving: null
      };
      
      // Process transit routes
      if (transitData.status === "OK" && transitData.routes.length > 0) {
        results.transit = transitData.routes.map((route: any) => {
          const leg = route.legs[0];
          
          // Extract transit details from steps
          const transitSteps = leg.steps
            .filter((step: any) => step.travel_mode === "TRANSIT")
            .map((step: any) => ({
              line: step.transit_details?.line?.short_name || step.transit_details?.line?.name || "Transit",
              vehicleType: step.transit_details?.line?.vehicle?.type || "BUS",
              vehicleIcon: step.transit_details?.line?.vehicle?.icon || null,
              departureStop: step.transit_details?.departure_stop?.name || "",
              arrivalStop: step.transit_details?.arrival_stop?.name || "",
              departureTime: step.transit_details?.departure_time?.text || "",
              arrivalTime: step.transit_details?.arrival_time?.text || "",
              numStops: step.transit_details?.num_stops || 0,
              duration: step.duration?.text || "",
              headsign: step.transit_details?.headsign || ""
            }));
          
          const walkingSteps = leg.steps
            .filter((step: any) => step.travel_mode === "WALKING")
            .map((step: any) => ({
              duration: step.duration?.text || "",
              distance: step.distance?.text || "",
              instructions: step.html_instructions?.replace(/<[^>]*>/g, '') || ""
            }));
          
          return {
            duration: leg.duration?.text || "",
            durationValue: leg.duration?.value || 0,
            distance: leg.distance?.text || "",
            departureTime: leg.departure_time?.text || "",
            arrivalTime: leg.arrival_time?.text || "",
            startAddress: leg.start_address || "",
            endAddress: leg.end_address || "",
            transitSteps,
            walkingSteps,
            totalWalkingTime: walkingSteps.reduce((sum: number, step: any) => {
              const mins = parseInt(step.duration) || 0;
              return sum + mins;
            }, 0),
            numTransfers: Math.max(0, transitSteps.length - 1),
            polyline: route.overview_polyline?.points || ""
          };
        });
      }
      
      // Process driving route
      if (drivingData.status === "OK" && drivingData.routes.length > 0) {
        const leg = drivingData.routes[0].legs[0];
        results.driving = {
          duration: leg.duration?.text || "",
          durationValue: leg.duration?.value || 0,
          distance: leg.distance?.text || "",
          startAddress: leg.start_address || "",
          endAddress: leg.end_address || "",
          polyline: drivingData.routes[0].overview_polyline?.points || ""
        };
      }
      
      res.json(results);
    } catch (error) {
      console.error("Transit directions error:", error);
      res.status(500).json({ error: "Failed to get transit directions" });
    }
  });

  // ==========================================
  // PRICING APIs - Open Food Facts Open Prices
  // ==========================================

  // Search for product prices from Open Prices API
  app.get("/api/prices/search", async (req, res) => {
    try {
      const { product_name, location_id, page, size } = req.query;
      
      const params = new URLSearchParams();
      if (product_name) params.append("product__product_name__contains", product_name as string);
      if (location_id) params.append("location_id", location_id as string);
      params.append("page", (page as string) || "1");
      params.append("size", (size as string) || "20");
      
      const url = `https://prices.openfoodfacts.org/api/v1/prices?${params.toString()}`;
      const response = await fetch(url, {
        headers: { "User-Agent": "GoodGrocer/1.0 (grocery-app)" }
      });
      
      if (!response.ok) {
        throw new Error(`Open Prices API error: ${response.status}`);
      }
      
      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("Price search error:", error);
      res.status(500).json({ error: "Failed to search prices" });
    }
  });

  // Get prices for a specific product by barcode
  app.get("/api/prices/product/:barcode", async (req, res) => {
    try {
      const { barcode } = req.params;
      
      const url = `https://prices.openfoodfacts.org/api/v1/prices?product_code=${barcode}&order_by=-date&size=50`;
      const response = await fetch(url, {
        headers: { "User-Agent": "GoodGrocer/1.0 (grocery-app)" }
      });
      
      if (!response.ok) {
        throw new Error(`Open Prices API error: ${response.status}`);
      }
      
      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("Product price error:", error);
      res.status(500).json({ error: "Failed to get product prices" });
    }
  });

  // Search store locations from Open Prices
  app.get("/api/prices/locations", async (req, res) => {
    try {
      const { page, size } = req.query;
      
      const params = new URLSearchParams();
      params.append("page", (page as string) || "1");
      params.append("size", (size as string) || "50");
      
      const url = `https://prices.openfoodfacts.org/api/v1/locations?${params.toString()}`;
      const response = await fetch(url, {
        headers: { "User-Agent": "GoodGrocer/1.0 (grocery-app)" }
      });
      
      if (!response.ok) {
        throw new Error(`Open Prices API error: ${response.status}`);
      }
      
      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("Location search error:", error);
      res.status(500).json({ error: "Failed to search locations" });
    }
  });

  // ==========================================
  // PRODUCT APIs - Open Food Facts
  // ==========================================

  // Search products by name
  app.get("/api/products/search", async (req, res) => {
    try {
      const { query, page, page_size } = req.query;
      
      if (!query) {
        return res.status(400).json({ error: "Search query is required" });
      }
      
      const params = new URLSearchParams();
      params.append("search_terms", query as string);
      params.append("page", (page as string) || "1");
      params.append("page_size", (page_size as string) || "20");
      params.append("json", "1");
      
      const url = `https://world.openfoodfacts.org/cgi/search.pl?${params.toString()}`;
      const response = await fetch(url, {
        headers: { "User-Agent": "GoodGrocer/1.0 (grocery-app)" }
      });
      
      if (!response.ok) {
        throw new Error(`Open Food Facts API error: ${response.status}`);
      }
      
      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("Product search error:", error);
      res.status(500).json({ error: "Failed to search products" });
    }
  });

  // Get product by barcode
  app.get("/api/products/:barcode", async (req, res) => {
    try {
      const { barcode } = req.params;
      
      const url = `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`;
      const response = await fetch(url, {
        headers: { "User-Agent": "GoodGrocer/1.0 (grocery-app)" }
      });
      
      if (!response.ok) {
        throw new Error(`Open Food Facts API error: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.status === 0) {
        return res.status(404).json({ error: "Product not found" });
      }
      
      res.json(data.product);
    } catch (error) {
      console.error("Product lookup error:", error);
      res.status(500).json({ error: "Failed to get product" });
    }
  });

  // ==========================================
  // INSTACART API - Prepared Structure
  // (Requires Partner API access - apply at instacart.com/company/business/developers)
  // ==========================================

  // Instacart product search (requires API key)
  app.get("/api/instacart/products", async (req, res) => {
    const INSTACART_API_KEY = process.env.INSTACART_API_KEY;
    
    if (!INSTACART_API_KEY) {
      return res.status(503).json({ 
        error: "Instacart API not configured",
        message: "Apply for Instacart Developer Platform Partner API access at https://www.instacart.com/company/business/developers",
        fallback: "Using Open Food Facts pricing data"
      });
    }
    
    try {
      const { query, postal_code } = req.query;
      
      // Note: This is the expected endpoint structure based on Instacart IDP docs
      // Actual implementation will depend on Partner API access
      const url = `https://connect.instacart.com/idp/v1/products/search`;
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${INSTACART_API_KEY}`,
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          query,
          postal_code,
          limit: 20
        })
      });
      
      if (!response.ok) {
        throw new Error(`Instacart API error: ${response.status}`);
      }
      
      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("Instacart product search error:", error);
      res.status(500).json({ error: "Failed to search Instacart products" });
    }
  });

  // Instacart store availability and pricing
  app.get("/api/instacart/stores", async (req, res) => {
    const INSTACART_API_KEY = process.env.INSTACART_API_KEY;
    
    if (!INSTACART_API_KEY) {
      return res.status(503).json({ 
        error: "Instacart API not configured",
        message: "Apply for Instacart Developer Platform Partner API access",
        fallback: "Using Google Places for store discovery"
      });
    }
    
    try {
      const { latitude, longitude, radius } = req.query;
      
      // Note: This is the expected endpoint structure based on Instacart IDP docs
      const url = `https://connect.instacart.com/idp/v1/retailers/nearby`;
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${INSTACART_API_KEY}`,
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          latitude: parseFloat(latitude as string),
          longitude: parseFloat(longitude as string),
          radius_miles: parseFloat(radius as string) || 10
        })
      });
      
      if (!response.ok) {
        throw new Error(`Instacart API error: ${response.status}`);
      }
      
      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("Instacart stores error:", error);
      res.status(500).json({ error: "Failed to get Instacart stores" });
    }
  });

  // Combined pricing endpoint - orchestrates barcode lookup and price search
  app.post("/api/pricing/compare", async (req, res) => {
    try {
      const { products, latitude, longitude, countryCode = 'US' } = req.body;
      
      if (!products || !Array.isArray(products) || products.length === 0) {
        return res.status(400).json({ error: "Products array is required" });
      }
      
      // Currency conversion rates (approximate, for display purposes)
      const currencyToUSD: Record<string, number> = {
        'USD': 1,
        'EUR': 1.08,
        'GBP': 1.27,
        'CAD': 0.74,
        'AUD': 0.65,
        'MXN': 0.058,
        'NOK': 0.09,  // Norwegian Krone
        'SEK': 0.095, // Swedish Krona
        'DKK': 0.145, // Danish Krone
        'CHF': 1.13,  // Swiss Franc
        'PLN': 0.25,  // Polish Zloty
        'CZK': 0.043, // Czech Koruna
        'HUF': 0.0027, // Hungarian Forint
        'RON': 0.22,  // Romanian Leu
        'BGN': 0.55,  // Bulgarian Lev
        'HRK': 0.14,  // Croatian Kuna
        'RUB': 0.011, // Russian Ruble
        'TRY': 0.029, // Turkish Lira
        'BRL': 0.17,  // Brazilian Real
        'INR': 0.012, // Indian Rupee
        'JPY': 0.0067, // Japanese Yen
        'CNY': 0.14,  // Chinese Yuan
        'KRW': 0.00075, // South Korean Won
        'NZD': 0.60,  // New Zealand Dollar
        'SGD': 0.74,  // Singapore Dollar
        'HKD': 0.13,  // Hong Kong Dollar
        'ZAR': 0.055  // South African Rand
      };
      
      // Reasonable price ranges for grocery items (in USD)
      const reasonablePriceRange = { min: 0.50, max: 50 };
      
      const results: any[] = [];
      
      for (const product of products) {
        let foundPrices: any[] = [];
        let priceSource = 'none';
        
        // Simplify product name for search
        const simplifiedName = (product.name || '')
          .toLowerCase()
          .replace(/organic|free range|premium|fresh|natural|whole|large|white/gi, '')
          .trim()
          .split(' ')
          .filter((w: string) => w.length > 2)
          .slice(0, 2)
          .join(' ');
        
        try {
          // Step 1: Search Open Food Facts for matching product barcodes (prioritize US products)
          const searchUrl = `https://us.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(simplifiedName)}&page_size=10&json=1`;
          const searchResponse = await fetch(searchUrl, {
            headers: { "User-Agent": "GoodGrocer/1.0 (grocery-app)" }
          });
          
          if (searchResponse.ok) {
            const searchData = await searchResponse.json();
            const candidateProducts = searchData.products || [];
            
            // Step 2: Try to get prices for each candidate barcode, filter for US locations
            for (const candidate of candidateProducts.slice(0, 5)) {
              if (candidate.code && foundPrices.length === 0) {
                const priceUrl = `https://prices.openfoodfacts.org/api/v1/prices?product_code=${candidate.code}&order_by=-date&size=20`;
                const priceResponse = await fetch(priceUrl, {
                  headers: { "User-Agent": "GoodGrocer/1.0 (grocery-app)" }
                });
                
                if (priceResponse.ok) {
                  const priceData = await priceResponse.json();
                  
                  if (priceData.items && priceData.items.length > 0) {
                    // Filter for US locations and USD currency first
                    let filteredPrices = priceData.items.filter((p: any) => {
                      const isUS = p.location?.osm_address_country_code?.toUpperCase() === 'US';
                      const isUSD = p.currency === 'USD';
                      return isUS || isUSD;
                    });
                    
                    // If no US prices, use all prices but convert currency
                    if (filteredPrices.length === 0) {
                      filteredPrices = priceData.items;
                    }
                    
                    if (filteredPrices.length > 0) {
                      const convertedPrices = filteredPrices.map((p: any) => {
                        const currency = p.currency || 'USD';
                        const conversionRate = currencyToUSD[currency];
                        
                        // Skip if we don't have a conversion rate for this currency
                        if (!conversionRate) return null;
                        
                        const priceInUSD = p.price * conversionRate;
                        
                        // Skip unreasonable prices after conversion
                        if (priceInUSD < reasonablePriceRange.min || priceInUSD > reasonablePriceRange.max) {
                          return null;
                        }
                        
                        // Get the best available store name
                        const storeName = p.location?.osm_name || 
                                         p.location?.osm_display_name?.split(',')[0] || 
                                         'Grocery Store';
                        
                        return {
                          price: Math.round(priceInUSD * 100) / 100,
                          originalPrice: p.price,
                          originalCurrency: currency,
                          store: storeName,
                          storeId: p.location?.osm_id || null,
                          city: p.location?.osm_address_city || null,
                          country: p.location?.osm_address_country_code || null,
                          date: p.date,
                          barcode: candidate.code,
                          source: 'open_prices',
                          isConverted: currency !== 'USD'
                        };
                      }).filter((p: any) => p !== null);
                      
                      if (convertedPrices.length > 0) {
                        foundPrices = convertedPrices.slice(0, 5);
                        priceSource = 'open_prices';
                        break;
                      }
                    }
                  }
                }
              }
            }
          }
          
          // Step 3: If no barcode prices found, try recent prices with name filter (US only)
          if (foundPrices.length === 0) {
            const recentUrl = `https://prices.openfoodfacts.org/api/v1/prices?page=1&size=100&order_by=-date&currency=USD`;
            const recentResponse = await fetch(recentUrl, {
              headers: { "User-Agent": "GoodGrocer/1.0 (grocery-app)" }
            });
            
            if (recentResponse.ok) {
              const recentData = await recentResponse.json();
              const keywords = simplifiedName.split(' ').filter((w: string) => w.length > 2);
              
              const matchingPrices = (recentData.items || []).filter((item: any) => {
                const itemName = (item.product?.product_name || '').toLowerCase();
                return keywords.some((kw: string) => itemName.includes(kw));
              });
              
              if (matchingPrices.length > 0) {
                const validPrices = matchingPrices
                  .filter((p: any) => p.price >= reasonablePriceRange.min && p.price <= reasonablePriceRange.max)
                  .slice(0, 5)
                  .map((p: any) => {
                    const storeName = p.location?.osm_name || 
                                     p.location?.osm_display_name?.split(',')[0] || 
                                     'Grocery Store';
                    return {
                      price: p.price,
                      originalPrice: p.price,
                      originalCurrency: 'USD',
                      store: storeName,
                      storeId: p.location?.osm_id || null,
                      city: p.location?.osm_address_city || null,
                      country: p.location?.osm_address_country_code || null,
                      date: p.date,
                      source: 'open_prices',
                      isConverted: false
                    };
                  });
                
                if (validPrices.length > 0) {
                  foundPrices = validPrices;
                  priceSource = 'open_prices_name_match';
                }
              }
            }
          }
        } catch (err) {
          console.error(`Error fetching price for ${product.name}:`, err);
        }
        
        results.push({
          productId: product.id,
          productName: product.name,
          prices: foundPrices,
          estimatedPrice: foundPrices.length > 0 
            ? Math.round((foundPrices.reduce((sum: number, p: any) => sum + (p.price || 0), 0) / foundPrices.length) * 100) / 100
            : null,
          source: priceSource
        });
      }
      
      const pricedCount = results.filter(r => r.prices.length > 0).length;
      
      res.json({ 
        results,
        meta: {
          totalProducts: products.length,
          pricedProducts: pricedCount,
          source: pricedCount > 0 ? 'open_food_facts_open_prices' : 'no_matches',
          note: pricedCount > 0 
            ? 'Prices are crowdsourced from Open Prices (converted to USD where applicable). Prices may vary by location.'
            : 'No matching prices found. Using estimated prices. Apply for Instacart Partner API for real-time pricing.'
        }
      });
    } catch (error) {
      console.error("Price comparison error:", error);
      res.status(500).json({ error: "Failed to compare prices" });
    }
  });

  return httpServer;
}
