import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  uniqueIndex,
  index,
  jsonb,
  uuid,
} from "drizzle-orm/pg-core";
import type { BouquetDesign } from '@/lib/studio';

// A made-to-order bouquet is a distinct cart line, not loose product quantities.
export const cartBouquets = pgTable('cart_bouquets', {
  id: uuid('id').defaultRandom().primaryKey(),
  sessionId: text('session_id').notNull(),
  requestKey: text('request_key').notNull(),
  design: jsonb('design').$type<BouquetDesign>().notNull(),
  quantity: integer('quantity').notNull().default(1),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, t=>[index('cart_bouquet_session').on(t.sessionId),uniqueIndex('cart_bouquet_request').on(t.sessionId,t.requestKey)]);

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  botanicalName: text("botanical_name").notNull(),
  category: text("category").notNull(), // 'bouquets' | 'mono' | 'vases' | 'dried'
  price: integer("price").notNull(),
  oldPrice: integer("old_price"),
  rating: text("rating").notNull().default("4.9"),
  reviewCount: integer("review_count").notNull().default(64),
  badge: text("badge").notNull(),
  description: text("description").notNull(),
  imageUrl: text("image_url").notNull(),
  // Artful visual treatment: alternate crop / tone per catalog card
  imagePosition: text("image_position").notNull().default("center"),
  imageTone: text("image_tone").notNull().default("none"),
  // Bespoke SVG botanical art tiles for accessories without photography
  artVariant: text("art_variant"),
  collection: text("collection").notNull().default("signature"),
  isNew: boolean("is_new").notNull().default(false),
  waterCare: text("water_care").notNull(),
  lightCare: text("light_care").notNull(),
  longevity: text("longevity").notNull(),
  petFriendly: boolean("pet_friendly").notNull().default(true),
  isBestseller: boolean("is_bestseller").notNull().default(false),
  stemCount: text("stem_count").notNull(),
  inStock: boolean("in_stock").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const cartItems = pgTable(
  "cart_items",
  {
    id: serial("id").primaryKey(),
    sessionId: text("session_id").notNull(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull().default(1),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("cart_session_product_idx").on(table.sessionId, table.productId),
  ]
);

export const wishlistItems = pgTable(
  "wishlist_items",
  {
    id: serial("id").primaryKey(),
    sessionId: text("session_id").notNull(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("wishlist_session_product_idx").on(
      table.sessionId,
      table.productId
    ),
  ]
);

export const promoCodes = pgTable("promo_codes", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  discountType: text("discount_type").notNull(), // 'percent' | 'fixed'
  discountValue: integer("discount_value").notNull(),
  description: text("description").notNull(),
  isActive: boolean("is_active").notNull().default(true),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderNumber: text("order_number").notNull().unique(),
  sessionId: text("session_id").notNull(),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone").notNull(),
  deliveryAddress: text("delivery_address").notNull(),
  deliveryTime: text("delivery_time").notNull(),
  giftCardMessage: text("gift_card_message"),
  promoCode: text("promo_code"),
  subtotal: integer("subtotal").notNull(),
  discount: integer("discount").notNull().default(0),
  shipping: integer("shipping").notNull().default(0),
  total: integer("total").notNull(),
  currency: text("currency").notNull().default("BYN"),
  status: text("status").notNull().default("Подтверждён"),
  itemsJson: text("items_json").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const careGuides = pgTable("care_guides", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull(),
  readTime: text("read_time").notNull(),
  iconName: text("icon_name").notNull(),
  tipsJson: text("tips_json").notNull(),
});

export type Product = typeof products.$inferSelect;
export type CartItemRow = typeof cartItems.$inferSelect;
export type OrderRow = typeof orders.$inferSelect;
export type PromoCodeRow = typeof promoCodes.$inferSelect;
export type CareGuideRow = typeof careGuides.$inferSelect;

export const contactRequests = pgTable("contact_requests", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const subscribers = pgTable("subscribers", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  source: text("source").notNull().default("footer"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
