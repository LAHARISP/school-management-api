const pool = require('../config/database');
const { calculateDistance } = require('../utils/distanceCalculator');

class SchoolController {
  // Add new school
  static async addSchool(req, res) {
    const connection = await pool.getConnection();
    
    try {
      const { name, address, latitude, longitude } = req.body;

      // Prevent duplicates: same name and address (case-insensitive)
      const [existing] = await connection.execute(
        'SELECT id FROM schools WHERE LOWER(name) = LOWER(?) AND LOWER(address) = LOWER(?) LIMIT 1',
        [name, address]
      );
      if (existing.length > 0) {
        return res.status(409).json({
          error: 'Duplicate entry',
          message: 'A school with the same name and address already exists',
          success: false
        });
      }

      // Insert school into database
      const [result] = await connection.execute(
        'INSERT INTO schools (name, address, latitude, longitude) VALUES (?, ?, ?, ?)',
        [name, address, parseFloat(latitude), parseFloat(longitude)]
      );

      const newSchool = {
        id: result.insertId,
        name,
        address,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        created_at: new Date().toISOString()
      };

      res.status(201).json({
        message: 'School added successfully! 🎉',
        success: true,
        data: newSchool
      });

    } catch (error) {
      console.error('Add School Error:', error);
      
      // Handle specific database errors
      if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
          error: 'Duplicate entry',
          message: 'A school with similar details already exists',
          success: false
        });
      }

      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to add school. Please try again later.',
        success: false
      });
    } finally {
      connection.release();
    }
  }

  // List schools sorted by proximity
  static async listSchools(req, res) {
    const connection = await pool.getConnection();
    
    try {
      const { latitude: userLat, longitude: userLng } = req.query;
      const userLatFloat = parseFloat(userLat);
      const userLngFloat = parseFloat(userLng);

      // Fetch all schools from database
      const [schools] = await connection.execute(
        'SELECT id, name, address, latitude, longitude, created_at FROM schools ORDER BY created_at DESC'
      );

      if (schools.length === 0) {
        return res.json({
          message: 'No schools found in the database',
          success: true,
          data: [],
          count: 0
        });
      }

      // Calculate distance and sort by proximity
      const schoolsWithDistance = schools.map(school => {
        const latitude = typeof school.latitude === 'number' ? school.latitude : parseFloat(school.latitude);
        const longitude = typeof school.longitude === 'number' ? school.longitude : parseFloat(school.longitude);
        const distance = calculateDistance(
          userLatFloat,
          userLngFloat,
          latitude,
          longitude
        );

        return {
          ...school,
          latitude,
          longitude,
          distance_km: Math.round(distance * 100) / 100 // Round to 2 decimal places
        };
      });

      // Sort by distance (closest first)
      schoolsWithDistance.sort((a, b) => a.distance_km - b.distance_km);

      res.json({
        message: 'Schools retrieved successfully! 📍',
        success: true,
        data: schoolsWithDistance,
        count: schoolsWithDistance.length,
        user_location: {
          latitude: userLatFloat,
          longitude: userLngFloat
        }
      });

    } catch (error) {
      console.error('List Schools Error:', error);
      
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to retrieve schools. Please try again later.',
        success: false
      });
    } finally {
      connection.release();
    }
  }
}

module.exports = SchoolController;