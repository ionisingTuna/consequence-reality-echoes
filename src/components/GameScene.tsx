
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Scene, Choice, TimeOfDay } from "@/types/game";
import { Skeleton } from "@/components/ui/skeleton";

interface GameSceneProps {
  scene: Scene;
  onChoice: (choiceId: string) => void;
  dayHour: { day: number, hour: number };
}

const GameScene = ({ scene, onChoice, dayHour }: GameSceneProps) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [animateIn, setAnimateIn] = useState(false);
  
  useEffect(() => {
    setAnimateIn(false);
    setSelectedChoice(null);
    
    // Small delay before animating in to create a transition effect
    const timer = setTimeout(() => {
      setAnimateIn(true);
    }, 100);
    
    return () => clearTimeout(timer);
  }, [scene.id]);
  
  const handleChoiceClick = (choiceId: string) => {
    setSelectedChoice(choiceId);
    
    // Add a small delay to show the selection before processing the choice
    setTimeout(() => {
      onChoice(choiceId);
    }, 400);
  };
  
  const formatTimeOfDay = (timeOfDay: TimeOfDay) => {
    return timeOfDay.charAt(0).toUpperCase() + timeOfDay.slice(1);
  };
  
  const formatDayHour = (day: number, hour: number) => {
    const displayHour = hour % 12 || 12;
    const amPm = hour < 12 ? 'AM' : 'PM';
    return `Day ${day} - ${displayHour}:00 ${amPm}`;
  };
  
  return (
    <div className={cn("transition-opacity duration-500", animateIn ? "opacity-100" : "opacity-0")}>
      <div className="relative mb-4">
        {!imageLoaded && (
          <Skeleton className="w-full h-48 rounded-lg" />
        )}
        <img 
          src={scene.imageUrl}
          alt={scene.title}
          className={cn(
            "scene-image",
            !imageLoaded && "hidden"
          )}
          onLoad={() => setImageLoaded(true)}
        />
        <div className="absolute top-3 left-3 bg-survival-dark bg-opacity-70 px-2 py-1 rounded text-xs">
          {formatDayHour(dayHour.day, dayHour.hour)}
        </div>
        <div className="absolute top-3 right-3 bg-survival-dark bg-opacity-70 px-2 py-1 rounded text-xs">
          {formatTimeOfDay(scene.timeOfDay)}
        </div>
      </div>
      
      <h2 className="text-xl font-bold mb-3">{scene.title}</h2>
      
      <div className="prose mb-6">
        <p>{scene.description}</p>
      </div>
      
      <h3 className="text-sm uppercase tracking-wider font-semibold mb-3 text-survival-stone">What will you do?</h3>
      
      <div className="space-y-3">
        {scene.choices.map((choice) => (
          <button
            key={choice.id}
            onClick={() => handleChoiceClick(choice.id)}
            disabled={selectedChoice !== null}
            className={cn(
              "choice-button",
              selectedChoice === choice.id && "bg-survival-clay border-survival-clay"
            )}
          >
            {choice.text}
          </button>
        ))}
      </div>
    </div>
  );
};

export default GameScene;
