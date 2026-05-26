const DEFAULT_LOCATION = {
  userLat: 37.5665,
  userLon: 126.978,
};

export function getCurrentLocation() {
  return new Promise<typeof DEFAULT_LOCATION>((resolve) => {
    if (!navigator.geolocation) {
      resolve(DEFAULT_LOCATION);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          userLat: position.coords.latitude,
          userLon: position.coords.longitude,
        });
      },
      () => {
        resolve(DEFAULT_LOCATION);
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 30000,
      },
    );
  });
}
