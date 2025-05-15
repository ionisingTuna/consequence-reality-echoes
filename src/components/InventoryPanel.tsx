
import { useState } from "react";
import { InventoryItem, ItemType } from "@/types/game";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, ChevronUp } from "lucide-react";

interface InventoryPanelProps {
  inventory: InventoryItem[];
  onUseItem?: (item: InventoryItem) => void;
}

const InventoryPanel = ({ inventory, onUseItem }: InventoryPanelProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  
  // Group items by type
  const itemsByType: Record<string, InventoryItem[]> = {};
  inventory.forEach(item => {
    if (!itemsByType[item.type]) {
      itemsByType[item.type] = [];
    }
    itemsByType[item.type].push(item);
  });
  
  // Get total weight
  const totalWeight = inventory.reduce((sum, item) => sum + (item.weight * item.quantity), 0);
  
  const handleItemClick = (item: InventoryItem) => {
    setSelectedItem(selectedItem?.id === item.id ? null : item);
  };
  
  const getItemTypeIcon = (type: ItemType) => {
    switch (type) {
      case ItemType.FOOD: return "🍎";
      case ItemType.WATER: return "💧";
      case ItemType.TOOL: return "🔧";
      case ItemType.WEAPON: return "🔪";
      case ItemType.CLOTHING: return "👕";
      case ItemType.MEDICAL: return "🩹";
      case ItemType.MATERIAL: return "🧱";
      default: return "📦";
    }
  };
  
  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="bg-survival-dark border border-survival-forest rounded-lg shadow-md overflow-hidden">
      <CollapsibleTrigger asChild>
        <div className="flex justify-between items-center p-3 cursor-pointer hover:bg-survival-forest">
          <h3 className="font-semibold flex items-center">
            <span className="mr-2">📦</span> Inventory
            <span className="ml-2 text-xs text-survival-stone">({inventory.length} items · {totalWeight.toFixed(1)} kg)</span>
          </h3>
          {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </CollapsibleTrigger>
      
      <CollapsibleContent>
        <div className="p-3">
          {inventory.length === 0 ? (
            <p className="text-sm text-survival-stone italic text-center py-4">Your inventory is empty</p>
          ) : (
            <ScrollArea className="h-[200px] pr-4">
              {Object.entries(itemsByType).map(([type, items]) => (
                <div key={type} className="mb-3">
                  <h4 className="text-xs uppercase tracking-wider text-survival-stone mb-1">
                    {type}
                  </h4>
                  <div className="space-y-1">
                    {items.map(item => (
                      <div 
                        key={item.id}
                        onClick={() => handleItemClick(item)}
                        className={cn(
                          "flex items-center p-2 rounded text-sm cursor-pointer transition-colors",
                          selectedItem?.id === item.id 
                            ? "bg-survival-moss text-white" 
                            : "hover:bg-survival-forest"
                        )}
                      >
                        <span className="mr-2">{getItemTypeIcon(item.type as ItemType)}</span>
                        <span className="flex-1">{item.name}</span>
                        <span className="text-xs text-survival-stone">
                          {item.quantity > 1 ? `x${item.quantity}` : ""}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </ScrollArea>
          )}
          
          {selectedItem && (
            <div className="mt-3 pt-3 border-t border-survival-forest">
              <h4 className="font-medium text-sm">{selectedItem.name}</h4>
              <div className="grid grid-cols-2 gap-2 text-xs text-survival-stone mt-1">
                <div>Type: {selectedItem.type}</div>
                <div>Weight: {selectedItem.weight}kg</div>
                <div>Condition: {selectedItem.condition}%</div>
                <div>Quantity: {selectedItem.quantity}</div>
              </div>
              
              {Object.entries(selectedItem.properties).length > 0 && (
                <div className="mt-2 text-xs">
                  <h5 className="font-medium text-survival-stone">Properties:</h5>
                  <ul className="mt-1">
                    {Object.entries(selectedItem.properties).map(([key, value]) => (
                      <li key={key} className="flex justify-between">
                        <span>{key}:</span>
                        <span>{value}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              
              {onUseItem && (selectedItem.type === ItemType.FOOD || selectedItem.type === ItemType.WATER || selectedItem.type === ItemType.MEDICAL) && (
                <Button 
                  variant="outline" 
                  className="w-full mt-2 border-survival-moss text-survival-moss hover:bg-survival-moss hover:text-white"
                  onClick={() => onUseItem(selectedItem)}
                >
                  Use Item
                </Button>
              )}
            </div>
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
};

export default InventoryPanel;
