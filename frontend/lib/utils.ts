import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPricePKR(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString("en-PK")}`;
}

const SOBER_SWATCH_MAP: Record<string, string> = {
  black: "#1C1917",
  gloss: "#292524",
  brown: "#5C3A21",
  tortoise: "#5C3A21",
  "brown golden": "#8B5A2B",
  amber: "#8B5A2B",
  orange: "#8B5A2B",
  gray: "#4B5563",
  grey: "#4B5563",
  gunmetal: "#4B5563",
  standard: "#4B5563",
  "silver black": "#374151",
  "golden black": "#3F352A",
  golden: "#A8896C",
  gold: "#A8896C",
  champagne: "#A8896C",
  selver: "#9CA3AF",
  silver: "#9CA3AF",
  blue: "#1E293B",
  navy: "#1E293B",
  green: "#3A4D3E",
  purple: "#4B3D52",
  pink: "#9A7B7B",
  white: "#E7E5E4",
  transparent: "#CBD5E1",
};

const BRIGHT_HEX_REMAP: Record<string, string> = {
  "#000000": "#1C1917",
  "#1e73be": "#1E293B",
  "#aa7627": "#5C3A21",
  "#81d742": "#3A4D3E",
  "#f49922": "#8B5A2B",
  "#ce25e8": "#4B3D52",
};

/**
 * Returns a sober optical frame shade for a variation color name or hex code.
 */
export function getSoberSwatchColor(
  colorName?: string | null,
  hexCode?: string | null
): string {
  const normalizedName = colorName?.trim().toLowerCase();
  if (normalizedName && SOBER_SWATCH_MAP[normalizedName]) {
    return SOBER_SWATCH_MAP[normalizedName];
  }

  const normalizedHex = hexCode?.trim().toLowerCase();
  if (normalizedHex && BRIGHT_HEX_REMAP[normalizedHex]) {
    return BRIGHT_HEX_REMAP[normalizedHex];
  }

  if (normalizedHex && /^#[0-9a-f]{3,6}$/.test(normalizedHex)) {
    return normalizedHex;
  }

  return "#4B5563";
}

export const STORE_PHONE = "+923212318001";
export const STORE_PHONE_DISPLAY = "+92 321 2318001";
export const FLAT_SHIPPING_PKR = 349;
export const STORE_ADDRESS =
  "Shop No. 2, Fatima Shopping Mall, Main Kasba Colony Bus Stop, Karachi, Sindh (74700)";

export function generateWhatsAppOrderMessage(params: {
  orderId?: string;
  items: Array<{
    title: string;
    variation?: string;
    opticalType?: string;
    coating?: string;
    quantity: number;
    price: number;
  }>;
  subtotal: number;
  shipping: number;
  total: number;
  customer?: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
  };
}): string {
  let text = `*New Order Request - Rida Optical*\n`;
  if (params.orderId) {
    text += `*Order ID:* ${params.orderId}\n`;
  }
  text += `----------------------------------------\n`;
  params.items.forEach((item, idx) => {
    text += `${idx + 1}. *${item.title}*\n`;
    if (item.variation) text += `   • Color/Option: ${item.variation}\n`;
    if (item.opticalType) text += `   • Lens Usage: ${item.opticalType}\n`;
    if (item.coating) text += `   • Lens Coating: ${item.coating}\n`;
    text += `   • Qty: ${item.quantity} × ${formatPricePKR(item.price)}\n\n`;
  });
  text += `----------------------------------------\n`;
  text += `*Subtotal:* ${formatPricePKR(params.subtotal)}\n`;
  text += `*Delivery Fee:* ${formatPricePKR(params.shipping)}\n`;
  text += `*Total Amount:* ${formatPricePKR(params.total)}\n`;
  text += `*Payment:* Cash on Delivery (COD)\n`;

  if (params.customer) {
    text += `----------------------------------------\n`;
    text += `*Customer Details:*\n`;
    text += `Name: ${params.customer.fullName}\n`;
    text += `Phone: ${params.customer.phone}\n`;
    text += `Address: ${params.customer.address}, ${params.customer.city}\n`;
  }

  return `https://wa.me/923212318001?text=${encodeURIComponent(text)}`;
}
