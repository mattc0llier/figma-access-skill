# Figma Access Skill for Claude Code (TypeScript/Node.js)

This Claude Code skill enables Claude to access and extract information from Figma design files using the Figma REST API.

## Features

- 🔍 **Get complete file information** including all nodes, components, and styles
- 🎯 **Query specific nodes** for targeted information
- 🖼️ **Export images** in multiple formats (PNG, JPG, SVG, PDF)
- 🧩 **Access components** and component sets
- 🎨 **Retrieve styles** (colors, text, effects, grids)
- 🔧 **Get design variables** and tokens
- 📊 **Extract metadata** without loading full file content

## Requirements

- Node.js 16.0.0 or higher
- npm or yarn

## Installation

### 1. Directory Structure

Create a skill directory in Claude Code:

```
.claude/skills/figma-access/
├── SKILL.md
├── figma_client.ts
├── package.json
├── tsconfig.json
└── README.md
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Get a Figma Access Token

1. Log in to [Figma](https://www.figma.com)
2. Go to **Settings** → **Account** → **Personal access tokens**
3. Click **Generate new token**
4. Give it a descriptive name (e.g., "Claude Code Skill")
5. Copy the generated token

### 4. Set Environment Variable

**On macOS/Linux:**

```bash
export FIGMA_ACCESS_TOKEN="figd_your_token_here"
```

To make it permanent, add to your `~/.bashrc`, `~/.zshrc`, or `~/.profile`:

```bash
echo 'export FIGMA_ACCESS_TOKEN="figd_your_token_here"' >> ~/.zshrc
source ~/.zshrc
```

**On Windows (PowerShell):**

```powershell
$env:FIGMA_ACCESS_TOKEN = "figd_your_token_here"
```

To make it permanent:

```powershell
[System.Environment]::SetEnvironmentVariable('FIGMA_ACCESS_TOKEN', 'figd_your_token_here', 'User')
```

**On Windows (Command Prompt):**

```cmd
setx FIGMA_ACCESS_TOKEN "figd_your_token_here"
```

## Usage

### Talking to Claude

Once installed, simply mention Figma in your requests to Claude Code:

**Example conversations:**

```
"Can you analyze this Figma file? https://www.figma.com/file/abc123/DesignSystem"
```

```
"Extract all the color tokens from our design system in Figma"
```

```
"Generate React components based on this Figma component: [Figma URL]"
```

```
"Export all icons from this Figma file as SVGs"
```

### Direct Script Usage

You can also run the script directly:

#### Using ts-node (Development)

```bash
npx ts-node figma_client.ts get-file abc123xyz
```

#### Using Compiled JavaScript (Production)

```bash
# Build first
npm run build

# Then run
node dist/figma_client.js get-file abc123xyz
```

### Commands

#### Get Complete File

```bash
npx ts-node figma_client.ts get-file abc123xyz
```

Or with a URL:

```bash
npx ts-node figma_client.ts get-file "https://www.figma.com/file/abc123xyz/DesignSystem"
```

#### Get Specific Nodes

```bash
npx ts-node figma_client.ts get-nodes abc123xyz "10:5,10:6"
```

#### Export Images

```bash
npx ts-node figma_client.ts export-images abc123xyz "10:5" --format svg --scale 2
```

#### Get Components

```bash
npx ts-node figma_client.ts get-components abc123xyz
```

#### Get Styles

```bash
npx ts-node figma_client.ts get-styles abc123xyz
```

#### Get Variables

```bash
npx ts-node figma_client.ts get-variables abc123xyz
```

#### Parse a Figma URL

```bash
npx ts-node figma_client.ts parse-url "https://www.figma.com/file/abc123xyz/DesignSystem?node-id=10:5"
```

## Finding File Keys and Node IDs

### File Key

From a Figma URL like:
```
https://www.figma.com/file/abc123xyz/DesignSystem
```

The file key is: `abc123xyz`

### Node ID

1. In Figma, right-click a layer
2. Select **Copy/Paste as** → **Copy link**
3. The URL will look like:
   ```
   https://www.figma.com/file/abc123xyz/DesignSystem?node-id=10:5
   ```
4. The node ID is: `10:5`

Or use the script to parse the URL:
```bash
npx ts-node figma_client.ts parse-url "your-figma-url"
```

## Programmatic Usage

You can import and use the client in your own code:

```typescript
import { FigmaClient, parseFigmaUrl } from './figma_client';

async function main() {
  // Initialize client (uses FIGMA_ACCESS_TOKEN env var)
  const client = new FigmaClient();

  // Get file data
  const fileData = await client.getFile('abc123xyz');
  console.log('File name:', fileData.name);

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
  const { file_key, node_id } = parseFigmaUrl(
    'https://www.figma.com/file/abc123/Design?node-id=10:5'
  );
}

main();
```

## Common Use Cases

### Extract Design Tokens

```typescript
import { FigmaClient } from './figma_client';

async function extractTokens() {
  const client = new FigmaClient();
  const variables = await client.getVariables('abc123xyz');
  
  // Convert to CSS custom properties
  const cssVars = Object.entries(variables.meta?.variables || {})
    .filter(([_, v]: [string, any]) => v.resolvedType === 'COLOR')
    .map(([_, v]: [string, any]) => {
      const color = Object.values(v.valuesByMode)[0] as any;
      return `--${v.name.replace(/\//g, '-')}: rgba(${Math.round(color.r * 255)}, ${Math.round(color.g * 255)}, ${Math.round(color.b * 255)}, ${color.a});`;
    });
  
  console.log(':root {');
  cssVars.forEach(v => console.log(`  ${v}`));
  console.log('}');
}
```

### Generate Component Documentation

Ask Claude:
```
"Document all components in this Figma file: [URL]"
```

Claude will:
1. Fetch all components
2. Extract their properties
3. Generate markdown documentation

### Export Design Assets

Ask Claude:
```
"Export all icons from this Figma page as SVGs: [URL]"
```

Claude will:
1. Parse the page structure
2. Identify icon components
3. Export each as SVG
4. Save with appropriate names

## API Rate Limits

The Figma API has the following rate limits:

- **Personal Access Token**: 60 requests per minute
- **OAuth App**: 60 requests per minute

The client includes automatic rate limit handling and will wait if limits are exceeded.

## Troubleshooting

### "Invalid token" Error

**Problem**: The access token is invalid or expired.

**Solution**:
1. Verify the token is set correctly: `echo $FIGMA_ACCESS_TOKEN`
2. Generate a new token (they expire after 90 days)
3. Ensure no extra spaces or quotes in the environment variable

### "File not found" Error

**Problem**: The file key is incorrect or you don't have access.

**Solution**:
1. Verify the file key is correct
2. Make sure you can view the file in Figma
3. Check if the file is in a team you're not a member of

### "Cannot find module" Error

**Problem**: Dependencies not installed.

**Solution**:
```bash
npm install
```

### Rate Limit Exceeded

**Problem**: Too many API requests in a short time.

**Solution**: The client will automatically wait. To avoid this:
- Cache responses when possible
- Batch operations efficiently
- Wait at least 1 second between requests

## Security Best Practices

1. **Never commit tokens**: Add `.env` to `.gitignore`
2. **Use environment variables**: Don't hardcode tokens in scripts
3. **Rotate tokens regularly**: Generate new tokens every few months
4. **Limit token scope**: Only request necessary permissions
5. **Monitor usage**: Check for unexpected API calls

## Development

### Building

```bash
npm run build
```

### Running in Development

```bash
npm run dev get-file abc123xyz
```

### Type Checking

TypeScript will catch type errors at compile time.

## Resources

- [Figma REST API Documentation](https://developers.figma.com/docs/rest-api/)
- [Figma MCP Server Guide](https://help.figma.com/hc/en-us/articles/32132100833559-Guide-to-the-Figma-MCP-server)
- [Figma OpenAPI Spec](https://github.com/figma/rest-api-spec)

## Contributing

To improve this skill:

1. Test with various file types
2. Add support for new API endpoints
3. Improve error messages
4. Add caching for better performance
5. Share your improvements with the community

## License

This skill is provided as-is for use with Claude Code. Modify and distribute freely.

## Version History

- **v1.0.0** (2025-01-16): TypeScript/Node.js version
  - Converted from Python to TypeScript
  - Full type safety
  - Zero runtime dependencies (uses built-in https)
  - ES module and CommonJS support
  - Improved error handling
