# Figma Skill Usage Examples (TypeScript/Node.js)

This document provides practical examples of using the Figma skill with Claude Code.

## Basic Examples

### Example 1: Analyze a Design System

**Conversation:**
```
User: "Analyze this Figma design system: https://www.figma.com/file/abc123/DesignSystem"

Claude: I'll analyze the design system for you.
[Runs: npx ts-node figma_client.ts get-file abc123]

Based on the analysis:
- File contains 5 pages
- 47 components defined
- 12 color styles
- 8 text styles
- 3 variable collections with 156 tokens total
- Last modified: 2 days ago

Key components include:
- Button variants (primary, secondary, tertiary)
- Input fields and form controls
- Navigation components
- Card layouts
```

### Example 2: Extract Design Tokens

**Conversation:**
```
User: "Extract all color tokens from our Figma file and convert them to CSS variables"

Claude: I'll extract the color tokens and convert them to CSS.
[Runs: npx ts-node figma_client.ts get-variables abc123]

Here are your color tokens as CSS custom properties:

:root {
  /* Primary Colors */
  --color-primary-100: #e3f2fd;
  --color-primary-500: #2196f3;
  --color-primary-900: #0d47a1;
  
  /* Semantic Colors */
  --color-success: #4caf50;
  --color-warning: #ff9800;
  --color-error: #f44336;
  
  /* Neutral Colors */
  --color-gray-100: #f5f5f5;
  --color-gray-500: #9e9e9e;
  --color-gray-900: #212121;
}
```

### Example 3: Generate Component Code

**Conversation:**
```
User: "Generate a React component based on this Figma button: https://www.figma.com/file/abc123/DesignSystem?node-id=10:5"

Claude: I'll analyze the button component and generate React code.
[Runs: npx ts-node figma_client.ts get-nodes abc123 "10:5"]

Based on the Figma design, here's the React component:

[Creates Button.tsx artifact with proper styling, variants, and TypeScript types]
```

## Advanced Examples

### Example 4: Export All Icons as SVG

**Conversation:**
```
User: "Find all icons in the 'Icons' page and export them as SVGs"

Claude: I'll locate and export all icons.
[Runs: npx ts-node figma_client.ts get-file abc123]
[Identifies icon components on the Icons page]
[Runs: npx ts-node figma_client.ts export-images abc123 "10:5,10:6,10:7" --format svg]

I've exported 24 icons from the Icons page:
- arrow-left.svg
- arrow-right.svg
- check.svg
[... list continues ...]

Here are the download URLs for the SVGs:
[Provides organized list with URLs]
```

### Example 5: Component Documentation

**Conversation:**
```
User: "Create comprehensive documentation for all button variants"

Claude: I'll generate documentation for the button components.
[Runs: npx ts-node figma_client.ts get-components abc123]
[Analyzes button variants and their properties]

[Creates markdown documentation artifact with:
- Component overview
- Visual examples
- Props table
- Usage guidelines
- Accessibility notes
- Code examples]
```

### Example 6: Compare Design and Code

**Conversation:**
```
User: "Compare the spacing values in our Figma file with our current Tailwind config"

Claude: I'll extract the spacing tokens and compare them.
[Runs: npx ts-node figma_client.ts get-variables abc123]
[Reads tailwind.config.js]

Comparison of spacing tokens:

Matching values:
✓ spacing-xs: 4px (matches)
✓ spacing-sm: 8px (matches)
✓ spacing-md: 16px (matches)

Differences found:
⚠ spacing-lg: Figma=24px, Tailwind=20px
⚠ spacing-xl: Figma=48px, Tailwind=32px

Missing in Tailwind:
✗ spacing-2xs: 2px
✗ spacing-2xl: 64px

Recommendations:
[Provides suggestions for aligning the configs]
```

## Workflow Examples

### Workflow 1: Design to Code Pipeline

```
1. User: "Let's implement the new pricing card from Figma"
   
2. Claude analyzes the component:
   - Gets component structure
   - Identifies styles and properties
   - Exports component image

3. User: "Generate the React component with TypeScript"
   
4. Claude creates:
   - PricingCard.tsx with proper types
   - PricingCard.module.css with styles
   - PricingCard.stories.tsx for Storybook

5. User: "Add tests"
   
6. Claude generates:
   - Unit tests for component logic
   - Visual regression tests
   - Accessibility tests
```

### Workflow 2: Design System Audit

```
1. User: "Audit our design system for consistency"

2. Claude performs comprehensive check:
   - Analyzes all color values
   - Checks typography scale
   - Reviews spacing tokens
   - Examines component variants

3. Claude provides report:
   - Inconsistencies found
   - Unused tokens
   - Missing documentation
   - Recommendations

4. User: "Create tasks for the issues"

5. Claude generates:
   - GitHub issues with details
   - Priority ranking
   - Implementation suggestions
```

### Workflow 3: Asset Export and Organization

```
1. User: "Export all product images for the marketing site"

2. Claude:
   - Identifies product image frames
   - Exports at 2x for retina displays
   - Organizes by product category
   - Generates optimized filenames

3. User: "Create an image manifest"

4. Claude creates:
   - JSON file with all image metadata
   - Mapping of image IDs to filenames
   - Alternative text suggestions
   - Usage guidelines
```

## Integration Examples

### Example 7: Sync with Storybook

**Goal:** Keep Storybook stories in sync with Figma components

```
User: "Update our Storybook stories to match the latest Figma components"

Claude:
1. Fetches all components from Figma
2. Compares with existing .stories.tsx files
3. Identifies changes:
   - New components to add
   - Modified props
   - Deprecated variants
4. Updates story files with:
   - Latest props
   - Updated examples
   - New variant combinations
5. Generates migration notes
```

### Example 8: Token Synchronization

**Goal:** Keep design tokens in sync across platforms

```
User: "Sync our design tokens from Figma to all platforms"

Claude:
1. Extracts all variables from Figma
2. Generates platform-specific files:
   - tokens.css (CSS custom properties)
   - tokens.scss (SASS variables)
   - tokens.ts (TypeScript constants)
   - tokens.json (raw JSON)
   - tokens.xml (Android resources)
   - Colors.swift (iOS color assets)
3. Validates token naming conventions
4. Creates changelog of updates
```

### Example 9: Design QA Automation

**Goal:** Automatically check designs for common issues

```
User: "Run design QA on our latest Figma updates"

Claude:
1. Fetches recent file changes
2. Checks for:
   - Colors not in design system
   - Text styles not from library
   - Inconsistent spacing
   - Missing component descriptions
   - Unlabeled layers
   - Improperly named instances
3. Generates QA report with:
   - Issues found (categorized)
   - Affected layers (with links)
   - Suggested fixes
   - Best practice reminders
```

## TypeScript Code Examples

### Extract Colors as TypeScript Types

```typescript
import { FigmaClient } from './figma_client';

interface ColorToken {
  name: string;
  value: string;
  rgba: { r: number; g: number; b: number; a: number };
}

async function extractColorTypes(): Promise<ColorToken[]> {
  const client = new FigmaClient();
  const variables = await client.getVariables('abc123xyz');
  
  const colors: ColorToken[] = [];
  
  for (const [id, variable] of Object.entries(variables.meta?.variables || {})) {
    const v = variable as any;
    if (v.resolvedType === 'COLOR') {
      const color = Object.values(v.valuesByMode)[0] as any;
      colors.push({
        name: v.name,
        value: `rgba(${Math.round(color.r * 255)}, ${Math.round(color.g * 255)}, ${Math.round(color.b * 255)}, ${color.a})`,
        rgba: color
      });
    }
  }
  
  return colors;
}
```

### Generate Component Props from Figma

```typescript
import { FigmaClient } from './figma_client';

async function generateComponentTypes(fileKey: string, nodeId: string) {
  const client = new FigmaClient();
  const nodeData = await client.getFileNodes(fileKey, [nodeId]);
  
  const node = Object.values(nodeData.nodes)[0] as any;
  const component = node.document;
  
  // Extract component properties
  const props = component.componentPropertyDefinitions || {};
  
  // Generate TypeScript interface
  let typeDefinition = `interface ${component.name.replace(/\s+/g, '')}Props {\n`;
  
  for (const [propName, propDef] of Object.entries(props)) {
    const def = propDef as any;
    let tsType = 'any';
    
    switch (def.type) {
      case 'TEXT':
        tsType = 'string';
        break;
      case 'BOOLEAN':
        tsType = 'boolean';
        break;
      case 'VARIANT':
        tsType = def.variantOptions.map((o: string) => `'${o}'`).join(' | ');
        break;
      case 'INSTANCE_SWAP':
        tsType = 'React.ReactNode';
        break;
    }
    
    typeDefinition += `  ${propName}${def.defaultValue ? '?' : ''}: ${tsType};\n`;
  }
  
  typeDefinition += '}';
  
  return typeDefinition;
}
```

### Batch Export with Progress

```typescript
import { FigmaClient } from './figma_client';

async function batchExport(
  fileKey: string, 
  nodeIds: string[], 
  format: 'png' | 'svg' = 'png'
) {
  const client = new FigmaClient();
  const batchSize = 10;
  const results: Record<string, string> = {};
  
  for (let i = 0; i < nodeIds.length; i += batchSize) {
    const batch = nodeIds.slice(i, i + batchSize);
    console.log(`Exporting batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(nodeIds.length / batchSize)}...`);
    
    const images = await client.getImages(fileKey, batch, { format });
    Object.assign(results, images.images);
    
    // Respect rate limits
    if (i + batchSize < nodeIds.length) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
  
  return results;
}
```

## Testing Your Setup

### Quick Test Commands

Test if everything is working:

```bash
# 1. Check if token is set
echo $FIGMA_ACCESS_TOKEN

# 2. Test parsing a URL
npx ts-node figma_client.ts parse-url "https://www.figma.com/file/test123/TestFile"

# 3. Try getting a public file (use any public Figma file)
npx ts-node figma_client.ts get-metadata YOUR_FILE_KEY

# 4. Test with Claude
```

Then in Claude Code:
```
"Can you check if the Figma skill is working?"
```

Claude should respond by attempting to access the Figma API.

## Example Output Formats

### Component JSON Structure

```json
{
  "components": {
    "1:234": {
      "key": "abc123",
      "name": "Button/Primary",
      "description": "Primary action button",
      "documentationLinks": [],
      "componentSetId": "1:100"
    }
  }
}
```

### Style JSON Structure

```json
{
  "styles": {
    "2:345": {
      "key": "def456",
      "name": "Color/Primary/500",
      "description": "Primary brand color",
      "styleType": "FILL"
    }
  }
}
```

### Variable JSON Structure

```json
{
  "meta": {
    "variableCollections": {
      "VariableCollectionId:123": {
        "name": "Colors",
        "modes": [
          {
            "modeId": "123:0",
            "name": "Light"
          }
        ]
      }
    },
    "variables": {
      "VariableID:456": {
        "name": "color/primary/500",
        "resolvedType": "COLOR",
        "valuesByMode": {
          "123:0": {
            "r": 0.13,
            "g": 0.59,
            "b": 0.95,
            "a": 1
          }
        }
      }
    }
  }
}
```

## Tips for Best Results

1. **Be Specific**: Instead of "analyze this file", say "extract all color tokens from this file"

2. **Provide Context**: Tell Claude what you want to do with the data (e.g., "generate CSS", "create documentation")

3. **Iterate**: Start with broad requests, then drill down into specifics

4. **Use Links**: Provide full Figma URLs when possible - they contain both file key and node ID

5. **Request Formats**: Specify output format (JSON, CSS, TypeScript, etc.) if you have a preference

6. **Batch Operations**: For multiple items, ask Claude to process them together for efficiency

## Common Patterns

### Pattern: Design Token Extraction

```
"Extract [token type] from Figma and convert to [format]"

Examples:
- "Extract color tokens from Figma and convert to CSS variables"
- "Extract typography tokens and create TypeScript definitions"
- "Get spacing tokens and generate Tailwind config"
```

### Pattern: Component Generation

```
"Generate [framework] component from Figma [component type] at [URL]"

Examples:
- "Generate React component from Figma button at [URL]"
- "Create Vue component based on this card design"
- "Build Angular component matching this navigation"
```

### Pattern: Documentation

```
"Document [what] from Figma [where]"

Examples:
- "Document all components from the Components page"
- "Create prop documentation for button variants"
- "Generate style guide from text styles"
```

### Pattern: Export

```
"Export [what] as [format] from [where]"

Examples:
- "Export all icons as SVGs from the Icons page"
- "Export product images as 2x PNGs"
- "Get all illustrations as PDFs"
```

## Next Steps

After testing these examples:

1. **Create Your Own Workflows**: Adapt these patterns to your specific needs
2. **Automate Routine Tasks**: Identify repetitive design-to-code tasks to automate
3. **Share with Team**: Document your custom workflows for team members
4. **Provide Feedback**: Help improve the skill by noting what works well and what doesn't

## Need Help?

If something isn't working as expected:

1. Check the troubleshooting section in README.md
2. Verify your access token has the right permissions
3. Ensure you have access to the Figma files you're querying
4. Check the Figma API status at status.figma.com
5. Review the error messages - they often point to the solution
