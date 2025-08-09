const errorHandler = (err, req, res, next) => {
  console.error('🔥 Error:', err);

  // Default error
  let error = {
    statusCode: err.statusCode || 500,
    message: err.message || 'Internal server error'
  };

  // Mongoose/MongoDB errors
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = { statusCode: 400, message };
  }

  // MySQL errors
  if (err.code === 'ER_ACCESS_DENIED_ERROR') {
    error = { statusCode: 500, message: 'Database access denied' };
  }
  
  if (err.code === 'ER_BAD_DB_ERROR') {
    error = { statusCode: 500, message: 'Database not found' };
  }

  if (err.code === 'ECONNREFUSED') {
    error = { statusCode: 500, message: 'Database connection refused' };
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    error = { statusCode: 401, message: 'Invalid token' };
  }

  if (err.name === 'TokenExpiredError') {
    error = { statusCode: 401, message: 'Token expired' };
  }

  res.status(error.statusCode).json({
    error: error.message,
    success: false,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorHandler;