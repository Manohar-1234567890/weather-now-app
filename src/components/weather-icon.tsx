import type { FC } from 'react';
import {
  Sun,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudFog,
  Thermometer,
  CloudDrizzle,
  Haze,
} from 'lucide-react';

interface WeatherIconProps {
  weatherCode: number;
  className?: string;
}

// Weather codes from wttr.in JSON format documentation
const weatherCodeToIcon: Record<number, React.ElementType> = {
  113: Sun, // Sunny/Clear
  116: Cloud, // Partly cloudy
  119: Cloud, // Cloudy
  122: Cloud, // Overcast
  143: Haze, // Mist
  176: CloudDrizzle, // Patchy rain possible
  179: CloudSnow, // Patchy snow possible
  182: CloudDrizzle, // Patchy sleet possible
  185: CloudDrizzle, // Patchy freezing drizzle possible
  200: CloudLightning, // Thundery outbreaks possible
  227: CloudSnow, // Blowing snow
  230: CloudSnow, // Blizzard
  248: CloudFog, // Fog
  260: CloudFog, // Freezing fog
  263: CloudDrizzle, // Patchy light drizzle
  266: CloudDrizzle, // Light drizzle
  281: CloudDrizzle, // Freezing drizzle
  284: CloudDrizzle, // Heavy freezing drizzle
  293: CloudRain, // Patchy light rain
  296: CloudRain, // Light rain
  299: CloudRain, // Moderate rain at times
  302: CloudRain, // Moderate rain
  305: CloudRain, // Heavy rain at times
  308: CloudRain, // Heavy rain
  311: CloudRain, // Light freezing rain
  314: CloudRain, // Moderate or heavy freezing rain
  317: CloudDrizzle, // Light sleet
  320: CloudDrizzle, // Moderate or heavy sleet
  323: CloudSnow, // Patchy light snow
  326: CloudSnow, // Light snow
  329: CloudSnow, // Patchy moderate snow
  332: CloudSnow, // Moderate snow
  335: CloudSnow, // Patchy heavy snow
  338: CloudSnow, // Heavy snow
  350: CloudDrizzle, // Ice pellets
  353: CloudRain, // Light rain shower
  356: CloudRain, // Moderate or heavy rain shower
  359: CloudRain, // Torrential rain shower
  362: CloudDrizzle, // Light sleet showers
  365: CloudDrizzle, // Moderate or heavy sleet showers
  368: CloudSnow, // Light snow showers
  371: CloudSnow, // Moderate or heavy snow showers
  374: CloudDrizzle, // Light showers of ice pellets
  377: CloudDrizzle, // Moderate or heavy showers of ice pellets
  386: CloudLightning, // Patchy light rain with thunder
  389: CloudLightning, // Moderate or heavy rain with thunder
  392: CloudLightning, // Patchy light snow with thunder
  395: CloudLightning, // Moderate or heavy snow with thunder
};

export const WeatherIcon: FC<WeatherIconProps> = ({ weatherCode, className }) => {
  const IconComponent = weatherCodeToIcon[weatherCode] || Thermometer;
  return <IconComponent className={className} />;
};
