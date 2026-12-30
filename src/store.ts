// Franchise Frizz — portfolio e-commerce core logic.
// In-memory store so the project runs with zero external services.

export interface Product {
  id: string;
  name: string;
  franchise: string;
  category: string;
  priceCents: number;
  stock: number;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  subtotalCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  status: "confirmed";
}

export const SEED_PRODUCTS: Product[] = [
  { id: "ff-001", name: "Wizard Academy Hoodie", franchise: "Wizard Academy", category: "Apparel", priceCents: 5499, stock: 25 },
  { id: "ff-002", name: "Galaxy Saga Poster Set", franchise: "Galaxy Saga", category: "Posters", priceCents: 2499, stock: 60 },
  { id: "ff-003", name: "Dragon Realm Enamel Pin Pack", franchise: "Dragon Realm", category: "Collectibles", priceCents: 1599, stock: 120 },
  { id: "ff-004", name: "Wizard Academy Wand Replica", franchise: "Wizard Academy", category: "Collectibles", priceCents: 3999, stock: 15 },
  { id: "ff-005", name: "Galaxy Saga Starship Model Kit", franchise: "Galaxy Saga", category: "Models", priceCents: 7999, stock: 8 },
  { id: "ff-006", name: "Dragon Realm Graphic Tee", franchise: "Dragon Realm", category: "Apparel", priceCents: 2999, stock: 40 },
];

export class Store {
  products: Map<string, Product>;
  cart: Map<string, number>;
  orders: Order[];
  private orderCounter: number;

  constructor(products: Product[] = SEED_PRODUCTS) {
    this.products = new Map(products.map((p) => [p.id, { ...p }]));
    this.cart = new Map();
    this.orders = [];
    this.orderCounter = 0;
  }

  listProducts(query = "", category = ""): Product[] {
    const q = query.trim().toLowerCase();
    return [...this.products.values()].filter((p) => {
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.franchise.toLowerCase().includes(q);
      const matchesCategory =
        !category || p.category.toLowerCase() === category.toLowerCase();
      return matchesQuery && matchesCategory;
    });
  }

  addToCart(productId: string, quantity = 1): CartItem[] {
    const product = this.products.get(productId);
    if (!product) throw new Error(`Unknown product: ${productId}`);
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error("Quantity must be a positive integer");
    }
    const next = (this.cart.get(productId) ?? 0) + quantity;
    if (next > product.stock) {
      throw new Error(`Only ${product.stock} in stock for ${product.name}`);
    }
    this.cart.set(productId, next);
    return this.cartItems();
  }

  removeFromCart(productId: string): CartItem[] {
    this.cart.delete(productId);
    return this.cartItems();
  }

  cartItems(): CartItem[] {
    return [...this.cart.entries()].map(([productId, quantity]) => ({
      productId,
      quantity,
    }));
  }

  cartTotals(): { subtotalCents: number; shippingCents: number; taxCents: number; totalCents: number } {
    let subtotalCents = 0;
    for (const item of this.cartItems()) {
      const product = this.products.get(item.productId);
      if (product) subtotalCents += product.priceCents * item.quantity;
    }
    // Free shipping at $75+, otherwise flat $5.99. Tax: 8.25% (demo rate).
    const shippingCents = subtotalCents === 0 || subtotalCents >= 7500 ? 0 : 599;
    const taxCents = Math.round(subtotalCents * 0.0825);
    return {
      subtotalCents,
      shippingCents,
      taxCents,
      totalCents: subtotalCents + shippingCents + taxCents,
    };
  }

  checkout(): Order {
    const items = this.cartItems();
    if (items.length === 0) throw new Error("Cannot check out an empty cart");
    for (const item of items) {
      const product = this.products.get(item.productId);
      if (!product || item.quantity > product.stock) {
        throw new Error(`Insufficient stock for ${item.productId}`);
      }
    }
    const totals = this.cartTotals();
    for (const item of items) {
      const product = this.products.get(item.productId);
      if (product) product.stock -= item.quantity;
    }
    this.orderCounter += 1;
    const order: Order = {
      id: `ORD-${String(this.orderCounter).padStart(4, "0")}`,
      items,
      ...totals,
      status: "confirmed",
    };
    this.orders.push(order);
    this.cart.clear();
    return order;
  }
}
