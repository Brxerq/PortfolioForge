/** Fixed art colours: decorative weather follows its landscape, independently of the page palette. */
export type SceneWeather = { effect: 'snow' | 'leaves' | 'rain' | 'embers' | 'mist'; ink: string };
export const SCENE_WEATHER: Record<string, SceneWeather> = {
  'pixel-scene-alpine-lake': { effect: 'snow', ink: '#eaf4ff' },
  'pixel-scene-forest-waterfall': { effect: 'leaves', ink: '#d7c478' },
  'pixel-scene-desert-sunset': { effect: 'embers', ink: '#ffd49a' },
  'pixel-scene-rainy-city': { effect: 'rain', ink: '#c9d8f4' },
  'scene-autumn-garden': { effect: 'leaves', ink: '#e9a04b' },
  'scene-winter-cabin': { effect: 'snow', ink: '#f2f7ff' },
  'scene-coastal-lighthouse': { effect: 'mist', ink: '#e6eff2' },
  'scene-sakura-stream': { effect: 'leaves', ink: '#f7d0dc' },
  'scene-crimson-spartan': { effect: 'embers', ink: '#f45a54' },
  'scene-ink-ronin': { effect: 'leaves', ink: '#6c6c6c' },
  'scene-crimson-rooftops': { effect: 'rain', ink: '#c8c8ce' },
  'scene-ink-dragon': { effect: 'mist', ink: '#dddddd' },
  'scene-storm-dragon': { effect: 'embers', ink: '#f05454' },
  'scene-moonlit-samurai': { effect: 'snow', ink: '#dedede' },
  'scene-spartan-coast': { effect: 'rain', ink: '#c8c8ce' },
  'scene-dragon-sanctuary': { effect: 'mist', ink: '#dddddd' },
  'scene-aurora-lake': { effect: 'snow', ink: '#eff5ff' },
  'scene-autumn-shrine': { effect: 'leaves', ink: '#e7a05c' },
  'scene-spring-meadow': { effect: 'leaves', ink: '#f5dbdf' },
  'scene-summer-islands': { effect: 'mist', ink: '#e6eff2' }
};
