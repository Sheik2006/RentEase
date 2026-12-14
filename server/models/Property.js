const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: [true, "Property title is required"],
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      required: [true, "Property description is required"],
      maxlength: 2000,
    },

    city: {
      type: String,
      required: true,
      default: "Chennai",
      trim: true,
    },

    locality: {
      type: String,
      required: [true, "Locality is required"],
      trim: true,
    },

    monthlyRent: {
      type: Number,
      required: true,
      min: 1,
    },

    deposit: {
      type: Number,
      required: true,
      min: 0,
    },

    bedrooms: {
      type: Number,
      required: true,
      min: 1,
      max: 20,
    },

    propertyType: {
      type: String,
      enum: ["Apartment", "Independent House", "Villa", "Studio"],
      required: true,
    },

    furnishing: {
      type: String,
      enum: ["Furnished", "Semi-Furnished", "Unfurnished"],
      required: true,
    },

    amenities: {
      type: [String],
      default: [],
    },

    images: {
      type: [String],
      default: [],
    },

    videos: {
      type: [String],
      default: [],
    },

    availability: {
      type: String,
      enum: ["Available", "Rented"],
      default: "Available",
    },
  },
  {
    timestamps: true,
  }
);

propertySchema.index({ city: 1, locality: 1, monthlyRent: 1 });
propertySchema.index({ owner: 1, createdAt: -1 });

const Property = mongoose.model("Property", propertySchema);

module.exports = Property;
