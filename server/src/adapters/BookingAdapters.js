function sub(tpl, {pickupLat,pickupLng,dropLat,dropLng}) {
  return tpl.replace('{pickupLat}',pickupLat.toFixed(6)).replace('{pickupLng}',pickupLng.toFixed(6))
            .replace('{dropLat}',dropLat.toFixed(6)).replace('{dropLng}',dropLng.toFixed(6));
}

function makeRedirectAdapter(serviceKey, config) {
  return {
    capabilities: () => ({ inAppBooking: false, deepLink: true }),
    prepare: (trip) => ({
      service: serviceKey, displayName: config.displayName,
      fareMin: trip.fareMin, fareMax: trip.fareMax,
      action: 'redirect',
      message: `You will be redirected to ${config.displayName} to complete your booking. Final price is set by ${config.displayName}.`
    }),
    book: (trip) => ({
      type: 'redirect',
      url: sub(config.deepLinks.nativeScheme, trip),
      fallbackUrl: sub(config.deepLinks.webFallback, trip)
    })
  };
}

export function getAdapter(serviceKey, rateCards) {
  const svc = rateCards.services[serviceKey];
  if (!svc) throw new Error(`Unknown service: ${serviceKey}`);
  if (serviceKey === 'nammaYatri' && process.env.BECKN_ENABLED === 'true') {
    // Beckn sandbox stub — falls back to redirect
    return makeRedirectAdapter(serviceKey, svc);
  }
  return makeRedirectAdapter(serviceKey, svc);
}
