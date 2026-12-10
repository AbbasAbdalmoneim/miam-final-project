import jwt from "jsonwebtoken";
import formatResponse from "../utils/formatResponse.js";

const getToken = (req) => {
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) return header.slice(7);
  const cookie = req.headers.cookie || "";
  const match = cookie.match(/authToken=([^;]+)/);
  return match ? match[1] : null;
};



const verifyAccessToken = async (req, res, next) => {
  try {
    const token = getToken(req);

    if (!token) {
      throw new Error("token is missing!!");
    }

    const decode = jwt.verify(token, process.env.JWT_SECRETE);


    req.user = decode;
    next();
  } catch (error) {
    res
      .status(401)
      .json(formatResponse("Auth middleware error", false, error.message));
  }
};

export default verifyAccessToken;
