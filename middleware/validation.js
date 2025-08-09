const { body, query, validationResult } = require('express-validator');

// Validation for adding school
const validateAddSchool = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('School name is required')
    .isLength({ min: 2, max: 255 })
    .withMessage('School name must be between 2 and 255 characters')
    .matches(/^[a-zA-Z0-9\s\-\.,'&]+$/)
    .withMessage('School name contains invalid characters'),

  body('address')
    .trim()
    .notEmpty()
    .withMessage('Address is required')
    .isLength({ min: 10, max: 500 })
    .withMessage('Address must be between 10 and 500 characters'),

  body('latitude')
    .notEmpty()
    .withMessage('Latitude is required')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be a valid number between -90 and 90'),

  body('longitude')
    .notEmpty()
    .withMessage('Longitude is required')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be a valid number between -180 and 180'),

  // Middleware to handle validation errors
  (req, res, next) => {
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
      const formattedErrors = errors.array().map(error => ({
        field: error.path,
        message: error.msg,
        value: error.value
      }));

      return res.status(400).json({
        error: 'Validation failed',
        message: 'Please check the provided data and try again',
        success: false,
        details: formattedErrors
      });
    }
    
    next();
  }
];

// Validation for listing schools
const validateListSchools = [
  query('latitude')
    .notEmpty()
    .withMessage('User latitude is required')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be a valid number between -90 and 90'),

  query('longitude')
    .notEmpty()
    .withMessage('User longitude is required')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be a valid number between -180 and 180'),

  // Middleware to handle validation errors
  (req, res, next) => {
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
      const formattedErrors = errors.array().map(error => ({
        field: error.path,
        message: error.msg,
        value: error.value
      }));

      return res.status(400).json({
        error: 'Validation failed',
        message: 'Please provide valid latitude and longitude coordinates',
        success: false,
        details: formattedErrors,
        example: '?latitude=40.7128&longitude=-74.0060'
      });
    }
    
    next();
  }
];

module.exports = {
  validateAddSchool,
  validateListSchools
};

