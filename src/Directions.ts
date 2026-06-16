import {NativeEventEmitter} from 'react-native';
import {
  MPCameraViewFitMode,
  MPDirectionsRenderer,
  MPDirectionsService,
  MPPoint
} from '@mapsindoors/react-native-maps-indoors-mapbox';

/**
 * Hardcoded origin and destination, taken from the MapsIndoors location anchors
 * of the Marrakech La Palmeraie venue. `MPPoint` is `(latitude, longitude)`.
 */
const ORIGIN = new MPPoint(31.66277723488291, -7.978815548707345); // "Family Oasis"
const DESTINATION = new MPPoint(31.6594317, -7.9787744); // "Zen Pool"

/**
 * Calculate and draw a walking route between two fixed locations
 * ("Family Oasis" -> "Zen Pool").
 *
 * Stripped-down version of the app's directions flow: no "my position" origin,
 * no bottom-panel UI, no travel-mode switching, no step-by-step navigation, and
 * no logging — just compute one route and render it on the map.
 */
export async function showDirections(): Promise<void> {
  const directionsService = await MPDirectionsService.create();
  await directionsService.setTravelMode('walking');

  const route = await directionsService.getRoute(ORIGIN, DESTINATION);

  const directionsRenderer = new MPDirectionsRenderer(NativeEventEmitter);
  // Frame the whole itinerary, north-aligned (matches the app's renderer setup).
  await directionsRenderer.setCameraViewFitMode(MPCameraViewFitMode.northAligned);
  await directionsRenderer.setRoute(route);
}
