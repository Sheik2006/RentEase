const mongoose = require("mongoose");
const Enquiry = require("../models/Enquiry");
const Property = require("../models/Property");

const createEnquiry = async (req, res) => {
  try {
    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body) ||
      Object.keys(req.body).some((field) => !["property", "message"].includes(field))
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide only property and message",
      });
    }

    const { property, message } = req.body;

    if (!property || !mongoose.isObjectIdOrHexString(property)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID",
      });
    }

    if (
      typeof message !== "string" ||
      message.trim().length < 2 ||
      message.trim().length > 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "Message must be between 2 and 2000 characters",
      });
    }

    const propertyDocument = await Property.findById(property);

    if (!propertyDocument) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    if (propertyDocument.owner.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "Owners cannot enquire about their own property",
      });
    }

    const enquiry = await Enquiry.create({
      property: propertyDocument._id,
      tenant: req.user._id,
      owner: propertyDocument.owner,
      message: message.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Enquiry submitted successfully",
      enquiry,
    });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry data",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to submit enquiry",
    });
  }
};

const getTenantEnquiries = async (req, res) => {
  try {
    const enquiries = await Enquiry.find({ tenant: req.user._id })
      .populate("property", "title city locality monthlyRent images")
      .populate("owner", "name email phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: enquiries.length,
      enquiries,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch your enquiries",
    });
  }
};


const getOwnerEnquiries = async (req, res) => {
  try {
    const enquiries = await Enquiry.find({ owner: req.user._id })
      .populate("property", "title city locality monthlyRent")
      .populate("tenant", "name email phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: enquiries.length,
      enquiries,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch enquiries",
    });
  }
};

const getOwnerEnquiryById = async (req, res) => {
  const { enquiryId } = req.params;

  if (!mongoose.isObjectIdOrHexString(enquiryId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid enquiry ID",
    });
  }

  try {
    const enquiry = await Enquiry.findOne({
      _id: enquiryId,
      owner: req.user._id,
    })
      .populate("property", "title city locality monthlyRent")
      .populate("tenant", "name email phone");

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found",
      });
    }

    return res.status(200).json({
      success: true,
      enquiry,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch enquiry",
    });
  }
};

const updateEnquiryStatus = async (req, res) => {
  const { enquiryId } = req.params;

  if (!mongoose.isObjectIdOrHexString(enquiryId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid enquiry ID",
    });
  }

  if (
    !req.body ||
    typeof req.body !== "object" ||
    Array.isArray(req.body) ||
    Object.keys(req.body).length === 0 ||
    Object.keys(req.body).some((field) => field !== "status")
  ) {
    return res.status(400).json({
      success: false,
      message: "Provide only the status field",
    });
  }

  const { status } = req.body;

  if (!["Pending", "Responded", "Closed"].includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid enquiry status",
    });
  }

  try {
    const enquiry = await Enquiry.findOneAndUpdate(
      { _id: enquiryId, owner: req.user._id },
      { $set: { status } },
      { new: true, runValidators: true }
    );

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Enquiry status updated successfully",
      enquiry,
    });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry status",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update enquiry status",
    });
  }
};

module.exports = {
  createEnquiry,
  getTenantEnquiries,
  getOwnerEnquiries,
  getOwnerEnquiryById,
  updateEnquiryStatus,
};
