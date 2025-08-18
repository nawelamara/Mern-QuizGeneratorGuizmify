const User = require("../Model/userModel");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Validate required fields
    if (!name || !email || !password || !role) {
      return res.status(400).json({
        status: "fail",
        message: "Missing required fields: name, email, password, and role are required",
      });
    }

    // Validate role
    if (!["user", "admin", "teacher"].includes(role)) {
      return res.status(400).json({
        status: "fail",
        message: "Invalid role. Must be one of: user, admin, teacher",
      });
    }

    // Check if email already exists (case-insensitive)
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        status: "fail",
        message: "Email already exists",
      });
    }

    // Create the user (pre-save hook will hash the password)
    const newUser = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role,
    });

    // Generate a token with fallback secret (for testing)
    const secret = process.env.JWT_SECRET || "fallback-secret-key"; // Replace with proper env in production
    const token = jwt.sign({ id: newUser._id }, secret, {
      expiresIn: process.env.JWT_EXPIRES_IN || "90d",
    });

    res.status(201).json({
      status: "success",
      data: {
        user: newUser,
        token,
      },
    });
  } catch (err) {
    if (err.code === 11000) {
      // Handle MongoDB duplicate key error
      const field = Object.keys(err.keyValue)[0];
      const value = err.keyValue[field];
      return res.status(400).json({
        status: "fail",
        message: `Duplicate value: ${value} for field ${field}. Please use a unique ${field}.`,
      });
    }
    res.status(400).json({
      status: "fail",
      message: err.message || "Error creating user",
    });
  }
};

// ... (rest of the exports remain the same as previously provided)

// ... (rest of the exports remain the same as previously provided)
exports.getAllUsers = async (req, res) => {
  try {
    console.log('getAllUsers - Request query:', req.query);

    let query = User.find();

    // Search filter by name or email
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, "i");
      query = query.or([
        { name: searchRegex },
        { email: searchRegex },
      ]);
      console.log('Filtering by search:', req.query.search);
    }

    // Optional filtering by role
    if (req.query.role) {
      query = query.where("role").equals(req.query.role);
      console.log('Filtering by role:', req.query.role);
    }

    // Optional pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    query = query.skip(startIndex).limit(limit);
    console.log('Pagination - Page:', page, 'Limit:', limit, 'StartIndex:', startIndex, 'EndIndex:', endIndex);

    // Optional sorting
    if (req.query.sort) {
      const sortBy = req.query.sort.split(",").join(" ");
      query = query.sort(sortBy);
      console.log('Sorting by:', sortBy);
    } else {
      query = query.sort('-created_at'); // Default sort by created_at descending
    }

    const users = await query;
    const total = await User.countDocuments(req.query.search ? {
      $or: [
        { name: new RegExp(req.query.search, "i") },
        { email: new RegExp(req.query.search, "i") },
      ]
    } : {});

    console.log('Fetched users:', users.map(user => ({ _id: user._id, name: user.name, role: user.role })));

    res.status(200).json({
      status: "success",
      result: users.length,
      total: total,
      page: page,
      pages: Math.ceil(total / limit),
      data: { users },
    });
  } catch (err) {
    console.error("Error in getAllUsers:", err);
    res.status(400).json({
      status: "fail",
      message: err.message || "Error fetching users",
    });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    res.status(200).json({
      status: "success",
      data: { user },
    });
  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err,
    });
  }
};

// Update User
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, password, role } = req.body;

    // Find the user
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        status: "fail",
        message: "User not found",
      });
    }

    console.log('Update request body:', req.body);
    console.log('User before update:', user);

    // Only update fields that are provided
    if (name) user.name = name;
    if (email) user.email = email;
    if (role) user.role = role;

    // Only update password if provided and not empty
    if (password && password.trim() !== '') {
      user.password = password; // Pre-save middleware will hash it
    }

    // Save to trigger middleware (e.g., password hashing)
    await user.save();

    console.log('User after update:', user);

    res.status(202).json({
      status: "success",
      data: { updatedUser: user },
    });
  } catch (err) {
    console.error('Error updating user:', err);
    res.status(400).json({
      status: "fail",
      message: err.message,
    });
  }
};

// Delete User

exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.status(200).json({ status: "success" });

  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err,
    });
  }
};