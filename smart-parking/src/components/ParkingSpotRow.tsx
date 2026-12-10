type ParkingSpotRowProps = {
  spot: {
    id: string;
    state: string;
    distance: string;
  };
};

export default function ParkingSpotRow({ spot }: ParkingSpotRowProps) {
const isFree = spot.state === "Libre";
return (
<div className="spot-row">
<span className={`status-dot ${isFree ? "dot-free" : "dot-occupied"}`} />
<div className="spot-info">
<strong>{spot.id}</strong>
<span className={`status-text ${isFree ? "text-free" : "text-occupied"}`}>
{spot.state}
</span>
</div>
<div className="spot-meta">
<span>{spot.distance}</span>
</div>
</div>
);
}