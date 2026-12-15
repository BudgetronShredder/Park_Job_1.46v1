// Global registry for sliced graphic-novel UI icons, discs, landmarks, and seasonal backgrounds
window.INK_ASSETS = {
  splash: "guide/home.webp?v=2",
  fairwayAutumn: "assets/fairway_autumn.webp?v=2",
  foregroundParallax: "assets/foreground_parallax.webp?v=2",
  icons: {
    throw: "assets/icon_throw.webp",
    scorecard: "assets/icon_scorecard.webp",
    bag: "assets/icon_bag.webp",
    trophy: "assets/icon_trophy.webp",
    target: "assets/icon_target.webp",
    power: "assets/icon_power.webp",
    settings: "assets/icon_settings.webp",
    pin: "assets/icon_pin.webp",
    teeSign: "assets/icon_teesign.webp",
    star: "assets/icon_star.webp",
    bottle: "assets/icon_bottle.webp",
    ribbon: "assets/icon_ribbon.webp"
  },
  discs: {
    driver: "assets/disc_driver.webp",
    midrange: "assets/disc_midrange.webp",
    putter: "assets/disc_putter.webp",
    ace: "assets/disc_ace.webp"
  },
  landmarks: {
    tunnel: "assets/landmark_tunnel.webp",
    water: "assets/landmark_water.webp",
    log: "assets/landmark_log.webp",
    pinnacle: "assets/landmark_pinnacle.webp"
  },
  weather: {
    tunnelRain: "assets/weather_tunnel_rain.webp",
    waterRain: "assets/weather_water_rain.webp",
    logFrost: "assets/weather_log_frost.webp",
    pinnacleFrost: "assets/weather_pinnacle_frost.webp"
  }
};

// Ink style switch (More, Ink style). Off unless the saved setting S.ink is 1.
// In-game colours: the outline (PAL.ink) and navy swap to the reference palette's dark brown and
// slate; the bright yellow stays so the aim line reads on grass (chosen 14 Dec).
const INK_PAL = { ink: '#4d3527', navy: '#46515d' }, V1_PAL = {};
let INKON = false;  // read by scene.js and ink_course.js while drawing
function inkStyle(on) {
  document.body.classList.toggle('ink', !!on);
  INKON = !!on;
  if (typeof PAL === 'object') for (const k in INK_PAL) { V1_PAL[k] ??= PAL[k]; PAL[k] = on ? INK_PAL[k] : V1_PAL[k]; }
  if (typeof inkSprites === 'function') inkSprites(!!on);
}
addEventListener('DOMContentLoaded', () => inkStyle(typeof S !== 'undefined' && S.ink === 1));
