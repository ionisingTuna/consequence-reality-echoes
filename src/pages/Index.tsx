
import { useState, useEffect } from "react";
import { GameState, InventoryItem } from "@/types/game";
import { createInitialGameState, processChoice } from "@/utils/gameEngine";
import StatusBar from "@/components/StatusBar";
import InventoryPanel from "@/components/InventoryPanel";
import GameScene from "@/components/GameScene";
import GameLog from "@/components/GameLog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";
import { Separator } from "@/components/ui/separator";
import { Undo2, RefreshCw, Settings } from "lucide-react";

const Index = () => {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [showIntro, setShowIntro] = useState(true);
  const [gameOver, setGameOver] = useState(false);
  const [runNumber, setRunNumber] = useState(0);

  // Initialize game state
  useEffect(() => {
    if (!gameState) {
      setGameState(createInitialGameState());
    }
  }, [gameState]);

  // Handle player choice
  const handleChoice = (choiceId: string) => {
    if (!gameState) return;

    // Process the choice and get the new game state
    const newState = processChoice(gameState, choiceId);
    
    // Check for game over
    if (newState.playerStats.health <= 0) {
      setGameOver(true);
    }
    
    setGameState(newState);
  };

  // Handle using an item from inventory
  const handleUseItem = (item: InventoryItem) => {
    if (!gameState) return;

    // Clone the current state
    const newState = { ...gameState };
    let message = "";

    // Apply item effects based on type
    switch (item.type) {
      case "food":
        if (item.properties.calories) {
          newState.playerStats.hunger = Math.min(100, newState.playerStats.hunger + item.properties.calories / 20);
          message = `You consumed ${item.name} and gained ${item.properties.calories} calories.`;
        }
        if (item.properties.hydration) {
          newState.playerStats.hydration = Math.min(100, newState.playerStats.hydration + item.properties.hydration);
          message += ` It also provided some hydration.`;
        }
        break;
      case "water":
        if (item.properties.hydration) {
          newState.playerStats.hydration = Math.min(100, newState.playerStats.hydration + item.properties.hydration);
          message = `You drank ${item.name} and restored your hydration.`;
        }
        break;
      case "medical":
        // For medical items, assume they treat injuries
        if (newState.playerStats.injuries.length > 0 && newState.playerStats.injuries[0].treated === false) {
          newState.playerStats.injuries[0].treated = true;
          message = `You used ${item.name} to treat your ${newState.playerStats.injuries[0].type}.`;
        } else {
          message = `You used ${item.name} to treat minor ailments.`;
          newState.playerStats.health = Math.min(100, newState.playerStats.health + 5);
        }
        break;
      default:
        message = `You cannot use ${item.name} directly.`;
        toast({
          title: "Cannot Use Item",
          description: message,
          variant: "destructive",
        });
        return;
    }

    // Remove one of the item from inventory
    const itemIndex = newState.playerStats.inventory.findIndex(i => i.id === item.id);
    if (itemIndex >= 0) {
      newState.playerStats.inventory[itemIndex].quantity--;
      
      if (newState.playerStats.inventory[itemIndex].quantity <= 0) {
        newState.playerStats.inventory.splice(itemIndex, 1);
      }
    }

    // Show success toast
    toast({
      title: "Item Used",
      description: message,
    });

    setGameState(newState);
  };

  // Start a new game
  const startNewGame = () => {
    setRunNumber(number => number + 1);
    setGameState(createInitialGameState());
    setGameOver(false);
    setShowIntro(false);
  };

  if (!gameState) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto p-4 min-h-screen">
      <Dialog open={showIntro} onOpenChange={setShowIntro}>
        <DialogContent className="bg-survival-dark border-survival-forest text-foreground max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-2xl">Wilderness Survival</DialogTitle>
            <DialogDescription className="text-foreground/80">
              Test your survival skills against the unforgiving wilderness
            </DialogDescription>
          </DialogHeader>
          <div className="prose text-foreground">
            <p>
              After a hiking accident, you find yourself lost in a remote wilderness area. With limited supplies and no communication, you must rely on your survival knowledge and resourcefulness to stay alive until rescue arrives or you find your way back to civilization.
            </p>
            <p>
              Every decision matters. Your physical condition, the environment, and your resource management will all affect your chances of survival.
            </p>
            <h3>Core Survival Metrics:</h3>
            <ul>
              <li>Health - Your overall physical condition</li>
              <li>Hunger - Your caloric reserves</li>
              <li>Hydration - Your water intake</li>
              <li>Temperature - Your core body temperature</li>
              <li>Stamina - Your energy reserves for activities</li>
            </ul>
            <p>Good luck. The wilderness awaits.</p>
          </div>
          <DialogFooter>
            <Button onClick={() => setShowIntro(false)} className="bg-survival-forest hover:bg-survival-moss">
              Begin Your Journey
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <Dialog open={gameOver} onOpenChange={setGameOver}>
        <DialogContent className="bg-survival-dark border-survival-forest text-foreground max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-2xl">You Have Perished</DialogTitle>
            <DialogDescription className="text-foreground/80">
              Your survival journey has ended
            </DialogDescription>
          </DialogHeader>
          <div className="prose text-foreground">
            <p>
              Despite your best efforts, the harsh wilderness has claimed another life. The elements, hunger, thirst, or injury have proven too much to overcome.
            </p>
            <p>
              You survived for {gameState.day} days and {gameState.hour} hours.
            </p>
          </div>
          <DialogFooter>
            <Button onClick={startNewGame} className="bg-survival-forest hover:bg-survival-moss">
              Try Again
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <header className="mb-6">
        <h1 className="text-3xl font-bold text-center mb-2">Wilderness Survival</h1>
        <div className="flex justify-center">
          <div className="flex space-x-2">
            <Button 
              variant="outline" 
              className="border-survival-forest text-survival-stone"
              onClick={startNewGame}
              size="sm"
            >
              <RefreshCw className="h-4 w-4 mr-1" /> New Game
            </Button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <GameScene 
            key={runNumber}
            scene={gameState.currentScene}
            inventory={gameState.playerStats.inventory}
            onChoice={handleChoice}
            dayHour={{ day: gameState.day, hour: gameState.hour }}
          />
        </div>
        
        <div className="space-y-4">
          <StatusBar playerStats={gameState.playerStats} />
          
          <InventoryPanel 
            inventory={gameState.playerStats.inventory} 
            onUseItem={handleUseItem}
          />
          
          <Separator className="my-4 bg-survival-forest" />
          
          <GameLog history={gameState.history} />
        </div>
      </div>
    </div>
  );
};

export default Index;
