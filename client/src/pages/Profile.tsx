import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { useLocation } from "@/lib/locationContext";
import { MapPin, Loader2 } from "lucide-react";
import profileAvatar from "@assets/generated_images/cartoon_woman_profile_avatar.png";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Profile() {
  const { latitude, longitude, address, isLoading, requestLocation, geocodeAddress, updateLocation, clearLocation } = useLocation();
  const [addressInput, setAddressInput] = useState("");
  const [isGeocoding, setIsGeocoding] = useState(false);
  const { toast } = useToast();

  const handleRequestLocation = async () => {
    await requestLocation();
    toast({
      title: "Location updated",
      description: "Your location has been updated successfully",
    });
  };

  const handleGeocodeAddress = async () => {
    if (!addressInput.trim()) return;
    
    setIsGeocoding(true);
    const result = await geocodeAddress(addressInput);
    setIsGeocoding(false);
    
    if (result) {
      updateLocation(result.latitude, result.longitude, result.address);
      setAddressInput("");
      toast({
        title: "Location updated",
        description: `Set to ${result.address}`,
      });
    } else {
      toast({
        title: "Error",
        description: "Could not find that address",
        variant: "destructive",
      });
    }
  };

  const handleClearLocation = () => {
    clearLocation();
    toast({
      title: "Location cleared",
      description: "Your saved location has been removed",
    });
  };

  return (
    <Layout>
      <div className="flex items-center gap-4 mb-8">
        <Avatar className="h-20 w-20 border-2 border-border">
          <AvatarImage src={profileAvatar} />
          <AvatarFallback>JD</AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-2xl font-bold">Jane Doe</h1>
          <p className="text-muted-foreground">Premium Member</p>
        </div>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Location</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Current Location</Label>
              {latitude && longitude ? (
                <div className="p-3 bg-secondary/30 rounded-md border border-border">
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-primary mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{address || "Location set"}</p>
                      <p className="text-xs text-muted-foreground font-mono">
                        {latitude.toFixed(4)}, {longitude.toFixed(4)}
                      </p>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={handleClearLocation}
                      className="text-xs text-muted-foreground hover:text-destructive"
                      data-testid="button-clear-location"
                    >
                      Clear
                    </Button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No location set</p>
              )}
            </div>
            
            <Button 
              onClick={handleRequestLocation} 
              disabled={isLoading}
              className="w-full"
              data-testid="button-request-location"
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Use My Current Location
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">Or enter address</span>
              </div>
            </div>

            <div className="flex gap-2">
              <Input
                placeholder="Enter your address..."
                value={addressInput}
                onChange={(e) => setAddressInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleGeocodeAddress()}
                data-testid="input-address"
              />
              <Button 
                onClick={handleGeocodeAddress}
                disabled={isGeocoding || !addressInput.trim()}
                data-testid="button-set-location"
              >
                {isGeocoding ? <Loader2 className="h-4 w-4 animate-spin" /> : "Set"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Shopping Preferences</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="organic" className="flex flex-col gap-1">
                <span>Prioritize Organic</span>
                <span className="font-normal text-xs text-muted-foreground">Suggest organic alternatives when available</span>
              </Label>
              <Switch id="organic" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="gluten-free" className="flex flex-col gap-1">
                <span>Gluten Free</span>
                <span className="font-normal text-xs text-muted-foreground">Filter for GF products</span>
              </Label>
              <Switch id="gluten-free" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Route Optimization</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="space-y-2">
               <div className="flex justify-between">
                 <Label>Max Stores per Trip</Label>
                 <span className="text-sm font-mono">3</span>
               </div>
               <Slider defaultValue={[3]} max={5} step={1} />
             </div>
             
             <div className="flex items-center justify-between mt-4">
              <Label htmlFor="car" className="flex flex-col gap-1">
                <span>I have a car</span>
                <span className="font-normal text-xs text-muted-foreground">Includes driving distances</span>
              </Label>
              <Switch id="car" defaultChecked />
            </div>
          </CardContent>
        </Card>
        
        <Button variant="destructive" className="w-full">Log Out</Button>
      </div>
    </Layout>
  );
}
