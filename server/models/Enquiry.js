const mongoose = require("mongoose");

const enquirySchema = new mongoose.Schema(
  {
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: true,
    },

    tenant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    message: {
      type: String,
      required: [true, "Enquiry message is required"],
      trim: true,
      minlength: 2,
      maxlength: 2000,
    },

    status: {
      type: String,
      enum: ["Pending", "Responded", "Closed"],
      default: "Pending",
    },
  },
  {
    timestamps: true,
  }
);

enquirySchema.index({ owner: 1, createdAt: -1 });
enquirySchema.index({ tenant: 1, createdAt: -1 });
enquirySchema.index({ property: 1, createdAt: -1 });

const Enquiry = mongoose.model("Enquiry", enquirySchema);

module.exports = Enquiry;
