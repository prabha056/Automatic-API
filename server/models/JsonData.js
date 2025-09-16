import mongoose from "mongoose";

const JsonDataSchema = new mongoose.Schema(
  {
    _id: { type: String },       // UUID
    data: { type: Object, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("JsonData", JsonDataSchema);
