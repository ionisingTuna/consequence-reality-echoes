
import { useState } from "react";
import { HistoryEntry, LogEntryType } from "@/types/game";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, ChevronUp, Scroll } from "lucide-react";
import { cn } from "@/lib/utils";

interface GameLogProps {
  history: HistoryEntry[];
}

const GameLog = ({ history }: GameLogProps) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const formatTime = (day: number, hour: number) => {
    const displayHour = hour % 12 || 12;
    const amPm = hour < 12 ? 'AM' : 'PM';
    return `Day ${day} - ${displayHour}:00 ${amPm}`;
  };
  
  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="bg-survival-dark border border-survival-forest rounded-lg shadow-md overflow-hidden">
      <CollapsibleTrigger asChild>
        <div className="flex justify-between items-center p-3 cursor-pointer hover:bg-survival-forest">
          <h3 className="font-semibold flex items-center">
            <Scroll className="h-4 w-4 mr-2" />
            Adventure Log
            <span className="ml-2 text-xs text-survival-stone">({history.length} entries)</span>
          </h3>
          {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </CollapsibleTrigger>
      
      <CollapsibleContent>
        <ScrollArea className="h-[200px]">
          <div className="p-3 space-y-2">
            {history.length === 0 ? (
              <p className="text-sm text-survival-stone italic text-center py-4">Your adventure has just begun...</p>
            ) : (
              [...history]
                .reverse()
                .map((entry, index) => (
                  <div key={index} className="text-sm border-l-2 border-survival-forest pl-3 py-1">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs text-survival-stone">
                        {formatTime(entry.day, entry.hour)}
                      </span>
                      {entry.choiceId && (
                        <span className="text-xs bg-survival-forest px-1 py-0.5 rounded">Choice</span>
                      )}
                    </div>
                    <p className="mt-1">{entry.outcomeText}</p>
                    
                    {(entry.statChanges.length > 0 || entry.itemChanges.length > 0 || entry.injuryChanges.length > 0) && (
                      <div className="mt-1 text-xs">
                        <ul>
                          {entry.statChanges.map((change, i) => (
                            <li key={`stat-${i}`} className={cn(
                              "flex items-center",
                              change.value > 0 ? "text-green-500" : "text-red-500"
                            )}>
                              {change.stat}: {change.value > 0 ? '+' : ''}{change.value}
                            </li>
                          ))}
                          
                          {entry.itemChanges.map((change, i) => (
                            <li key={`item-${i}`} className={cn(
                              "flex items-center",
                              change.quantity > 0 ? "text-green-500" : "text-red-500"
                            )}>
                              {change.itemId}: {change.quantity > 0 ? '+' : ''}{change.quantity}
                            </li>
                          ))}
                          
                          {entry.injuryChanges.map((change, i) => (
                            <li key={`injury-${i}`} className="text-red-500">
                              {change.add ? `Injury: ${change.add.type} (${change.add.severity})` : 
                               change.heal ? `Healed: ${change.heal}` : 
                               change.infection ? `Infection: ${change.infection.infected ? 'Developed' : 'Treated'}` : ''}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))
            )}
          </div>
        </ScrollArea>
      </CollapsibleContent>
    </Collapsible>
  );
};

export default GameLog;
