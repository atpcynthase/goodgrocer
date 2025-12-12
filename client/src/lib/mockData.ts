import milkImage from "@assets/stock_images/gallon_jug_of_white__b0aa9b81.jpg";
import eggsImage from "@assets/stock_images/free_range_eggs_cart_7683e65c.jpg";
import avocadoImage from "@assets/stock_images/fresh_avocados_e061b2d7.jpg";
import breadImage from "@assets/stock_images/sourdough_bread_loaf_b9b659bd.jpg";
import beefImage from "@assets/stock_images/ground_beef_package_c0a7ff67.jpg";
import pastaImage from "@assets/stock_images/spaghetti_pasta_box_d04ce60b.jpg";
import appleImage from "@assets/stock_images/red_apple_fruit_e05cf85f.jpg";
import bananaImage from "@assets/stock_images/banana_bunch_a08f89e0.jpg";
import carrotImage from "@assets/stock_images/fresh_carrots_e0d8dc14.jpg";
import cheeseImage from "@assets/stock_images/cheddar_cheese_block_c25d8d15.jpg";
import yogurtImage from "@assets/stock_images/strawberry_yogurt_cu_a3542b13.jpg";
import chipsImage from "@assets/stock_images/potato_chips_bag_5752d32c.jpg";
import colaImage from "@assets/stock_images/cola_can_b278984a.jpg";
import juiceImage from "@assets/stock_images/orange_juice_bottle_cac99689.jpg";
import coffeeImage from "@assets/stock_images/coffee_beans_bag_847bfc02.jpg";
import cerealImage from "@assets/stock_images/honey_nut_cereal_box_e106763f.jpg";

// New Conventional Images
import regMilkImage from "@assets/stock_images/regular_whole_milk_p_73ef2fe5.jpg";
import regEggsImage from "@assets/stock_images/carton_of_large_whit_9e77b256.jpg";
import regCarrotImage from "@assets/stock_images/bag_of_regular_carro_a822625c.jpg";
import regBrothImage from "@assets/stock_images/chicken_broth_carton_de3f3cd1.jpg";
import whiteBreadImage from "@assets/stock_images/loaf_of_white_sandwi_033aee83.jpg";

export type Product = {
  id: string;
  name: string;
  brand: string;
  image: string;
  category: string;
  size: string;
  nutrition?: {
    calories: number;
    protein: string;
    carbs: string;
    fat: string;
  };
};

export type Store = {
  id: string;
  name: string;
  address: string;
  color: string;
  reliabilityScore: number; // 0-100
  distance: string; // e.g. "0.5 mi"
  latitude?: number;
  longitude?: number;
};

export type Price = {
  productId: string;
  storeId: string;
  price: number;
  isDeal: boolean;
  dealDescription?: string;
};

export const PRODUCTS: Product[] = [
  // --- Original Items ---
  {
    id: "p1",
    name: "Organic Whole Milk",
    brand: "Horizon",
    image: milkImage,
    category: "Dairy",
    size: "1 Gallon",
    nutrition: { calories: 150, protein: "8g", carbs: "12g", fat: "8g" }
  },
  {
    id: "p2",
    name: "Free Range Eggs",
    brand: "Vital Farms",
    image: eggsImage,
    category: "Dairy",
    size: "12 ct",
    nutrition: { calories: 70, protein: "6g", carbs: "0g", fat: "5g" }
  },
  {
    id: "p3",
    name: "Avocados",
    brand: "Fresh",
    image: avocadoImage,
    category: "Produce",
    size: "Bag (4ct)",
    nutrition: { calories: 240, protein: "3g", carbs: "12g", fat: "22g" }
  },
  {
    id: "p4",
    name: "Sourdough Bread",
    brand: "Rusty's",
    image: breadImage,
    category: "Bakery",
    size: "24 oz",
    nutrition: { calories: 120, protein: "4g", carbs: "24g", fat: "1g" }
  },
  {
    id: "p5",
    name: "Ground Beef 80/20",
    brand: "Local Ranch",
    image: beefImage,
    category: "Meat",
    size: "1 lb",
    nutrition: { calories: 280, protein: "19g", carbs: "0g", fat: "22g" }
  },
  {
    id: "p6",
    name: "Spaghetti Pasta",
    brand: "Barilla",
    image: pastaImage,
    category: "Pantry",
    size: "16 oz",
    nutrition: { calories: 200, protein: "7g", carbs: "42g", fat: "1g" }
  },
  
  // --- New Fresh Produce ---
  {
    id: "p7",
    name: "Gala Apples",
    brand: "Fresh",
    image: appleImage,
    category: "Produce",
    size: "3 lb Bag",
    nutrition: { calories: 95, protein: "0g", carbs: "25g", fat: "0g" }
  },
  {
    id: "p8",
    name: "Bananas",
    brand: "Chiquita",
    image: bananaImage,
    category: "Produce",
    size: "1 Bunch",
    nutrition: { calories: 105, protein: "1g", carbs: "27g", fat: "0g" }
  },
  {
    id: "p9",
    name: "Organic Carrots",
    brand: "Bunny Luv",
    image: carrotImage,
    category: "Produce",
    size: "1 lb",
    nutrition: { calories: 25, protein: "0.5g", carbs: "6g", fat: "0g" }
  },
  
  // --- Dairy & Cheese ---
  {
    id: "p10",
    name: "Sharp Cheddar Block",
    brand: "Tillamook",
    image: cheeseImage,
    category: "Dairy",
    size: "8 oz",
    nutrition: { calories: 110, protein: "7g", carbs: "0g", fat: "9g" }
  },
  {
    id: "p11",
    name: "Strawberry Yogurt",
    brand: "Chobani",
    image: yogurtImage,
    category: "Dairy",
    size: "5.3 oz",
    nutrition: { calories: 120, protein: "12g", carbs: "15g", fat: "0g" }
  },
  {
    id: "p12",
    name: "Fromage Frais",
    brand: "Perly",
    image: "https://images.openfoodfacts.org/images/products/611/124/210/0992/front_fr.131.400.jpg",
    category: "Dairy",
    size: "4 pack",
    nutrition: { calories: 90, protein: "6g", carbs: "8g", fat: "3g" }
  },

  // --- Pantry & Snacks ---
  {
    id: "p13",
    name: "Classic Potato Chips",
    brand: "Lay's",
    image: chipsImage,
    category: "Snacks",
    size: "8 oz",
    nutrition: { calories: 160, protein: "2g", carbs: "15g", fat: "10g" }
  },
  {
    id: "p14",
    name: "Tonik Cocoa Wafers",
    brand: "Bimo",
    image: "https://images.openfoodfacts.org/images/products/611/103/100/5064/front_fr.56.400.jpg",
    category: "Snacks",
    size: "200g",
    nutrition: { calories: 140, protein: "2g", carbs: "18g", fat: "7g" }
  },
  {
    id: "p15",
    name: "Honey Nut Cereal",
    brand: "Cheerios",
    image: cerealImage,
    category: "Pantry",
    size: "10.8 oz",
    nutrition: { calories: 110, protein: "2g", carbs: "22g", fat: "1.5g" }
  },
  {
    id: "p16",
    name: "Organic Chicken Stock",
    brand: "Kallo",
    image: "https://images.openfoodfacts.org/images/products/501/366/511/2235/front_en.38.400.jpg",
    category: "Pantry",
    size: "6 cubes",
    nutrition: { calories: 15, protein: "0.5g", carbs: "2g", fat: "0.5g" }
  },
  {
    id: "p17",
    name: "White Ciabatta",
    brand: "Jason's",
    image: "https://images.openfoodfacts.org/images/products/502/512/500/0006/front_en.106.400.jpg",
    category: "Bakery",
    size: "500g",
    nutrition: { calories: 220, protein: "8g", carbs: "45g", fat: "1g" }
  },

  // --- Beverages ---
  {
    id: "p18",
    name: "Cola Soda",
    brand: "Coca-Cola",
    image: colaImage,
    category: "Beverages",
    size: "12 oz Can",
    nutrition: { calories: 140, protein: "0g", carbs: "39g", fat: "0g" }
  },
  {
    id: "p19",
    name: "Orange Juice",
    brand: "Tropicana",
    image: juiceImage,
    category: "Beverages",
    size: "52 oz",
    nutrition: { calories: 110, protein: "2g", carbs: "26g", fat: "0g" }
  },
  {
    id: "p20",
    name: "Whole Bean Coffee",
    brand: "Peet's",
    image: coffeeImage,
    category: "Beverages",
    size: "12 oz",
    nutrition: { calories: 5, protein: "0g", carbs: "0g", fat: "0g" }
  },

  // --- New Conventional / Lower Cost Items ---
  {
    id: "p21",
    name: "Whole Milk",
    brand: "Store Brand",
    image: regMilkImage,
    category: "Dairy",
    size: "1 Gallon",
    nutrition: { calories: 150, protein: "8g", carbs: "12g", fat: "8g" }
  },
  {
    id: "p22",
    name: "Large White Eggs",
    brand: "Store Brand",
    image: regEggsImage,
    category: "Dairy",
    size: "12 ct",
    nutrition: { calories: 70, protein: "6g", carbs: "0g", fat: "5g" }
  },
  {
    id: "p23",
    name: "Carrots",
    brand: "Farm Fresh",
    image: regCarrotImage,
    category: "Produce",
    size: "1 lb Bag",
    nutrition: { calories: 25, protein: "0.5g", carbs: "6g", fat: "0g" }
  },
  {
    id: "p24",
    name: "Chicken Broth",
    brand: "Swanson",
    image: regBrothImage,
    category: "Pantry",
    size: "32 oz",
    nutrition: { calories: 15, protein: "1g", carbs: "1g", fat: "0.5g" }
  },
  {
    id: "p25",
    name: "White Sandwich Bread",
    brand: "Wonder",
    image: whiteBreadImage,
    category: "Bakery",
    size: "20 oz",
    nutrition: { calories: 140, protein: "3g", carbs: "27g", fat: "1.5g" }
  }
];

export const STORES: Store[] = [
  {
    id: "s1",
    name: "Whole Foods Market",
    address: "214 3rd St",
    color: "text-green-700",
    reliabilityScore: 98,
    distance: "0.4 mi",
    latitude: 37.7749,
    longitude: -122.4194
  },
  {
    id: "s2",
    name: "Trader Joe's",
    address: "555 Fulton St",
    color: "text-red-700",
    reliabilityScore: 85,
    distance: "0.8 mi",
    latitude: 37.7850,
    longitude: -122.4100
  },
  {
    id: "s3",
    name: "Safeway",
    address: "2020 Market St",
    color: "text-blue-700",
    reliabilityScore: 92,
    distance: "1.2 mi",
    latitude: 37.7650,
    longitude: -122.4250
  },
  {
    id: "s4",
    name: "Ralphs",
    address: "1200 W Sunset Blvd",
    color: "text-orange-700",
    reliabilityScore: 90,
    distance: "2.1 mi",
    latitude: 37.7550,
    longitude: -122.4350
  },
  {
    id: "s5",
    name: "Smart & Final",
    address: "789 Figueroa St",
    color: "text-blue-900",
    reliabilityScore: 88,
    distance: "1.5 mi",
    latitude: 37.7900,
    longitude: -122.4000
  },
  {
    id: "s6",
    name: "Target Grocery",
    address: "3300 S Sepulveda",
    color: "text-red-600",
    reliabilityScore: 95,
    distance: "3.0 mi",
    latitude: 37.7450,
    longitude: -122.4450
  },
  {
    id: "s7",
    name: "Walmart Neighborhood",
    address: "1800 Hawthorne",
    color: "text-blue-500",
    reliabilityScore: 82,
    distance: "4.5 mi",
    latitude: 37.7300,
    longitude: -122.4550
  }
];

// Helper to generate consistent random prices
const generatePrices = () => {
  const prices: Price[] = [];
  
  PRODUCTS.forEach(product => {
    // Base price varies by product type roughly
    let basePrice = 4.99;
    if (product.category === "Produce") basePrice = 1.99;
    if (product.category === "Meat") basePrice = 8.99;
    if (product.category === "Snacks") basePrice = 3.99;
    if (product.category === "Beverages") basePrice = 2.49;
    if (product.category === "Pantry") basePrice = 3.49;
    if (product.category === "Bakery") basePrice = 3.99;
    if (product.category === "Dairy") basePrice = 4.49;

    // Adjust for Organic/Premium vs Regular
    const isOrganic = product.name.includes("Organic") || product.brand === "Vital Farms" || product.brand === "Tillamook";
    const isBudget = product.brand === "Store Brand" || product.brand === "Wonder" || product.name === "Carrots";

    if (isOrganic) basePrice *= 1.4;
    if (isBudget) basePrice *= 0.7;

    // Add price for each store with some variation
    STORES.forEach(store => {
      // Price multipliers based on store reputation
      let multiplier = 1.0;
      switch (store.id) {
        case "s1": multiplier = 1.35; break; // Whole Foods (Expensive)
        case "s2": multiplier = 0.95; break; // Trader Joe's (Good value)
        case "s3": multiplier = 1.10; break; // Safeway (Standard)
        case "s4": multiplier = 1.05; break; // Ralphs (Standard)
        case "s5": multiplier = 0.85; break; // Smart & Final (Bulk/Low)
        case "s6": multiplier = 1.00; break; // Target (Standard)
        case "s7": multiplier = 0.80; break; // Walmart (Low)
      }
      
      // Randomize slightly
      const variation = (Math.random() * 0.3) - 0.15; // +/- 15%
      const finalPrice = Math.max(0.99, basePrice * (multiplier + variation));
      
      // Random deals
      // Lower end stores have fewer "deals" but lower base prices
      // Standard grocery stores (Safeway, Ralphs) have more "Club Card" deals
      const dealProbability = ["s3", "s4"].includes(store.id) ? 0.4 : 0.15;
      const isDeal = Math.random() < dealProbability;
      
      const dealDesc = isDeal 
        ? (Math.random() > 0.5 ? "Save $0.50" : "Buy 2 Get 1") 
        : undefined;
      
      // Apply deal discount to price if deal exists
      const priceWithDeal = isDeal ? finalPrice * 0.9 : finalPrice;

      prices.push({
        productId: product.id,
        storeId: store.id,
        price: Number(priceWithDeal.toFixed(2)),
        isDeal,
        dealDescription: dealDesc
      });
    });
  });
  return prices;
};

export const PRICES: Price[] = generatePrices();

export type RoutePlan = {
  type: "cheapest" | "fastest" | "balanced";
  totalCost: number;
  totalTime: number; // minutes
  savings: number;
  stops: {
    store: Store;
    items: Product[];
    cost: number;
  }[];
};

// Helper to calculate route based on new data
const calculateCheapestRoute = (): RoutePlan => {
  // Simplified logic: Pick cheapest store for each item in a demo list
  // Demo list: Milk, Eggs, Bread, Pasta (Use regular items for demo if cheaper)
  const demoItems = [PRODUCTS[20], PRODUCTS[21], PRODUCTS[24], PRODUCTS[5]]; // Reg Milk, Reg Eggs, White Bread, Pasta
  
  // Group items by their cheapest store
  const stopsMap = new Map<string, { store: Store, items: Product[], cost: number }>();
  let totalCost = 0;
  let maxCost = 0;

  demoItems.forEach(item => {
    const itemPrices = PRICES.filter(p => p.productId === item.id);
    const cheapest = itemPrices.sort((a, b) => a.price - b.price)[0];
    const mostExpensive = itemPrices.sort((a, b) => b.price - a.price)[0];
    
    totalCost += cheapest.price;
    maxCost += mostExpensive.price;

    const store = STORES.find(s => s.id === cheapest.storeId)!;
    
    if (!stopsMap.has(store.id)) {
      stopsMap.set(store.id, { store, items: [], cost: 0 });
    }
    
    const stop = stopsMap.get(store.id)!;
    stop.items.push(item);
    stop.cost += cheapest.price;
  });

  return {
    type: "cheapest",
    totalCost: Number(totalCost.toFixed(2)),
    totalTime: 45 + (stopsMap.size * 10),
    savings: Number((maxCost - totalCost).toFixed(2)),
    stops: Array.from(stopsMap.values())
  };
};

export const MOCK_ROUTES: Record<string, RoutePlan> = {
  cheapest: calculateCheapestRoute(),
  fastest: {
    type: "fastest",
    totalCost: 38.50,
    totalTime: 25,
    savings: 3.20,
    stops: [
      {
        store: STORES[2], // Safeway
        items: [PRODUCTS[20], PRODUCTS[21], PRODUCTS[24], PRODUCTS[5]], 
        cost: 38.50
      }
    ]
  }
};