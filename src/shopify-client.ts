import "@shopify/shopify-api/adapters/node";
import { shopifyApi, ApiVersion, Session } from "@shopify/shopify-api";

interface ShopifyConfig {
  shop: string;
  accessToken: string;
}

export class ShopifyClient {
  private shop: string;
  private accessToken: string;
  private session: Session;
  private shopify: ReturnType<typeof shopifyApi>;

  constructor(config: ShopifyConfig) {
    this.shop = config.shop;
    this.accessToken = config.accessToken;

    // Initialize Shopify API client
    this.shopify = shopifyApi({
      apiKey: process.env.SHOPIFY_API_KEY || "not-needed-for-custom-app",
      apiSecretKey: process.env.SHOPIFY_API_SECRET || "not-needed-for-custom-app",
      scopes: ["read_products", "write_products", "read_orders", "read_customers"],
      hostName: this.shop.replace(/^https?:\/\//, ""),
      apiVersion: ApiVersion.October23,
      isEmbeddedApp: false,
    });

    // Create session for API calls
    this.session = this.shopify.session.customAppSession(this.shop);
    this.session.accessToken = this.accessToken;
  }

  async getProducts(params: any = {}): Promise<any> {
    const client = new this.shopify.clients.Rest({ session: this.session });
    const response = await client.get({
      path: "products",
      query: {
        limit: params.limit || 50,
        status: params.status,
      },
    });
    return response.body;
  }

  async getProduct(productId: string): Promise<any> {
    const client = new this.shopify.clients.Rest({ session: this.session });
    const response = await client.get({
      path: `products/${productId}`,
    });
    return response.body;
  }

  async createProduct(data: any): Promise<any> {
    const client = new this.shopify.clients.Rest({ session: this.session });
    const product = {
      title: data.title,
      body_html: data.body_html || "",
      vendor: data.vendor || "",
      product_type: data.product_type || "",
      variants: [
        {
          price: data.price.toString(),
        },
      ],
    };

    const response = await client.post({
      path: "products",
      data: { product },
      type: "application/json",
    });
    return response.body;
  }

  async updateProduct(productId: string, data: any): Promise<any> {
    const client = new this.shopify.clients.Rest({ session: this.session });
    const updates: any = {};

    if (data.title) updates.title = data.title;
    if (data.body_html) updates.body_html = data.body_html;
    if (data.vendor) updates.vendor = data.vendor;
    if (data.product_type) updates.product_type = data.product_type;

    const response = await client.put({
      path: `products/${productId}`,
      data: { product: updates },
      type: "application/json",
    });
    return response.body;
  }

  async getOrders(params: any = {}): Promise<any> {
    const client = new this.shopify.clients.Rest({ session: this.session });
    const response = await client.get({
      path: "orders",
      query: {
        limit: params.limit || 50,
        status: params.status || "any",
      },
    });
    return response.body;
  }

  async getOrder(orderId: string): Promise<any> {
    const client = new this.shopify.clients.Rest({ session: this.session });
    const response = await client.get({
      path: `orders/${orderId}`,
    });
    return response.body;
  }

  async getCustomers(params: any = {}): Promise<any> {
    const client = new this.shopify.clients.Rest({ session: this.session });
    const response = await client.get({
      path: "customers",
      query: {
        limit: params.limit || 50,
      },
    });
    return response.body;
  }

  async searchProducts(query: string, limit: number = 20): Promise<any> {
    const client = new this.shopify.clients.Rest({ session: this.session });
    const response = await client.get({
      path: "products",
      query: {
        limit,
        title: query,
      },
    });
    return response.body;
  }
}
