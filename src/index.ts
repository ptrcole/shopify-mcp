#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { ShopifyClient } from "./shopify-client.js";
import { z } from "zod";

// Initialize Shopify client
const shopifyClient = new ShopifyClient({
  shop: process.env.SHOPIFY_SHOP_DOMAIN || "",
  accessToken: process.env.SHOPIFY_ACCESS_TOKEN || "",
});

// Create MCP server
const server = new Server(
  {
    name: "shopify-mcp-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Define tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "get_products",
        description: "Retrieve products from Shopify store with optional filtering",
        inputSchema: {
          type: "object",
          properties: {
            limit: {
              type: "number",
              description: "Maximum number of products to return (default: 50)",
            },
            status: {
              type: "string",
              enum: ["active", "archived", "draft"],
              description: "Filter products by status",
            },
          },
        },
      },
      {
        name: "get_product",
        description: "Get detailed information about a specific product by ID",
        inputSchema: {
          type: "object",
          properties: {
            productId: {
              type: "string",
              description: "The Shopify product ID",
            },
          },
          required: ["productId"],
        },
      },
      {
        name: "create_product",
        description: "Create a new product in Shopify",
        inputSchema: {
          type: "object",
          properties: {
            title: {
              type: "string",
              description: "Product title",
            },
            body_html: {
              type: "string",
              description: "Product description (HTML)",
            },
            vendor: {
              type: "string",
              description: "Product vendor",
            },
            product_type: {
              type: "string",
              description: "Product type",
            },
            price: {
              type: "number",
              description: "Product price",
            },
          },
          required: ["title", "price"],
        },
      },
      {
        name: "update_product",
        description: "Update an existing product",
        inputSchema: {
          type: "object",
          properties: {
            productId: {
              type: "string",
              description: "The Shopify product ID",
            },
            title: {
              type: "string",
              description: "Product title",
            },
            body_html: {
              type: "string",
              description: "Product description (HTML)",
            },
            price: {
              type: "number",
              description: "Product price",
            },
          },
          required: ["productId"],
        },
      },
      {
        name: "get_orders",
        description: "Retrieve orders from Shopify store",
        inputSchema: {
          type: "object",
          properties: {
            limit: {
              type: "number",
              description: "Maximum number of orders to return (default: 50)",
            },
            status: {
              type: "string",
              enum: ["open", "closed", "cancelled", "any"],
              description: "Filter orders by status",
            },
          },
        },
      },
      {
        name: "get_order",
        description: "Get detailed information about a specific order by ID",
        inputSchema: {
          type: "object",
          properties: {
            orderId: {
              type: "string",
              description: "The Shopify order ID",
            },
          },
          required: ["orderId"],
        },
      },
      {
        name: "get_customers",
        description: "Retrieve customers from Shopify store",
        inputSchema: {
          type: "object",
          properties: {
            limit: {
              type: "number",
              description: "Maximum number of customers to return (default: 50)",
            },
          },
        },
      },
      {
        name: "search_products",
        description: "Search products by query string",
        inputSchema: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description: "Search query",
            },
            limit: {
              type: "number",
              description: "Maximum number of results (default: 20)",
            },
          },
          required: ["query"],
        },
      },
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "get_products": {
        const result = await shopifyClient.getProducts(args);
        return {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        };
      }

      case "get_product": {
        const { productId } = args as { productId: string };
        const result = await shopifyClient.getProduct(productId);
        return {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        };
      }

      case "create_product": {
        const result = await shopifyClient.createProduct(args);
        return {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        };
      }

      case "update_product": {
        const { productId, ...updates } = args as {
          productId: string;
          [key: string]: any;
        };
        const result = await shopifyClient.updateProduct(productId, updates);
        return {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        };
      }

      case "get_orders": {
        const result = await shopifyClient.getOrders(args);
        return {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        };
      }

      case "get_order": {
        const { orderId } = args as { orderId: string };
        const result = await shopifyClient.getOrder(orderId);
        return {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        };
      }

      case "get_customers": {
        const result = await shopifyClient.getCustomers(args);
        return {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        };
      }

      case "search_products": {
        const { query, limit } = args as { query: string; limit?: number };
        const result = await shopifyClient.searchProducts(query, limit);
        return {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error occurred";
    return {
      content: [{ type: "text", text: `Error: ${errorMessage}` }],
      isError: true,
    };
  }
});

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Shopify MCP server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
