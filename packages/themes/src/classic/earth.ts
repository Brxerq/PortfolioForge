/*
 * A coarse map of the land, drawn by hand for this repo (no map data file is used).
 * One row per 5 degrees of latitude, from the north pole down. Each row lists the stretches of land
 * as pairs of longitudes in degrees: [from, to, from, to, ...].
 */
// prettier-ignore
const LAND: number[][] = [
  [],                                                                              // 90 to 85 N
  [-90, -65, -60, -25],
  [-120, -75, -70, -20, 12, 25, 95, 108],
  [-125, -75, -55, -22, 55, 60, 70, 130, 135, 150],
  [-180, -170, -165, -62, -52, -35, 14, 30, 32, 180],
  [-165, -92, -80, -65, -50, -42, -23, -14, 5, 178],
  [-160, -153, -135, -93, -77, -60, -6, -2, 8, 18, 21, 140, 156, 163],
  [-130, -56, -10, 1, 4, 140, 156, 160],
  [-125, -53, -2, 48, 54, 140, 142, 143],
  [-124, -70, -9, 3, 7, 28, 41, 50, 52, 132, 140, 145],
  [-122, -76, -9, 0, 13, 16, 20, 24, 27, 48, 54, 122, 126, 129, 137, 141],
  [-117, -80, -9, 11, 20, 23, 35, 121, 130, 132],
  [-114, -97, -82, -80, -13, 34, 35, 50, 51, 120],
  [-106, -97, -84, -76, -17, 37, 39, 59, 69, 88, 90, 116],
  [-103, -88, -73, -69, -16, 38, 42, 55, 73, 84, 94, 108, 120, 122],
  [-90, -84, -16, 51, 75, 80, 99, 109, 121, 125],
  [-83, -58, -12, 48, 80, 82, 99, 103, 124, 126],
  [-78, -50, 9, 45, 98, 104, 109, 118],                                            // 5 N to 0
  [-80, -45, 9, 41, 100, 106, 110, 117, 119, 122, 131, 141],
  [-79, -35, 13, 39, 106, 114, 138, 147],
  [-77, -37, 13, 40, 48, 50, 130, 137, 142, 144],
  [-73, -39, 12, 40, 44, 50, 122, 146],
  [-70, -41, 14, 35, 43, 48, 114, 150],
  [-71, -48, 15, 33, 114, 153],
  [-71, -51, 18, 29, 115, 127, 134, 152],
  [-73, -57, 140, 150, 174, 178],
  [-74, -63, 145, 148, 170, 174],
  [-75, -66, 167, 170],
  [-74, -68],
  [],
  [],
  [-67, -60, 45, 160],
  [-110, -60, -20, 170],
  [-180, 180],
  [-180, 180],
  [-180, 180]
];

const WIDTH = 360;
const HEIGHT = LAND.length * 5;
let cached: Uint8ClampedArray | undefined;

/** The map as RGBA pixels, one per degree: red is 255 on land. This is the format the globe samples. */
export function earthMask() {
  if (!cached) {
    cached = new Uint8ClampedArray(WIDTH * HEIGHT * 4);
    for (let y = 0; y < HEIGHT; y++) {
      const row = LAND[Math.floor(y / 5)]!;
      for (let i = 0; i < row.length; i += 2)
        for (let lon = row[i]!; lon < row[i + 1]!; lon++) cached[(y * WIDTH + lon + 180) * 4] = 255;
    }
  }
  return { data: cached, width: WIDTH, height: HEIGHT };
}
