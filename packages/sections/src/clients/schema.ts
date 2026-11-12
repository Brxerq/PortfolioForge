import { z } from 'zod';

const lat = z.number().min(-90).max(90);
const lon = z.number().min(-180).max(180);

/** Where the person is and where the clients are, in degrees, for the dotted globe. */
export const clientsSchema = z.strictObject({
  home: z.strictObject({ label: z.string().min(1).max(60), lat, lon }),
  places: z
    .array(
      z.strictObject({
        name: z.string().min(1).max(40),
        lat,
        lon,
        /** How far the globe zooms in on a small place. */
        zoom: z.number().min(1).max(4).optional(),
        description: z.string().max(200)
      })
    )
    .max(24)
});

export type ClientsContent = z.infer<typeof clientsSchema>;

export const clientsDefaults: ClientsContent = { home: { label: 'Home', lat: 0, lon: 0 }, places: [] };
