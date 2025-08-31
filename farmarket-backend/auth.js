const jwt       = require('jsonwebtoken');
const secretKey = process.env.JWT_SECRET;

if (!secretKey) {
  throw new Error('JWT_SECRET environment variable not set!');
}

// JWT TOKEN CREATION
exports.createAccessToken = (user) => {
  return jwt.sign(
    {id: user._id, role: user.role, isApproved: user.isApproved},
    secretKey,
    {expiresIn: '1d'}
  );
};

// VERIFY USER
exports.verify = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({error: 'No token provided.'});

  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({error: 'Invalid token!'});

  try {
    const decoded = jwt.verify(token, secretKey);
    req.user = decoded;
    next();
  } catch (err) {
    console.error('JWT verify error:', err);
    return res.status(401).json({error: 'Unauthorized!'});
  }
};

// VERIFY FARMER
exports.verifyFarmer = (req, res, next) => {
  if (!req.user || req.user.role !== 'Farmer') {
    return res.status(403).json({error: 'Farmer access required!'});
  }
  next();
};

// VERIFY ADMIN
exports.verifyAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'Admin') {
    return res.status(403).json({error: 'Admin access required!'});
  }
  next();
};
