const express = require("express");
const router = express.Router();
const upload = require("../middleware/uploadMiddleware");
const { uploadPropertyImages } = require("../controllers/uploadController");

const {
  getMyProperties,
  getPropertyById,
  getProperties,
  createProperty,
  updateProperty,
  deleteProperty,
} = require("../controllers/propertyController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

router.get("/", getProperties);
router.post(
  "/upload-images",
  protect,
  authorizeRoles("owner"),
  upload.array("images", 5),
  uploadPropertyImages
);
router.get(
  "/owner/my-properties",
  protect,
  authorizeRoles("owner"),
  getMyProperties
);
router.put("/:id", protect, authorizeRoles("owner"), updateProperty);
router.delete("/:id", protect, authorizeRoles("owner"), deleteProperty);
router.get("/:id", getPropertyById);

// Only authenticated owners can create properties
router.post(
  "/",
  protect,
  authorizeRoles("owner"),
  createProperty
);

module.exports = router;
