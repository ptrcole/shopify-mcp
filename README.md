# Shopify MCP Server

A Model Context Protocol (MCP) server that provides AI assistants with access to Shopify store data and operations.

## Features

- **Product Management**: List, search, create, and update products
- **Order Management**: Retrieve and view order details
- **Customer Management**: Access customer information
- **MCP Protocol**: Full compliance with Model Context Protocol standards

## Prerequisites

- Node.js 18+
- A Shopify store with Admin API access
- Shopify Admin API access token

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your Shopify credentials:
   ```bash
   cp .env.example .env
   ```

   Required variables:
   - `SHOPIFY_SHOP_DOMAIN`: Your store domain (e.g., `your-store.myshopify.com`)
   - `SHOPIFY_ACCESS_TOKEN`: Admin API access token

3. **Build the project:**
   ```bash
   npm run build
   ```

## Development

- **Run in development mode:**
  ```bash
  npm run dev
  ```

- **Watch mode (auto-rebuild on changes):**
  ```bash
  npm run watch
  ```

- **Run tests:**
  ```bash
  npm test
  ```

- **Lint code:**
  ```bash
  npm run lint
  ```

## Available Tools

The MCP server exposes the following tools:

- `get_products` - Retrieve products with optional filtering
- `get_product` - Get a specific product by ID
- `create_product` - Create a new product
- `update_product` - Update an existing product
- `get_orders` - Retrieve orders
- `get_order` - Get a specific order by ID
- `get_customers` - Retrieve customer list
- `search_products` - Search products by query

## Using with Claude Desktop

Add to your Claude Desktop configuration (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "shopify": {
      "command": "node",
      "args": ["/path/to/shopify-mcp-server/dist/index.js"],
      "env": {
        "SHOPIFY_SHOP_DOMAIN": "your-store.myshopify.com",
        "SHOPIFY_ACCESS_TOKEN": "your-access-token"
      }
    }
  }
}
```

## Getting Shopify API Credentials

1. Go to your Shopify Admin
2. Navigate to **Settings** > **Apps and sales channels**
3. Click **Develop apps**
4. Create a new app or select an existing one
5. Configure Admin API scopes (read_products, write_products, read_orders, read_customers)
6. Install the app and copy the Admin API access token

## License

MIT
