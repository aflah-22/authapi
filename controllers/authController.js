const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const SECRET = "mysecretkey";

// SIGNUP
exports.signup = async (req, res) => {

  try {

    const {
      first_name,
      last_name,
      dob,
      address,
      place,
      city,
      district,
      state,
      email,
      phone,
      password
    } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    await db.query(
      `INSERT INTO users 
      (first_name,last_name,dob,address,place,city,district,state,email,phone,password)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [
        first_name,
        last_name,
        dob,
        address,
        place,
        city,
        district,
        state,
        email,
        phone,
        hashedPassword
      ]
    );

    res.status(201).json({
      message: "User created successfully"
    });

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

};


// LOGIN
exports.login = async (req, res) => {

  try {

    const { email, password } = req.body;

    const user = await db.query(
      "SELECT * FROM users WHERE email=$1",
      [email]
    );

    if (user.rows.length === 0) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    const validPassword = await bcrypt.compare(
      password,
      user.rows[0].password
    );

    if (!validPassword) {
      return res.status(401).json({
        message: "Invalid password"
      });
    }

    const token = jwt.sign(
      { id: user.rows[0].id },
      "mysecretkey",
      { expiresIn: "1h" }
    );

    res.json({
      message: "Login successful",
      token
    });

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

};