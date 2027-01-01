let recentAddress: { point: string; address: string; expires: number } | undefined;

// Reuse a successful lookup on repeated submissions at the same GPS point.
export async function lookupGpsAddress(latitude: number, longitude: number): Promise<string> {
  const point = latitude + ',' + longitude;
  if (recentAddress?.point === point && Date.now() < recentAddress.expires) {
    return recentAddress.address;
  }
  const params = new URLSearchParams({
    format: 'json', lat: String(latitude), lon: String(longitude),
    zoom: '18', 'accept-language': 'en',
  });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);
  try {
    const response = await fetch('https://nominatim.openstreetmap.org/reverse?' + params, {
      signal: controller.signal,
    });
    if (!response.ok) return '';
    const { display_name } = await response.json();
    const address = typeof display_name === 'string' ? display_name.trim() : '';
    if (!address || address.startsWith('=')) return '';
    recentAddress = {point, address, expires: Date.now() + 60000};
    return address;
  } catch {
    return '';
  } finally {
    clearTimeout(timeout);
  }
}
