// Resolve the device location once per submission, independently of the company address.
export async function lookupGpsAddress(latitude: number, longitude: number): Promise<string> {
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
    return address.startsWith('=') ? '' : address;
  } catch {
    return '';
  } finally {
    clearTimeout(timeout);
  }
}
