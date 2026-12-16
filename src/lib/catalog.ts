import type { Product } from "./types";

const GRADIENTS: Array<[string, string]> = [
  ["#FDBA74", "#F97316"], ["#FCA5A5", "#EF4444"], ["#C4B5FD", "#7C3AED"],
  ["#99F6E4", "#14B8A6"], ["#FDE68A", "#F59E0B"], ["#BFDBFE", "#3B82F6"],
  ["#FBCFE8", "#EC4899"], ["#D9F99D", "#84CC16"],
];

const NAMES: Array<[string, Product["category"], number, string]> = [
  ["Aurora Linen Shirt", "apparel", 6800, "Breathable linen with a relaxed drape."],
  ["Ember Wool Overshirt", "apparel", 12400, "Brushed wool, structured shoulders."],
  ["Drift Cotton Tee", "apparel", 3200, "Heavyweight 240gsm organic cotton."],
  ["Mesa Wide Trousers", "apparel", 8900, "Pleated front, cropped hem."],
  ["Halo Knit Sweater", "apparel", 9600, "Soft merino blend with ribbed cuffs."],
  ["Orbit Canvas Tote", "accessories", 4500, "Waxed canvas, interior pocket."],
  ["Pulse Leather Belt", "accessories", 5800, "Full-grain leather, brass buckle."],
  ["Nimbus Beanie", "accessories", 2400, "Chunky rib knit for cold mornings."],
  ["Vector Sunglasses", "accessories", 7200, "Polarized lenses, matte frame."],
  ["Terra Ceramic Mug", "home", 1800, "Hand-glazed stoneware, 350ml."],
  ["Loft Throw Blanket", "home", 6400, "Woven cotton with fringe ends."],
  ["Grove Candle", "home", 2600, "Cedar and citrus, 40h burn time."],
  ["Slate Desk Tray", "home", 3400, "Powder-coated steel organizer."],
  ["Echo Table Lamp", "home", 9800, "Warm dimmable LED, brushed base."],
  ["Flux Mechanical Keyboard", "tech", 14900, "Hot-swap switches, aluminum case."],
  ["Node Wireless Mouse", "tech", 5900, "Silent clicks, 70h battery."],
  ["Signal USB-C Hub", "tech", 4900, "7-in-1 with 4K HDMI."],
  ["Canvas Laptop Sleeve", "tech", 3900, "Padded 14-inch sleeve."],
  ["Focus Desk Mat", "tech", 2900, "Stitched edges, leather top."],
  ["Coil Charging Stand", "tech", 4400, "15W magnetic wireless charging."],
];

const SIZES: Record<Product["category"], string[]> = {
  apparel: ["XS", "S", "M", "L", "XL"],
  accessories: ["One size"],
  home: ["One size"],
  tech: ["One size"],
};
const COLORS = ["#111827", "#F5F5F4", "#F97316", "#7C3AED", "#14B8A6"];

export const SEED_PRODUCTS: Product[] = NAMES.map(([name, category, price, description], i) => ({
  id: `p_${i + 1}`,
  name,
  category,
  price,
  compareAt: i % 4 === 0 ? Math.round(price * 1.25) : undefined,
  colors: COLORS.slice(0, category === "apparel" ? 3 : 2),
  sizes: SIZES[category],
  stock: 4 + ((i * 7) % 24),
  rating: 4 + ((i % 10) / 10),
  reviewCount: 3 + ((i * 13) % 40),
  description,
  gradient: GRADIENTS[i % GRADIENTS.length]!,
  createdAt: Date.now() - i * 86_400_000,
  featured: i < 4,
}));

export const CATEGORIES = ["apparel", "accessories", "home", "tech"] as const;

export function productGradient(product: Product, angle = 135) {
  return `linear-gradient(${angle}deg, ${product.gradient[0]}, ${product.gradient[1]})`;
}
