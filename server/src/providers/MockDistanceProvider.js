function haversine(lat1,lng1,lat2,lng2){
  const R=6371,r=d=>d*Math.PI/180,dLat=r(lat2-lat1),dLng=r(lng2-lng1);
  const a=Math.sin(dLat/2)**2+Math.cos(r(lat1))*Math.cos(r(lat2))*Math.sin(dLng/2)**2;
  return R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
}
function speed(dt){ const h=dt.getHours(); return h>=6&&h<10?20:h>=17&&h<21?18:30; }

export const MockDistanceProvider = {
  async getDistance(o, d, dt=new Date()) {
    const distanceKm = haversine(o.lat,o.lng,d.lat,d.lng)*1.3;
    const durationMinutes = (distanceKm/speed(dt))*60;
    return { distanceKm, durationMinutes };
  }
};
