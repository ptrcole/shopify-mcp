# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Model Context Protocol (MCP) server for Shopify API integration. It allows AI assistants to interact with Shopify stores through standardized MCP tools for products, orders, and customers.

## Development Commands

### Build and Run
- `npm run build` - Compile TypeScript to JavaScript (outputs to `dist/`)
- `npm run watch` - Compile with auto-rebuild on file changes
- `npm run dev` - Run the server directly with tsx (no build needed)

### Code Quality
- `npm run lint` - Run ESLint on TypeScript files
- `npm run format` - Format code with Prettier
- `npm test` - Run Jest tests

## Architecture

### Core Components

**src/index.ts** - Main MCP server entry point
- Sets up the MCP server using `@modelcontextprotocol/sdk`
- Defines 8 tools for Shopify operations (products, orders, customers)
- Handles tool requests via `CallToolRequestSchema` and routes to ShopifyClient
- Runs on stdio transport for Claude Desktop integration
- Tools return JSON responses wrapped in MCP text content blocks

**src/shopify-client.ts** - Shopify API wrapper
- Encapsulates all Shopify REST API interactions using `@shopify/shopify-api`
- Uses custom app session authentication (requires access token)
- Implements methods for each MCP tool: getProducts, createProduct, getOrders, etc.
- Handles REST client initialization and request formatting

### MCP Tool Pattern

All tools follow this pattern:
1. Tool definition in `ListToolsRequestSchema` handler with JSON schema
2. Tool execution in `CallToolRequestSchema` handler
3. Call to ShopifyClient method
4. Return formatted MCP response with JSON content

### Configuration

Environment variables (defined in `.env`):
- `SHOPIFY_SHOP_DOMAIN` - Store URL (required)
- `SHOPIFY_ACCESS_TOKEN` - Admin API token (required)
- `SHOPIFY_API_KEY` - Only for OAuth apps (optional)
- `SHOPIFY_API_SECRET` - Only for OAuth apps (optional)

## Key Design Decisions

- Uses Shopify REST API (not GraphQL) via `@shopify/shopify-api` package
- Custom app authentication (simpler than OAuth for private integrations)
- Stdio transport for Claude Desktop (not HTTP server)
- TypeScript with ES modules (type: "module" in package.json)
- Error handling returns MCP error responses with `isError: true`

## Testing with Claude Desktop

The server must be added to `claude_desktop_config.json` with:
- command: "node"
- args: path to `dist/index.js`
- env: SHOPIFY_SHOP_DOMAIN and SHOPIFY_ACCESS_TOKEN

The server communicates via stdio, so it cannot be tested with HTTP requests.
