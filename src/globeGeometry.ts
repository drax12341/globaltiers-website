export function projectPoint(
  longitude: number,
  latitude: number,
  rotation: number,
  tilt = 0.24,
) {
  const lon = (longitude * Math.PI) / 180 - rotation,
    lat = (latitude * Math.PI) / 180;
  const x = Math.cos(lat) * Math.sin(lon),
    depth = Math.cos(lat) * Math.cos(lon),
    north = Math.sin(lat);
  return {
    x,
    y: -(north * Math.cos(tilt) - depth * Math.sin(tilt)),
    z: north * Math.sin(tilt) + depth * Math.cos(tilt),
  };
}
