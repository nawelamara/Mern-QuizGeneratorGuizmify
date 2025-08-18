const User = require("../Model/userModel");
const jwt = require("jsonwebtoken");

const { promisify } = require("util");

const createToken = (name, id, email, role) => {
  return jwt.sign(
    {
      _id: id,
      name: name,
      email: email,
      role: role
    },
    process.env.SECRET_KEY,
    {
      expiresIn: "30d",
    }
  );
};


    exports.signup = async (req, res) => {
      try {
          console.log("📩 Signup request received:", req.body); // ✅ Log des données reçues
  
          const { name, email, password } = req.body;
  
          if (!name || !email || !password) {
              return res.status(400).json({ status: "fail", message: "All fields are required" });
          }
  
          const newUser = await User.create({ name, email, password });
  
          const token = createToken(newUser.name, newUser._id, newUser.email, newUser.role);
  
          res.status(201).json({
              status: "success",
              message: "User created successfully",
              token,
              data: { user: newUser },
          });
      } catch (err) {
          console.error("❌ Signup Error:", err);
          res.status(400).json({ status: "fail", message: err.message });
      }
  };
  exports.login = async (req, res) => {
    try {
      const { email, password } = req.body;
      console.log("Requête reçue :", email, password); // Vérifie les valeurs reçues
  
      if (!email || !password) {
        console.log("Email ou mot de passe manquant");
        return res.status(400).json({
          status: "fail",
          message: "Email and password are required"
        });
      }
  
      // Find the user and ensure we select the password field
      const user = await User.findOne({ email}).select("+password");
      
      console.log("Utilisateur trouvé :", user); // Vérifie si l'utilisateur existe
  
      if (!user) {
        console.log("Échec de connexion : mauvais email");
        return res.status(400).json({
          status: "fail",
          message: "Email or password incorrect"
        });
      }
      console.log("Utilisateur trouvé :", user);
      // ✅ FIX: Await the password verification function
      if (!(await user.verifPass(password, user.password))) {
        console.log("Échec de connexion : mauvais mot de passe");
        return res.status(401).json({
          status: "fail",
          message: "Email or password incorrect",
        });
      }
  
      // Generate JWT token
      const token = createToken(user.name, user._id, user.email, user.role);
      console.log("Token généré :", token);
  
      res.status(200).json({
        status: "success",
        message: "Logged in",
        token,
        role: user.role,
        data: { user },
      });
    } catch (err) {
      console.error("Erreur serveur :", err); // Affiche l'erreur côté backend
      res.status(500).json({
        status: "fail",
        message: "Internal server error",
      });
    }
  };
  
  exports.protectionMW = async (req, res, next) => {
    try {
      let token;
      // 1) thabat si el user connecter ou bien non
      if (
        req.headers.authorization &&
        req.headers.authorization.startsWith("Bearer")
      ) {
        token = req.headers.authorization.split(" ")[1];
      }
      if (!token) {
        return res.status(401).json({
          status: "fail",
          message: "you have to be logged in !!!!",
        });
      }
      // 2) thabat si el token valid ou bien lé
  
      let myToken = await promisify(jwt.verify)(token, process.env.SECRET_KEY);
      console.log(myToken);
  
      // 3) thabat el user mizel mawjoub ou bien lé
      const myUser = await User.findById(myToken._id);
      if (!myUser) {
        return res.status(401).json({
          status: "fail",
          message: "User is no longer exists !!!!",
        });
      }
      // 4) thabt si el user badal el pass mte3ou ba3d ma sna3 el token ou bien lé
  
      if (myUser.validTokenDate(myToken.iat)) {
        return res.status(401).json({
          status: "fail",
          message: "token no longer valid !!!!",
        });
      }
      req.user = myUser;
      next();
    } catch (error) {
      res.status(400).json({
        status: "fail",
        message: error,
      });
    }
  };
  
  exports.howCanDo = (...roles) => {
    return async (req, res, next) => {
      try {
        console.log(roles);
        if (!roles.includes(req.user.role)) {
          return res.status(401).json({
            status: "fail",
            message: "you can not do this !!!!",
          });
        }
        next();
      } catch (error) {
        res.status(400).json({
          status: "fail",
          message: error,
        });
      }
    };
  };