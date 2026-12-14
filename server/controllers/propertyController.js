const mongoose = require("mongoose");
const Property = require("../models/Property");

const editablePropertyFields = [
  "title",
  "description",
  "city",
  "locality",
  "monthlyRent",
  "deposit",
  "bedrooms",
  "propertyType",
  "furnishing",
  "amenities",
  "images",
  "videos",
  "availability",
];

const getMyProperties = async (req, res) => {
  try {
    const properties = await Property.find({ owner: req.user._id });

    return res.status(200).json({
      success: true,
      count: properties.length,
      properties,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch your properties",
    });
  }
};

const updateProperty = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid property ID",
    });
  }

  const updates = req.body;
  if (
    !updates ||
    typeof updates !== "object" ||
    Array.isArray(updates) ||
    Object.keys(updates).length === 0 ||
    Object.keys(updates).some((field) => !editablePropertyFields.includes(field))
  ) {
    return res.status(400).json({
      success: false,
      message: "Provide valid property fields to update",
    });
  }

  try {
    const property = await Property.findOneAndUpdate(
      { _id: id, owner: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Property updated successfully",
      property,
    });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid property data",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update property",
    });
  }
};

const deleteProperty = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid property ID",
    });
  }

  try {
    const property = await Property.findOneAndDelete({
      _id: id,
      owner: req.user._id,
    });

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Property deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete property",
    });
  }
};

const getPropertyById = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid property ID",
    });
  }

  try {
    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    return res.status(200).json({
      success: true,
      property,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve property",
    });
  }
};

const getProperties = async (req, res) => {
  try {
    const {
      city,
      locality,
      minRent,
      maxRent,
      bedrooms,
      propertyType,
      furnishing,
      availability,
    } = req.query;

    const filter = {};

    const addTextFilter = (value, field) => {
      if (value === undefined) {
        return true;
      }

      if (typeof value !== "string" || !value.trim()) {
        return false;
      }

      const escapedValue = value.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter[field] = { $regex: escapedValue, $options: "i" };
      return true;
    };

    if (!addTextFilter(city, "city") || !addTextFilter(locality, "locality")) {
      return res.status(400).json({
        success: false,
        message: "City and locality filters must be non-empty strings",
      });
    }

    const parseNumberFilter = (value, name) => {
      if (value === undefined) {
        return { valid: true };
      }

      if (typeof value !== "string" || !value.trim()) {
        return { valid: false };
      }

      const number = Number(value);
      if (!Number.isFinite(number)) {
        return { valid: false };
      }

      if (name === "bedrooms") {
        if (!Number.isInteger(number) || number < 1 || number > 20) {
          return { valid: false };
        }
      } else if (number < 0) {
        return { valid: false };
      }

      return { valid: true, number };
    };

    const minRentFilter = parseNumberFilter(minRent, "minRent");
    const maxRentFilter = parseNumberFilter(maxRent, "maxRent");
    const bedroomsFilter = parseNumberFilter(bedrooms, "bedrooms");

    if (
      !minRentFilter.valid ||
      !maxRentFilter.valid ||
      !bedroomsFilter.valid
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Rent filters must be non-negative numbers and bedrooms must be an integer from 1 to 20",
      });
    }

    if (
      minRentFilter.number !== undefined &&
      maxRentFilter.number !== undefined &&
      minRentFilter.number > maxRentFilter.number
    ) {
      return res.status(400).json({
        success: false,
        message: "Minimum rent cannot exceed maximum rent",
      });
    }

    if (minRentFilter.number !== undefined || maxRentFilter.number !== undefined) {
      filter.monthlyRent = {};
      if (minRentFilter.number !== undefined) {
        filter.monthlyRent.$gte = minRentFilter.number;
      }
      if (maxRentFilter.number !== undefined) {
        filter.monthlyRent.$lte = maxRentFilter.number;
      }
    }

    if (bedroomsFilter.number !== undefined) {
      filter.bedrooms = bedroomsFilter.number;
    }

    const enumFilters = [
      ["propertyType", propertyType],
      ["furnishing", furnishing],
      ["availability", availability],
    ];

    for (const [field, value] of enumFilters) {
      if (value === undefined) {
        continue;
      }

      const allowedValues = Property.schema.path(field).enumValues;
      if (typeof value !== "string" || !allowedValues.includes(value)) {
        return res.status(400).json({
          success: false,
          message: `Invalid ${field} filter`,
        });
      }

      filter[field] = value;
    }

    if (availability === undefined) {
      filter.availability = "Available";
    }

    const properties = await Property.find(filter);

    return res.status(200).json({
      success: true,
      count: properties.length,
      properties,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch properties",
      error: error.message,
    });
  }
};

// Create a new property
const createProperty = async (req, res) => {
  try {
    const {
      title,
      description,
      city,
      locality,
      monthlyRent,
      deposit,
      bedrooms,
      propertyType,
      furnishing,
      amenities,
      images,
      videos,
    } = req.body;

    if (
      !title ||
      !description ||
      !locality ||
      monthlyRent === undefined ||
      deposit === undefined ||
      bedrooms === undefined ||
      !propertyType ||
      !furnishing
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required property details",
      });
    }

    const property = await Property.create({
      owner: req.user._id,
      title,
      description,
      city: city || "Chennai",
      locality,
      monthlyRent,
      deposit,
      bedrooms,
      propertyType,
      furnishing,
      amenities,
      images,
      videos,
    });

    res.status(201).json({
      success: true,
      message: "Property created successfully",
      property,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to create property",
      error: error.message,
    });
  }
};

module.exports = {
  createProperty,
  updateProperty,
  deleteProperty,
  getPropertyById,
  getProperties,
  getMyProperties,
};
