---
name: figma-access
description: Access and extract information from Figma design files, components, variables, and styles. Use when working with Figma files, design systems, or when the user mentions Figma URLs, design tokens, or component specifications.
---

# Figma Access Skill (TypeScript/Node.js)

This skill enables Claude to interact with Figma files through the Figma REST API, providing access to design data, components, styles, and variables.

## When to Use This Skill

Use this skill when:
- User provides a Figma file URL or file key
- User asks about design specifications, components, or styles in Figma
- User wants to extract design tokens, colors, typography, or spacing
- User needs to understand component structure or hierarchy
- User mentions "Figma file", "design system", "components", or "variables"
- User wants to generate code from Figma designs
- User needs to analyze layer properties or export settings

## Prerequisites

Before using this skill, ensure:
1. The `FIGMA_ACCESS_TOKEN` environment variable is set
2. Node.js 16+ is installed
3. Dependencies are installed via `npm install`

## Getting a Figma Access Token

To use this skill, you need a Figma Personal Access Token:

1. Go to Figma Settings → Account Settings
2. Scroll to "Personal access tokens"
3. Click "Generate new token"
4. Give it a descriptive name (e.g., "Claude Code Skill")
5. Copy the token and set it as an environment variable:
   ```bash
   export FIGMA_ACCESS_TOKEN="your-token-here"
   ```

**Security Note**: Never commit your access token to version control. Always use environment variables.

## Installation

```bash
# Install dependencies
npm install

# Build (optional - for compiled JS)
npm run build
```

## Available Operations

### 1. Get File Information

Retrieve complete file structure, metadata, and all nodes.

**Usage:**
```bash
npx ts-node figma_client.ts get-file <file_key>
```

**Example:**
```bash
npx ts-node figma_client.ts get-file "abc123xyz"
```

**Returns:**
- File name and metadata
- Complete document tree with all nodes
- Components and component sets
- Styles (colors, text, effects, grids)
- Variables and variable collections

### 2. Get Specific Nodes

Retrieve information about specific nodes within a file.

**Usage:**
```bash
npx ts-node figma_client.ts get-nodes <file_key> <node_ids>
```

**Example:**
```bash
npx ts-node figma_client.ts get-nodes "abc123xyz" "10:5,10:6"
```

**Node IDs Format:**
- Comma-separated list of node IDs
- Node IDs can be found in Figma URLs after `?node-id=`
- Example: `https://www.figma.com/file/abc123xyz/FileName?node-id=10:5`

### 3. Export Images

Render and export images of specific nodes.

**Usage:**
```bash
npx ts-node figma_client.ts export-images <file_key> <node_ids> [--format png|jpg|svg|pdf] [--scale 1|2|3|4]
```

**Example:**
```bash
npx ts-node figma_client.ts export-images "abc123xyz" "10:5,10:6" --format png --scale 2
```

**Options:**
- `--format`: Image format (png, jpg, svg, pdf). Default: png
- `--scale`: Scale multiplier (1-4). Default: 1

### 4. Get File Components

List all components in a file with their metadata.

**Usage:**
```bash
npx ts-node figma_client.ts get-components <file_key>
```

**Returns:**
- Component keys and names
- Component descriptions
- Component set information

### 5. Get File Styles

Retrieve all styles defined in a file.

**Usage:**
```bash
npx ts-node figma_client.ts get-styles <file_key>
```

**Returns:**
- Color styles
- Text styles
- Effect styles
- Grid styles

### 6. Get Variables

Access design tokens and variables.

**Usage:**
```bash
npx ts-node figma_client.ts get-variables <file_key>
```

**Returns:**
- Variable collections
- Variable definitions
- Variable values and modes

### 7. Get Metadata

Get file metadata without full content.

**Usage:**
```bash
npx ts-node figma_client.ts get-metadata <file_key>
```

### 8. Parse URL

Parse a Figma URL to extract file key and node ID.

**Usage:**
```bash
npx ts-node figma_client.ts parse-url "<figma_url>"
```

## Parsing Figma URLs

Figma URLs contain the file key needed for API calls:

**Format:** `https://www.figma.com/file/{file_key}/{file_name}`

**Example:**
- URL: `https://www.figma.com/file/abc123xyz/MyDesign`
- File Key: `abc123xyz`

**With Node ID:**
- URL: `https://www.figma.com/file/abc123xyz/MyDesign?node-id=10:5`
- File Key: `abc123xyz`
- Node ID: `10:5`

## Programmatic Usage

You can also import and use the client in your own TypeScript/JavaScript code:

```typescript
import { FigmaClient, parseFigmaUrl } from './figma_client';

// Initialize client (uses FIGMA_ACCESS_TOKEN env var)
const client = new FigmaClient();

// Or pass token directly
const client = new FigmaClient('your-token-here');

// Get file data
const fileData = await client.getFile('abc123xyz');

// Get specific nodes
const nodes = await client.getFileNodes('abc123xyz', ['10:5', '10:6']);

// Export images
const images = await client.getImages('abc123xyz', ['10:5'], {
  format: 'svg',
  scale: 2
});

// Get components
const components = await client.getComponents('abc123xyz');

// Get styles
const styles = await client.getStyles('abc123xyz');

// Get variables (design tokens)
const variables = await client.getVariables('abc123xyz');

// Parse Figma URL
const { file_key, node_id } = parseFigmaUrl('https://www.figma.com/file/abc123/Design?node-id=10:5');
```

## Common Workflows

### Extract Design Tokens

To extract colors, typography, and spacing as design tokens:

1. Get variables: `npx ts-node figma_client.ts get-variables <file_key>`
2. Parse the response for variable collections
3. Convert to desired token format (CSS variables, JSON, etc.)

### Analyze Component Structure

To understand component hierarchy and properties:

1. Get components: `npx ts-node figma_client.ts get-components <file_key>`
2. For specific components, get nodes: `npx ts-node figma_client.ts get-nodes <file_key> <component_node_id>`
3. Analyze the node tree for layout, constraints, and properties

### Generate Component Code

To generate code from a Figma component:

1. Get the specific node: `npx ts-node figma_client.ts get-nodes <file_key> <node_id>`
2. Analyze the node properties (size, color, typography, layout)
3. Export component images if needed
4. Generate code based on the properties and structure

### Extract Assets

To export design assets:

1. Identify nodes to export (frames, components, icons)
2. Use export-images with appropriate format and scale
3. Download images from the returned URLs

## Understanding Node Types

Figma files contain various node types:

- **DOCUMENT**: Root node of the file
- **CANVAS**: Top-level pages
- **FRAME**: Container for designs
- **GROUP**: Collection of layers
- **VECTOR**: Vector shapes
- **RECTANGLE**, **ELLIPSE**, **POLYGON**, **STAR**: Shape primitives
- **TEXT**: Text layers
- **COMPONENT**: Reusable design element (main component)
- **INSTANCE**: Instance of a component
- **COMPONENT_SET**: Collection of component variants
- **BOOLEAN_OPERATION**: Combined shapes

## Node Properties

Key properties to examine:

- `name`: Layer name
- `type`: Node type
- `visible`: Visibility status
- `locked`: Lock status
- `children`: Child nodes (for containers)
- `absoluteBoundingBox`: Position and size
- `fills`: Fill colors and gradients
- `strokes`: Stroke colors and widths
- `effects`: Shadows, blurs
- `constraints`: Positioning rules
- `layoutMode`: Auto layout settings
- `componentProperties`: Component property definitions
- `characters`: Text content (for TEXT nodes)
- `style`: Text style properties

## Rate Limits

The Figma API has rate limits:
- **Personal Access Token**: 60 requests per minute per user
- **OAuth**: 60 requests per minute per app

The client includes automatic rate limit handling and will wait if limits are exceeded.

## Error Handling

The client handles common errors:
- Invalid file key
- Missing access token
- Network errors
- Rate limit exceeded
- Insufficient permissions

## Tips and Best Practices

1. **Cache responses**: File data doesn't change frequently, consider caching
2. **Use specific node queries**: Request specific nodes instead of entire files when possible
3. **Handle large files carefully**: Large files can have extensive node trees
4. **Export at appropriate scale**: Use scale 1 for quick previews, higher scales for production
5. **Respect rate limits**: Batch operations when possible
6. **Check permissions**: Ensure your access token has permissions for the files

## Troubleshooting

**"Invalid token" error:**
- Verify your FIGMA_ACCESS_TOKEN environment variable is set correctly
- Ensure the token hasn't expired (max 90 days for new tokens)
- Check token has appropriate scopes (file_content:read)

**"File not found" error:**
- Verify the file key is correct
- Ensure you have access to the file in Figma
- Check if the file is in a team you're not a member of

**"Rate limit exceeded" error:**
- Wait for the rate limit to reset (1 minute)
- Reduce the frequency of API calls
- Consider caching responses

## Additional Resources

- [Figma REST API Documentation](https://developers.figma.com/docs/rest-api/)
- [Figma API OpenAPI Spec](https://github.com/figma/rest-api-spec)
- [Figma Developer Community](https://forum.figma.com/c/rest-api/)
