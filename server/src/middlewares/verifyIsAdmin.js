import jwt from "jsonwebtoken";
import formatResponse from "../utils/formatResponse.js";

const getToken = (req) => {
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) return header.slice(7);
  const cookie = req.headers.cookie || "";
  const match = cookie.match(/authToken=([^;]+)/);
  return match ? match[1] : null;
};



const verifyIsAdmin = async (req, res, next) => {
  try {
    // get the token from req headers or cookies
    const token = getToken(req);

    if (!token) {
      throw new Error("token is missing!!");
    } 


    const payload = jwt.verify(token, process.env.JWT_SECRETE);

    if (!payload) {
      throw new Error("not payload returns");
    }

    if (payload.role !== "ADMIN") {
      throw new Error("only admins can access this!!");
    }

    req.user = payload;

    next();
  } catch (error) {
    res
      .status(401)
      .json(formatResponse("Auth middleware error", false, error.message));
  }
};

export default verifyIsAdmin;
