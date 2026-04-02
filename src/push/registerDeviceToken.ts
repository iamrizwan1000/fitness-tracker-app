import { Platform } from 'react-native';
import { postDeviceToken } from '../api/engagementApi';

/**
 * Sends the native push token to `POST /device-tokens`.
 * Call when you obtain a device token (FCM/APNs/Expo). No-op if auth or token is missing.
 */
export async function registerDeviceTokenWithBackend(
  authToken: string | null,
  nativeDeviceToken: string | null | undefined,
): Promise<void> {
  if (!authToken || !nativeDeviceToken?.trim()) {
    return;
  }
  const platform = Platform.OS === 'ios' ? 'ios' : 'android';
  await postDeviceToken(authToken, {
    token: nativeDeviceToken.trim(),
    platform,
  });
}
