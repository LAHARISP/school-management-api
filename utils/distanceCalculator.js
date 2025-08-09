/**
 * Calculate the distance between two points on Earth using the Haversine formula
 * @param {number} lat1 - Latitude of point 1
 * @param {number} lng1 - Longitude of point 1  
 * @param {number} lat2 - Latitude of point 2
 * @param {number} lng2 - Longitude of point 2
 * @returns {number} - Distance in kilometers
 */
function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Radius of the Earth in kilometers
  
  // Convert latitude and longitude from degrees to radians
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  
  // Haversine formula
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
            
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  
  // Distance in kilometers
  const distance = R * c;
  
  return distance;
}

/**
 * Convert degrees to radians
 * @param {number} degrees - Angle in degrees
 * @returns {number} - Angle in radians
 */
function toRadians(degrees) {
  return degrees * (Math.PI / 180);
}

/**
 * Calculate distance between multiple points and a reference point
 * @param {number} refLat - Reference point latitude
 * @param {number} refLng - Reference point longitude
 * @param {Array} points - Array of points with lat, lng properties
 * @returns {Array} - Array of points with calculated distances
 */
function calculateMultipleDistances(refLat, refLng, points) {
  return points.map(point => ({
    ...point,
    distance: calculateDistance(refLat, refLng, point.latitude, point.longitude)
  })).sort((a, b) => a.distance - b.distance);
}

module.exports = {
  calculateDistance,
  calculateMultipleDistances,
  toRadians
};