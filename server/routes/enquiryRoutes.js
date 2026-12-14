
const express = require("express");
const router = express.Router();

const {
  createEnquiry,
  getTenantEnquiries,
  getOwnerEnquiries,
  getOwnerEnquiryById,
  updateEnquiryStatus,
} = require("../controllers/enquiryController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// Tenant: Submit a property enquiry
router.post(
  "/",
  protect,
  authorizeRoles("tenant"),
  createEnquiry
);

// Tenant: View enquiries submitted by the logged-in tenant
router.get(
  "/tenant",
  protect,
  authorizeRoles("tenant"),
  getTenantEnquiries
);

// Owner: View enquiries received for owned properties
router.get(
  "/owner",
  protect,
  authorizeRoles("owner"),
  getOwnerEnquiries
);

// Owner: View a specific enquiry
router.get(
  "/owner/:enquiryId",
  protect,
  authorizeRoles("owner"),
  getOwnerEnquiryById
);

// Owner: Update enquiry status
router.patch(
  "/owner/:enquiryId/status",
  protect,
  authorizeRoles("owner"),
  updateEnquiryStatus
);

module.exports = router;
