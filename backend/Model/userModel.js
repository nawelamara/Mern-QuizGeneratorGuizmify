const mongoose = require("mongoose");
const validator = require("validator");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Name is required !!!!"],
  },
  email: {
    type: String,
    required: [true, "The email is required"],
    unique: true,
    trim: true,
    lowercase: true,
    validate: [validator.isEmail, "Email is not valid !!!!"],
  },
  role: {
    type: String,
    enum: ["user", "admin","teacher"],
    default: "user",
  },
  password: {
    required: [true, "Password is required !!!!!!!"],
    type: String,
    select: false,
    minlength: 8,
  },

/*   confirmPassword: {
    type: String,
    validate: {
      validator: function (cPass) {
        return cPass === this.password;
      },
      message: "Password and confirmPassword do not match",
    },
  },
 */
  age: {
    type: Number,
  },
  created_at: {
    type: Date,
    default: Date.now(),
  },

  update_pass_date: {
    type: Date,
    default: Date.now(),
  },
  quizScores: [
    {
      quiz: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
      score: { type: Number, required: true },
      results: { type: Object }, // To store detailed results (e.g., correct/incorrect answers)
      submittedAt: { type: Date, default: Date.now },
    },
  ],
});

// 🔹 Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  console.log("Hashing password for:", this.email); // DEBUG LINE
  this.password = await bcrypt.hash(this.password, 12);
  next();
});


userSchema.methods.verifPass = async function (enteredPass, hashedPass) {
  return await bcrypt.compare(enteredPass, hashedPass);
};

userSchema.methods.changedPasswordTime = function (JWTiat) {
  return JWTiat > parseInt(this.update_pass_date.getTime() / 1000);
};

userSchema.methods.validTokenDate = function (JWTDate) {
  const dataPass = parseInt(this.update_pass_date.getTime() / 1000);
  return JWTDate < dataPass;
};

const User = mongoose.model("User", userSchema);
module.exports = User;
