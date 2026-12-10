// Allowed front-end origins come from CLIENT_URL (comma separated)
const allowed = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((s) => s.trim());

const originOptions = {
  origin: (origin, callback) => {
    // Unknown origins get no CORS headers, so the browser blocks them (no server error)
    return callback(null, !origin || allowed.includes(origin));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
};

export default originOptions;
