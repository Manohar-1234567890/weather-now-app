export interface WeatherData {
  current_condition: {
    temp_C: string;
    temp_F: string;
    FeelsLikeC: string;
    FeelsLikeF: string;
    weatherCode: string;
    weatherDesc: { value: string }[];
    windspeedKmph: string;
    humidity: string;
  }[];
  nearest_area: {
    areaName: { value: string }[];
    country: { value: string }[];
    region: { value: string }[];
  }[];
  request: {
    query: string;
  }[];
}

export interface SearchHistory {
  id: string;
  city: string;
  timestamp: Date;
}
