import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CartProvider } from "@/lib/cartContext";
import { LocationProvider } from "@/lib/locationContext";
import NotFound from "@/pages/not-found";

import Home from "@/pages/Home";
import ListBuilder from "@/pages/ListBuilder";
import Compare from "@/pages/Compare";
import RoutePlanner from "@/pages/RoutePlanner";
import Profile from "@/pages/Profile";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/list" component={ListBuilder} />
      <Route path="/compare" component={Compare} />
      <Route path="/route" component={RoutePlanner} />
      <Route path="/profile" component={Profile} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <LocationProvider>
          <CartProvider>
            <Router />
            <Toaster />
          </CartProvider>
        </LocationProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
