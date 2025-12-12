import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface LocationState {
  latitude: number | null;
  longitude: number | null;
  address: string | null;
  isLoading: boolean;
  error: string | null;
}

interface LocationContextType extends LocationState {
  requestLocation: () => Promise<void>;
  updateLocation: (lat: number, lng: number, address?: string) => void;
  geocodeAddress: (address: string) => Promise<{ latitude: number; longitude: number; address: string } | null>;
  clearLocation: () => void;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LocationState>({
    latitude: null,
    longitude: null,
    address: null,
    isLoading: false,
    error: null,
  });

  // Request geolocation from browser
  const requestLocation = async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    if (!navigator.geolocation) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: "Geolocation is not supported by your browser",
      }));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        // Reverse geocode to get address
        try {
          const response = await fetch("/api/geocode", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              address: `${latitude},${longitude}`,
            }),
          });

          if (response.ok) {
            const data = await response.json();
            setState({
              latitude,
              longitude,
              address: data.address,
              isLoading: false,
              error: null,
            });
          } else {
            setState({
              latitude,
              longitude,
              address: null,
              isLoading: false,
              error: null,
            });
          }
        } catch (err) {
          setState({
            latitude,
            longitude,
            address: null,
            isLoading: false,
            error: null,
          });
        }
      },
      (error) => {
        setState(prev => ({
          ...prev,
          isLoading: false,
          error: error.message || "Failed to get your location",
        }));
      }
    );
  };

  // Geocode an address string to coordinates
  const geocodeAddress = async (address: string): Promise<{ latitude: number; longitude: number; address: string } | null> => {
    try {
      const response = await fetch("/api/geocode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address }),
      });

      if (response.ok) {
        const data = await response.json();
        return {
          latitude: parseFloat(data.latitude),
          longitude: parseFloat(data.longitude),
          address: data.address,
        };
      }
      return null;
    } catch (err) {
      console.error("Geocode error:", err);
      return null;
    }
  };

  // Manually update location
  const updateLocation = (lat: number, lng: number, address?: string) => {
    setState({
      latitude: lat,
      longitude: lng,
      address: address || null,
      isLoading: false,
      error: null,
    });
  };

  // Clear location from state and localStorage
  const clearLocation = () => {
    localStorage.removeItem("userLocation");
    setState({
      latitude: null,
      longitude: null,
      address: null,
      isLoading: false,
      error: null,
    });
  };

  // Load saved location from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("userLocation");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        console.log("Loaded location from cache:", parsed);
        setState({
          latitude: parsed.latitude,
          longitude: parsed.longitude,
          address: parsed.address,
          isLoading: false,
          error: null,
        });
      } catch (err) {
        console.error("Failed to parse saved location");
      }
    }
  }, []);

  // Save location to localStorage whenever it changes
  useEffect(() => {
    if (state.latitude && state.longitude) {
      localStorage.setItem(
        "userLocation",
        JSON.stringify({
          latitude: state.latitude,
          longitude: state.longitude,
          address: state.address,
        })
      );
    }
  }, [state.latitude, state.longitude, state.address]);

  return (
    <LocationContext.Provider
      value={{
        ...state,
        requestLocation,
        updateLocation,
        geocodeAddress,
        clearLocation,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error("useLocation must be used within LocationProvider");
  }
  return context;
}
