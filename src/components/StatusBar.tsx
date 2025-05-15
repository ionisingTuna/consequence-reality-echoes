
import { PlayerStats } from "@/types/game";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface StatusBarProps {
  playerStats: PlayerStats;
}

const StatusBar = ({ playerStats }: StatusBarProps) => {
  const { health, hunger, hydration, temperature, stamina, injuries } = playerStats;
  
  // Calculate status colors based on value
  const getStatusColor = (value: number, type: 'health' | 'hunger' | 'hydration' | 'temperature' | 'stamina') => {
    if (type === 'temperature') {
      if (value < 35) return 'bg-blue-600'; // Hypothermia
      if (value > 39) return 'bg-red-600'; // Hyperthermia
      if (value < 36 || value > 38) return 'bg-yellow-500'; // Warning
      return 'bg-green-500'; // Normal
    }
    
    if (value <= 20) return 'bg-red-600';
    if (value <= 40) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const temperatureDisplay = `${temperature.toFixed(1)}°C`;
  const temperatureStatus = 
    temperature < 35 ? 'Hypothermia' :
    temperature > 39 ? 'Hyperthermia' :
    temperature < 36 ? 'Cold' :
    temperature > 38 ? 'Hot' : 'Normal';
  
  return (
    <div className="bg-survival-dark border border-survival-forest rounded-lg p-3 shadow-md mb-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="stat-label">Health</span>
            <span className="text-xs font-medium">{health.toFixed(0)}%</span>
          </div>
          <div className="stat-bar bg-survival-forest">
            <div 
              className={cn("h-full", getStatusColor(health, 'health'))}
              style={{ width: `${Math.max(0, Math.min(100, health))}%` }}
            />
          </div>
        </div>
        
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="stat-label">Stamina</span>
            <span className="text-xs font-medium">{stamina.toFixed(0)}%</span>
          </div>
          <div className="stat-bar bg-survival-forest">
            <div 
              className={cn("h-full", getStatusColor(stamina, 'stamina'))}
              style={{ width: `${Math.max(0, Math.min(100, stamina))}%` }}
            />
          </div>
        </div>
        
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="stat-label">Hunger</span>
            <span className="text-xs font-medium">{hunger.toFixed(0)}%</span>
          </div>
          <div className="stat-bar bg-survival-forest">
            <div 
              className={cn("h-full", getStatusColor(hunger, 'hunger'))}
              style={{ width: `${Math.max(0, Math.min(100, hunger))}%` }}
            />
          </div>
        </div>
        
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="stat-label">Hydration</span>
            <span className="text-xs font-medium">{hydration.toFixed(0)}%</span>
          </div>
          <div className="stat-bar bg-survival-forest">
            <div 
              className={cn("h-full", getStatusColor(hydration, 'hydration'))}
              style={{ width: `${Math.max(0, Math.min(100, hydration))}%` }}
            />
          </div>
        </div>
      </div>
      
      <div className="mt-3">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex justify-between items-center mb-1 cursor-help">
                <span className="stat-label">Temperature</span>
                <span className="text-xs font-medium">{temperatureDisplay}</span>
              </div>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs p-2">
              <p>Body temperature: {temperatureStatus}</p>
              <p>Normal range: 36.0°C - 38.0°C</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        
        <div className="stat-bar bg-survival-forest">
          <div 
            className={cn("h-full", getStatusColor(temperature, 'temperature'))}
            style={{ width: `${Math.min(100, Math.max(0, (temperature - 30) * 100 / 12))}%` }}
          />
        </div>
      </div>
      
      {injuries.length > 0 && (
        <div className="mt-3 border-t border-survival-forest pt-2">
          <p className="stat-label mb-1">Injuries</p>
          <ul className="text-xs text-survival-clay">
            {injuries.map((injury, index) => (
              <li key={index} className="flex justify-between">
                <span>{injury.type} ({injury.location})</span>
                <span className={cn(
                  injury.infected ? "text-red-500" : 
                  injury.treated ? "text-green-500" : "text-yellow-500"
                )}>
                  {injury.infected ? "Infected" : injury.treated ? "Treated" : "Untreated"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default StatusBar;
