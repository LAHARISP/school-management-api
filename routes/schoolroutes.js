const express = require('express');
const SchoolController = require('../controllers/schoolcontroller');
const { validateAddSchool, validateListSchools } = require('../middleware/validation');

const router = express.Router();

// Add school route
router.post('/addSchool', validateAddSchool, SchoolController.addSchool);

// List schools route  
router.get('/listSchools', validateListSchools, SchoolController.listSchools);

module.exports = router;