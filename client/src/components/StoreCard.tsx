import { Store } from "@/lib/mockData";
import { Badge } from "@/components/ui/badge";
import { MapPin, Star, Clock } from "lucide-react";

interface StoreCardProps {
  store: Store;
}

export default function StoreCard({ store }: StoreCardProps) {
  return (
    <div className="bg-card rounded-xl border border-border p-4 shadow-sm flex items-start justify-between">
      <div className="flex gap-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center bg-secondary text-lg font-bold ${store.color.replace('text-', 'text-opacity-80 text-')}`}>
          {store.name.charAt(0)}
        </div>
        <div>
          <h3 className="font-bold text-foreground">{store.name}</h3>
          <div className="flex items-center text-xs text-muted-foreground gap-2 mt-1">
            <span className="flex items-center gap-0.5">
              <MapPin size={12} />
              {store.address}
            </span>
            <span className="flex items-center gap-0.5">
              <Clock size={12} />
              {store.distance}
            </span>
          </div>
        </div>
      </div>
      <div className="flex flex-col items-end gap-1">
        <Badge variant="outline" className="bg-secondary/50 border-transparent text-xs font-normal flex items-center gap-1">
           <Star size={10} className="fill-primary text-primary" />
           {store.reliabilityScore}% Match
        </Badge>
      </div>
    </div>
  );
}
