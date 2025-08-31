const User   = require('../models/User');
const bcrypt = require('bcrypt');
const path   = require('path');
const fs     = require('fs');

// REGISTER
exports.registerUser = async (req, res) => {
  try {
    const { firstName, lastName, email, contactNumber, address, password } = req.body;

    const existingUser = await User.findOne({
      $or: [{ email: email || null }, { contactNumber }],
    });
    if (existingUser)
      return res.status(400).json({ error: 'Email or contact number already exists!' });

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      firstName,
      lastName,
      email,
      contactNumber,
      address,
      password: hashedPassword,
      role: 'Consumer',
      isApproved: false,
      verificationImage: [],
      verificationNote: '',
    });

    await newUser.save();

    res.status(201).json({
      message: 'Registered successfully!',
      user: {
        _id: newUser._id,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        email: newUser.email,
        contactNumber: newUser.contactNumber,
        address: newUser.address,
        role: newUser.role,
        isApproved: newUser.isApproved,
      },
    });
  } catch (err) {
    console.error('Register error!', err);
    res.status(500).json({ error: 'Server error!' });
  }
};

// LOGIN
exports.loginUser = async (req, res) => {
  try {
    const { identifier, password } = req.body;
    if (!identifier || !password)
      return res.status(400).json({ error: 'Please provide credentials.' });

    const user = await User.findOne({
      $or: [{ email: identifier }, { contactNumber: identifier }],
    });

    if (!user) return res.status(401).json({ error: 'User not found!' });

    let isMatch = false;

    if (user.password) {
      if (user.password.startsWith('$2b$')) {
        isMatch = await bcrypt.compare(password, user.password);
      } else {
        isMatch = password === user.password;
      }
    }

    if (!isMatch) return res.status(401).json({ error: 'Incorrect Password!' });

    // createAccessToken function assumed imported from your auth module
    const { createAccessToken } = require('../auth');
    const token = createAccessToken(user);

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        contactNumber: user.contactNumber,
        address: user.address,
        defaultAddress: user.defaultAddress || '',
        role: user.role,
        isApproved: user.isApproved,
        avatar: user.avatar || '',
        appliedFarmer: user.appliedFarmer || false,
      },
    });
  } catch (err) {
    console.error('Login error!', err);
    res.status(500).json({ error: 'Server error!' });
  }
};

// PROFILE GET
exports.profileUser = async (req, res) => {
  try {
    const userID = req.user.id;
    const user = await User.findById(userID).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found!' });

    res.status(200).json({ user });
  } catch (err) {
    console.error('Profile error!', err);
    res.status(500).json({ error: 'Server error!' });
  }
};

// PROFILE UPDATE
exports.updateProfileUser = async (req, res) => {
  try {
    const userID = req.user.id;
    const user = await User.findById(userID);
    if (!user) return res.status(404).json({ error: 'User not found!' });

    const { email, address, contactNumber, defaultAddress } = req.body;

    if (email !== undefined) user.email = email;
    if (address !== undefined) user.address = address;
    if (contactNumber !== undefined) user.contactNumber = contactNumber;
    if (defaultAddress !== undefined) user.defaultAddress = defaultAddress;

    // Avatar upload middleware saves file in req.file
    if (req.file) {
      user.avatar = req.file.filename;
    }

    await user.save();

    const updatedUser = user.toObject();
    delete updatedUser.password;

    res.json({ message: 'Profile updated successfully!', user: updatedUser });
  } catch (err) {
    console.error('Profile update error!', err);
    res.status(500).json({ error: 'Server error!' });
  }
};

// APPLY FARMER
exports.applyFarmer = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found!' });

    if (user.appliedFarmer) {
      return res.status(400).json({ error: 'Already applied. Please wait for approval.' });
    }

    const verificationNote = req.body.verificationNote || '';

    let base64Files = req.body.verificationImage;
    if (!base64Files) base64Files = [];

    if (!Array.isArray(base64Files)) {
      base64Files = [base64Files];
    }

    const uploadDir = path.join(__dirname, '../uploads/farmer-docs');

    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const savedFilenames = [];

    for (const base64String of base64Files) {
      const matches = base64String.match(/^data:(.+);base64,(.+)$/);
      if (!matches) continue;

      const mimeType = matches[1];
      const ext = mimeType.split('/')[1];

      const allowedTypes = ['jpeg', 'jpg', 'png', 'pdf'];
      if (!allowedTypes.includes(ext.toLowerCase())) continue;

      const data = matches[2];
      const buffer = Buffer.from(data, 'base64');

      const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}.${ext}`;
      const filepath = path.join(uploadDir, filename);
      fs.writeFileSync(filepath, buffer);

      savedFilenames.push(filename);
    }

    user.appliedFarmer = true;
    user.isApproved = false;
    user.verificationNote = verificationNote;
    user.verificationImage = savedFilenames;

    await user.save();

    res.json({ message: 'Farmer application submitted.', user });
  } catch (err) {
    console.error('Applying error!', err);
    res.status(500).json({ error: 'Server error!' });
  }
};

// PENDING FARMERS (ADMIN ONLY)
exports.pendingFarmers = async (req, res) => {
  try {
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Access Denied!' });
    }

    const applicants = await User.find({ appliedFarmer: true }).select('-password');

    const baseUrl = `${req.protocol}://${req.get('host')}/uploads/farmer-docs/`;

    const applicantsWithUrls = applicants.map(applicant => {
      const docsWithUrl = applicant.verificationImage.map(filename => baseUrl + filename);
      return {
        ...applicant.toObject(),
        verificationImageUrls: docsWithUrl,
      };
    });

    res.json({ applicants: applicantsWithUrls });
  } catch (err) {
    console.error('Farmer applicants error!', err);
    res.status(500).json({ error: 'Server error!' });
  }
};

// APPROVE FARMER (ADMIN ONLY)
exports.approveFarmer = async (req, res) => {
  try {
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Access Denied!' });
    }

    const { userID } = req.params;
    const user = await User.findById(userID);
    if (!user) return res.status(404).json({ error: 'User not found!' });

    user.role = 'Farmer';
    user.isApproved = true;
    user.appliedFarmer = false; // reset flag since approved

    await user.save();

    res.json({ message: 'Farmer approved successfully!', user });
  } catch (err) {
    console.error('Approve farmer error!', err);
    res.status(500).json({ error: 'Server error!' });
  }
};

// REJECT FARMER (ADMIN ONLY)
exports.rejectFarmer = async (req, res) => {
  try {
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Access Denied!' });
    }

    const { userID } = req.params;
    const user = await User.findById(userID);
    if (!user) return res.status(404).json({ error: 'User not found!' });

    user.role = 'Consumer';
    user.isApproved = false;
    user.appliedFarmer = false;
    user.verificationImage = [];
    user.verificationNote = '';

    await user.save();

    res.json({ message: 'Farmer application rejected!', user });
  } catch (err) {
    console.error('Reject farmer error!', err);
    res.status(500).json({ error: 'Server error!' });
  }
};