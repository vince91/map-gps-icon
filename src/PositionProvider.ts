import MapsIndoors, {
  MPPoint,
  MPPositionProviderInterface,
  MPPositionResultInterface,
  MPSolutionDisplayRule,
  OnPositionUpdateListener
} from '@mapsindoors/react-native-maps-indoors-mapbox';

/**
 * Custom GPS position icon, same asset the app uses for the position indicator.
 */
const POSITION_INDICATOR_ICON =
  'https://media.mapsindoors.com/9cd6a4a547a644ab8a2372a0/media/blue_dot_bearing.png';

/**
 * Hardcoded position reported as the "user" blue dot on the map.
 *
 * Defaults to the center of the Marrakech La Palmeraie venue so the dot lands
 * where the camera moves. Change these two numbers to move the dot.
 */
const FIXED_LATITUDE = 31.6601974315;
const FIXED_LONGITUDE = -7.97877;

/**
 * Minimal position provider that always reports a single, fixed position.
 *
 * This is a stripped-down version of the app's real position provider: there is
 * no GPS (`expo-location`), no Kalman filtering, no interpolation, and no
 * compass/heading handling — just one hardcoded point emitted to the SDK.
 */
export class FixedPositionProvider implements MPPositionProviderInterface {
  name: string = 'Fixed Position Provider';

  private listeners: OnPositionUpdateListener[] = [];

  private isStarted = false;

  private readonly fixedPosition: MPPositionResultInterface = {
    point: new MPPoint(FIXED_LATITUDE, FIXED_LONGITUDE),
    positionProvider: this.name,
    floorIndex: 0
  };

  getLatestPosition(): MPPositionResultInterface | undefined {
    return this.fixedPosition;
  }

  addOnPositionUpdateListener(listener: OnPositionUpdateListener) {
    this.listeners.push(listener);

    // If we've already started, deliver the fixed position to the new
    // listener right away so it doesn't have to wait for the next emit.
    if (this.isStarted) {
      listener(this.fixedPosition);
    }
  }

  removeOnPositionUpdateListener(listener: OnPositionUpdateListener) {
    this.listeners = this.listeners.filter(item => item !== listener);
  }

  /**
   * Emit the fixed position to all listeners. Call this once after the provider
   * has been registered with `MapsIndoors.setPositionProvider`.
   */
  start() {
    this.isStarted = true;
    this.listeners.forEach(listener => listener(this.fixedPosition));
  }

  /** Nothing to tear down — kept for API parity with the real provider. */
  stop() {
    this.isStarted = false;
  }
}

/**
 * Replace the default blue dot with the app's custom GPS position icon.
 * Call once after the map has loaded and `showUserPosition(true)` is enabled.
 */
export async function applyPositionIndicatorIcon(): Promise<void> {
  const indicator = await MapsIndoors.getSolutionDisplayRule(
    MPSolutionDisplayRule.positionIndicator
  );
  await indicator.setIcon(POSITION_INDICATOR_ICON);
  await indicator.setIconSize({width: 30, height: 30});
}
