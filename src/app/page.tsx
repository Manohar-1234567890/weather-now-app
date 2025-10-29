"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, Wind, Droplets, Thermometer, AlertCircle, History } from "lucide-react";
import { UserNameDialog } from "@/components/user-name-dialog";
import { WeatherIcon } from "@/components/weather-icon";
import type { WeatherData, SearchHistory } from "@/types/weather";
import { useFirebase, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";

export default function Home() {
  const [name, setName] = useState<string | null>(null);
  const [isNameModalOpen, setIsNameModalOpen] = useState(false);
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { firestore, user } = useFirebase();

  const searchesQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, `users/${user.uid}/searches`),
      orderBy('timestamp', 'desc'),
      limit(5)
    );
  }, [firestore, user]);

  const { data: searchHistory, isLoading: isHistoryLoading } = useCollection<SearchHistory>(searchesQuery);


  useEffect(() => {
    try {
      const storedName = localStorage.getItem("weather_now_username");
      if (storedName) {
        setName(storedName);
      } else if (!user) { // Only open modal if user isn't already being determined
        setIsNameModalOpen(true);
      }
    } catch (e) {
      // localStorage is not available
      if (!user) {
        setIsNameModalOpen(true);
      }
    }
  }, [user]);

  useEffect(() => {
    if (user && !name) {
       const storedName = localStorage.getItem("weather_now_username");
       if (storedName) {
           setName(storedName);
           setIsNameModalOpen(false);
       } else {
           setIsNameModalOpen(true);
       }
    }
  }, [user, name]);


  const handleNameSubmit = (submittedName: string) => {
    setName(submittedName);
    try {
      localStorage.setItem("weather_now_username", submittedName);
    } catch (e) {
      // localStorage is not available
    }
    setIsNameModalOpen(false);
  };

  const fetchWeather = async (targetCity: string) => {
    setCity(targetCity);
    setLoading(true);
    setError(null);
    setWeather(null);

    try {
      const response = await fetch(`https://wttr.in/${encodeURIComponent(targetCity)}?format=j1`);
      if (!response.ok) {
        throw new Error("City not found. Please check the spelling and try again.");
      }
      const data: WeatherData = await response.json();
      
      if (data.current_condition) {
         setWeather(data);
         if (user && firestore) {
           const searchRef = collection(firestore, `users/${user.uid}/searches`);
           addDocumentNonBlocking(searchRef, {
             city: targetCity,
             timestamp: new Date(),
           });
         }
      } else {
        throw new Error("Could not retrieve weather data for this location.");
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred.");
    } finally {
      setLoading(false);
    }
  }

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!city.trim()) {
      setError("Please enter a city name.");
      return;
    }
    fetchWeather(city);
  };
  
  const currentCondition = weather?.current_condition[0];
  const nearestArea = weather?.nearest_area[0];

  return (
    <>
      <UserNameDialog
        open={isNameModalOpen}
        onOpenChange={setIsNameModalOpen}
        onNameSubmit={handleNameSubmit}
      />
      <div className="flex flex-col min-h-screen font-body">
        <header className="p-4 md:p-6">
          {name && (
            <h1 className="text-xl font-bold text-foreground/90">
              Hello, {name}
            </h1>
          )}
        </header>
        <main className="flex-grow flex items-center justify-center p-4">
          <div className="w-full max-w-md space-y-8">
            <div className="text-center space-y-2">
               <h2 className="text-4xl md:text-5xl font-bold text-foreground tracking-tight">Weather Now</h2>
               <p className="text-muted-foreground">Your quick and easy weather checker</p>
            </div>
            
            <Card className="bg-card/70 backdrop-blur-sm border-white/20 shadow-lg">
                <CardContent className="p-6">
                    <form onSubmit={handleSearch} className="flex gap-2">
                    <Input
                        type="text"
                        placeholder="Enter city name..."
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="flex-grow text-base bg-white/50 dark:bg-black/20"
                        aria-label="City Name"
                    />
                    <Button type="submit" disabled={loading} size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">
                        {loading ? <Loader2 className="animate-spin" /> : "Search"}
                    </Button>
                    </form>
                </CardContent>
            </Card>

            <div className="pt-4 transition-all duration-500 min-h-[380px]">
              {error && (
                <Alert variant="destructive" className="bg-destructive/90 text-destructive-foreground border-0 animate-in fade-in zoom-in-95">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {weather && currentCondition && nearestArea && (
                <Card className="bg-card/70 backdrop-blur-sm border-white/20 shadow-xl animate-in fade-in zoom-in-95">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between text-3xl">
                        <span>{nearestArea.areaName[0].value}, {nearestArea.country[0].value}</span>
                        <WeatherIcon weatherCode={parseInt(currentCondition.weatherCode)} className="w-16 h-16 text-accent drop-shadow-lg" />
                    </CardTitle>
                    <CardDescription className="text-lg">{currentCondition.weatherDesc[0].value}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center justify-center gap-2 text-center">
                        <p className="text-8xl font-bold text-foreground">{currentCondition.temp_C}°</p>
                        <span className="text-4xl font-medium text-muted-foreground self-start mt-4">C</span>
                    </div>

                    <div className="grid grid-cols-3 gap-4 text-center">
                        <div className="flex flex-col items-center justify-center gap-1 p-3 rounded-lg bg-primary/10">
                            <Wind className="w-7 h-7 text-primary" />
                            <span className="text-lg font-bold">{currentCondition.windspeedKmph} km/h</span>
                            <span className="text-xs text-muted-foreground">Wind</span>
                        </div>
                        <div className="flex flex-col items-center justify-center gap-1 p-3 rounded-lg bg-primary/10">
                            <Droplets className="w-7 h-7 text-primary" />
                            <span className="text-lg font-bold">{currentCondition.humidity}%</span>
                            <span className="text-xs text-muted-foreground">Humidity</span>
                        </div>
                         <div className="flex flex-col items-center justify-center gap-1 p-3 rounded-lg bg-primary/10">
                            <Thermometer className="w-7 h-7 text-primary" />
                            <span className="text-lg font-bold">{currentCondition.FeelsLikeC}°C</span>
                            <span className="text-xs text-muted-foreground">Feels Like</span>
                        </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {user && searchHistory && searchHistory.length > 0 && (
              <Card className="bg-card/70 backdrop-blur-sm border-white/20 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <History className="w-6 h-6" />
                    Recent Searches
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {searchHistory.map((search) => (
                      <li key={search.id}>
                        <Button
                          variant="link"
                          className="p-0 h-auto text-base text-foreground/80 hover:text-accent"
                          onClick={() => fetchWeather(search.city)}
                        >
                          {search.city}
                        </Button>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>
    </>
  );
}
