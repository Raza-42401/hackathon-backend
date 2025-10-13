import mongoose from "mongoose";

const valuePriceSchema = new mongoose.Schema({
  value: String,
  price: Number,
  discountPrice: Number,
  fixedPrice: Number,
  savePercent: Number,
  deleted: { type: Boolean, default: false },
});

const productSchema = new mongoose.Schema(
  {
    category: { type: String, required: true },
    brand: String,
    name: String,
    description: String,
    sizes: [valuePriceSchema],
    servings: [valuePriceSchema],
    flavors: [String],
    deletedFlavors: [Boolean],
    colors: [String],
    deletedColors: [Boolean],
    stock: Number,
    mainImage: String,
    thumbnailImages: [String],
    certified: String,
    tag: String,
    tagColor: String,
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);
export default Product;
