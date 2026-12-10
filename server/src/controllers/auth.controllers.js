import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/user.js";
import formatResponse from "../utils/formatResponse.js";

export const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      throw new Error("email and password are required");
    }

    // Load the user together with the stored password hash
    const user = await User.findOne({ email: email.toLowerCase() }).select(
      "+password name email role profileImage"
    );

    if (!user) {
      throw new Error("your email or password is wrong!!");
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      throw new Error("your email or password is wrong!!");
    }

    const { _id, name, role, profileImage } = user;
    const loggedUser = { _id, name, email: user.email, role, profileImage };

    const token = jwt.sign(loggedUser, process.env.JWT_SECRETE, {
      expiresIn: "7d",
    });

    res.status(200).json({
      data: loggedUser,
      token,
      success: true,
      message: "login complete success",
    });
  } catch (error) {
    res
      .status(401)
      .json(
        formatResponse("[Error]: something went wrong ", false, error.message)
      );
  }
};

export const register = async (req, res) => {
  try {
    const payload = req.body;
    const salt = await bcrypt.genSalt(10);

    if (!payload) {
      throw new Error("payload data is missing!!");
    }


    const user = await User.findOne({ email: payload.email?.toLowerCase() });

    if (user) {
      throw new Error("this User is already exist!!");
    }
  
    const hash = await bcrypt.hash(payload.password, salt);

    const { profile, age, gender } = payload;
    const newUser = new User({
      name: payload.name,
      email: payload.email,
      age,
      gender,
      password: hash,
      profileImage: profile,
    });

    await newUser.save();

    const { password: _pw, ...safeUser } = newUser._doc;
    const token = jwt.sign(safeUser, process.env.JWT_SECRETE, {
      expiresIn: "7d",
    });
 

    const {
      _id,
      name,
      email,
      role,
      profileImage,
      address,
      isVerified,
      createdAt,
      updatedAt,
    } = newUser._doc;

    const registeredUser = {
      _id,
      name,
      email,
      role,
      profile: profileImage,
      address,
      isVerified,
      createdAt,
      updatedAt,
    };

    res.status(201).json({
      data: registeredUser,
      token,
      success: true,
      message: "a new User was registered  success",
    });
  } catch (error) {
    res
      .status(500)
      .json(
        formatResponse("[Error]: something went wrong ", false, error.message)
      );
  }
};
export const logout = async (req, res) => {
  try {
    res.clearCookie("authToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
      path: "/",
    });

    res.status(200).json(formatResponse("", true, "Logged out successfully"));
  } catch (error) {
    res
      .status(500)
      .json(formatResponse("internal server error", false, error.message));
  }
};

export const createDefaultAdmin = async (req, res) => {
  try {
    const random = Math.floor(Math.random() * 191) + 10;

    const hashedPassword = await bcrypt.hash("@Ranaa125", 10)

    const adminProfile =
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRLKYamkRB_qMHdd_HvhrxBlHhExgcAW6Mquw&s";
    const newUser = new User({
      name: `Administrator ${random}`,
      email: `admin${random}@gmail.com`,
      password: hashedPassword,
      role: "ADMIN",
      gender: "male",
      age: 23,
      profileImage: adminProfile,
    });

    await newUser.save();

    const payloadUser = newUser._doc;

    const { _id, name, email, age, gender, profileImage, role } = payloadUser;

    const token = jwt.sign(
      {
        _id,
        name,
        email,
        gender,
        age,
        role,
        profileImage,
      },
      process.env.JWT_SECRETE,
      {
        expiresIn: "7d",
      }
    );

    const registeredUser = {
      ...payloadUser,
    };

    res
      .status(201)
      .json(
        formatResponse(registeredUser, true, "a new Admin was created success")
      );
  } catch (error) {
    res
      .status(500)
      .json(formatResponse("internal server error", false, error.message));
  }
};
