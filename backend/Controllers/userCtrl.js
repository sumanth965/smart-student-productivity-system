const mongoose = require('mongoose');
const User = require('../Model/user');
const jwt = require('jsonwebtoken');

const normalizeEmail = (email = '') => email.toLowerCase().trim();
const isValidObjectId = (id) => mongoose.isValidObjectId(id);

const generateToken = (userId, role) => {
  return jwt.sign(
    { id: userId, role },
    process.env.JWT_SECRET || 'fallback_secret',
    { expiresIn: '7d' }
  );
};

// Register User
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password, usn } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email and password' });
    }

    const normalizedEmail = normalizeEmail(email);

    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      return res.status(409).json({ message: 'User already exists with this email' });
    }

    const user = new User({ name, email: normalizedEmail, password, usn });
    await user.save();

    const token = generateToken(user._id, user.role);

    return res.status(201).json({
      message: 'User registered successfully',
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Login User (supports email or student loginId/USN)
exports.loginUser = async (req, res) => {
  try {
    const { email, loginId, identifier, password } = req.body;
    const rawIdentifier = (identifier || loginId || email || '').trim();

    if (!rawIdentifier || !password) {
      return res.status(400).json({ message: 'Please provide email/login ID and password' });
    }

    const normalizedEmail = normalizeEmail(rawIdentifier);
    const upperIdentifier = rawIdentifier.toUpperCase();

    const user = await User.findOne({
      $or: [
        { email: normalizedEmail },
        { loginId: rawIdentifier },
        { loginId: upperIdentifier },
        { usn: upperIdentifier },
      ],
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (user.status === 'Suspended' || user.isActive === false) {
      return res.status(403).json({ message: 'Account is suspended. Please contact your administrator.' });
    }

    const isMatch = user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user._id, user.role);

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get All Users
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    return res.status(200).json(users);
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get User By ID
exports.getUserById = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update User
exports.updateUser = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const allowedFields = [
      'name',
      'email',
      'password',
      'usn',
      'phone',
      'rollNo',
      'class',
      'section',
      'joinYear',
      'passoutYear',
      'parentPhone',
      'notes',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (field === 'email') {
          const normalized = normalizeEmail(req.body.email);
          user.email = normalized || undefined;
        } else {
          user[field] = req.body[field];
        }
      }
    }

    // Saving through the document ensures pre('save') password hashing runs
    await user.save();

    const safeUser = user.toObject({ versionKey: false });
    delete safeUser.password;

    return res.status(200).json({ message: 'User updated successfully', user: safeUser });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete User
exports.deleteUser = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};
