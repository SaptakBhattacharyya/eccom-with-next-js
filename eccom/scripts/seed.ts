import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import {
  CartModel,
  OrderModel,
  ProductModel,
  RevenueEntryModel,
  ReviewModel,
  UserModel,
} from "../src/models";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (fs.existsSync(envPath) && typeof process.loadEnvFile === "function") {
    process.loadEnvFile(envPath);
  }
}

interface SeedProductRaw {
  sku: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  currency: string;
  category: string;
  subCategory: string;
  brand: string;
  image: string;
  variants: Array<{ label: string; options: string[] }>;
  stock: number;
  featured?: boolean;
  rating?: number;
}

async function seed() {
  loadEnvLocal();

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI must be set in .env.local before running seed.");
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB:", uri);

  const productFilePath = path.resolve(process.cwd(), "product.json");
  const rawProducts = JSON.parse(
    fs.readFileSync(productFilePath, "utf8"),
  ) as SeedProductRaw[];

  let upsertedCount = 0;
  for (const item of rawProducts) {
    await ProductModel.findOneAndUpdate(
      { sku: item.sku },
      {
        $set: {
          sku: item.sku,
          name: item.name,
          slug: item.slug.toLowerCase(),
          description: item.description,
          price: item.price,
          currency: item.currency ?? "USD",
          category: item.category.toLowerCase(),
          subCategory: item.subCategory.toLowerCase(),
          brand: item.brand,
          images: [item.image],
          variants: item.variants ?? [],
          stock: item.stock,
          featured: Boolean(item.featured),
          isActive: true,
          rating: item.rating ?? 4.5,
        },
        $unset: {
          image: "",
          reviewCount: "",
        },
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
    );
    upsertedCount += 1;
  }
  console.log(`Seeded ${upsertedCount} products from product.json`);

  const adminPasswordHash = await bcrypt.hash("Admin@123", 10);
  const customerPasswordHash = await bcrypt.hash("Customer@123", 10);

  const adminUser = await UserModel.findOneAndUpdate(
    { email: "admin@eccom.dev" },
    {
      $set: {
        name: "Eccom Admin",
        email: "admin@eccom.dev",
        password: adminPasswordHash,
        role: "ADMIN",
      },
      $setOnInsert: { wishlist: [] },
      $unset: { passwordHash: "" },
    },
    { upsert: true, returnDocument: "after" },
  );

  const customerUser = await UserModel.findOneAndUpdate(
    { email: "customer@eccom.dev" },
    {
      $set: {
        name: "Alex Mercer",
        email: "customer@eccom.dev",
        password: customerPasswordHash,
        role: "USER",
      },
      $setOnInsert: { wishlist: [] },
      $unset: { passwordHash: "" },
    },
    { upsert: true, returnDocument: "after" },
  );

  const firstProduct = await ProductModel.findOne({ sku: "EL-MOB-001" });
  const secondProduct = await ProductModel.findOne({ sku: "EL-AUD-001" });

  // Clean up any legacy pre-Part-B documents lacking current schema fields
  await OrderModel.deleteMany({ orderNumber: { $exists: false } });
  await ReviewModel.deleteMany({ product: { $exists: false } });

  if (firstProduct && customerUser) {
    if (customerUser.wishlist.length === 0) {
      customerUser.wishlist.push(firstProduct._id);
      if (secondProduct) {
        customerUser.wishlist.push(secondProduct._id);
      }
      await customerUser.save();
    }

    await ReviewModel.findOneAndUpdate(
      { product: firstProduct._id, user: customerUser._id },
      {
        $setOnInsert: {
          product: firstProduct._id,
          user: customerUser._id,
          rating: 5,
          comment:
            "Crisp OLED display and rock-solid titanium build. Battery easily lasts a full busy workday.",
        },
      },
      { upsert: true, returnDocument: "after" },
    );

    const reviewsCount = await ReviewModel.countDocuments({
      product: firstProduct._id,
    });
    firstProduct.numReviews = reviewsCount;
    await firstProduct.save();

    const existingOrder = await OrderModel.findOne({
      user: customerUser._id,
    });

    if (!existingOrder && secondProduct && adminUser) {
      const deliveredOrder = await OrderModel.create({
        orderNumber: "ECC-20261201-SEED01",
        user: customerUser._id,
        items: [
          {
            product: firstProduct._id,
            name: firstProduct.name,
            image: firstProduct.images[0] ?? "/images/products/mobile.svg",
            price: firstProduct.price,
            variant: "Natural Titanium / 256GB",
            quantity: 1,
          },
          {
            product: secondProduct._id,
            name: secondProduct.name,
            image: secondProduct.images[0] ?? "/images/products/audio.svg",
            price: secondProduct.price,
            variant: "Charcoal",
            quantity: 1,
          },
        ],
        shippingAddress: {
          fullName: customerUser.name,
          phone: "+1 206 555 0198",
          addressLine: "742 Evergreen Terrace",
          city: "Seattle",
          state: "Washington",
          pincode: "98101",
        },
        subtotal: firstProduct.price + secondProduct.price,
        shippingFee: 0,
        total: firstProduct.price + secondProduct.price,
        currency: "USD",
        paymentMethod: "COD",
        status: "DELIVERED",
        deliveredAt: new Date(),
        statusHistory: [
          {
            status: "PENDING",
            changedBy: customerUser._id,
            role: "USER",
            note: "Order placed (Cash on Delivery).",
            changedAt: new Date(Date.now() - 86400000 * 2),
          },
          {
            status: "DELIVERED",
            changedBy: adminUser._id,
            role: "ADMIN",
            note: "Delivered to customer.",
            changedAt: new Date(),
          },
        ],
      });

      await RevenueEntryModel.create({
        order: deliveredOrder._id,
        type: "SALE",
        amount: deliveredOrder.total,
      });

      await OrderModel.create({
        orderNumber: "ECC-20261207-SEED02",
        user: customerUser._id,
        items: [
          {
            product: secondProduct._id,
            name: secondProduct.name,
            image: secondProduct.images[0] ?? "/images/products/audio.svg",
            price: secondProduct.price,
            variant: "Emerald",
            quantity: 1,
          },
        ],
        shippingAddress: {
          fullName: customerUser.name,
          phone: "+1 206 555 0198",
          addressLine: "742 Evergreen Terrace",
          city: "Seattle",
          state: "Washington",
          pincode: "98101",
        },
        subtotal: secondProduct.price,
        shippingFee: 0,
        total: secondProduct.price,
        currency: "USD",
        paymentMethod: "COD",
        status: "PENDING",
        statusHistory: [
          {
            status: "PENDING",
            changedBy: customerUser._id,
            role: "USER",
            note: "Order placed (Cash on Delivery).",
            changedAt: new Date(),
          },
        ],
      });
    }

    await CartModel.findOneAndUpdate(
      { user: customerUser._id },
      { $setOnInsert: { user: customerUser._id, items: [] } },
      { upsert: true },
    );
  }

  console.log("Seeded demo accounts:", {
    admin: adminUser?.email,
    customer: customerUser?.email,
  });

  await mongoose.disconnect();
}

seed()
  .then(() => {
    console.log("Database seed completed successfully.");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Database seed failed:", error);
    process.exit(1);
  });
