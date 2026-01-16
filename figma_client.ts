#!/usr/bin/env npx ts-node
/**
 * Figma API Client for Claude Code Skills
 * Provides command-line access to Figma REST API endpoints
 * 
 * TypeScript/Node.js version
 */

import * as https from 'https';
import * as url from 'url';

// ============================================================================
// Types
// ============================================================================

interface FigmaResponse {
  [key: string]: any;
}

interface ImageExportOptions {
  scale?: number;
  format?: 'png' | 'jpg' | 'svg' | 'pdf';
}

interface FileOptions {
  geometry?: string | null;
}

interface ParsedUrl {
  file_key: string | null;
  node_id: string | null;
}

// ============================================================================
// Figma Client Class
// ============================================================================

class FigmaClient {
  private readonly baseUrl = 'api.figma.com';
  private readonly accessToken: string;

  constructor(accessToken?: string) {
    this.accessToken = accessToken || process.env.FIGMA_ACCESS_TOKEN || '';
    
    if (!this.accessToken) {
      throw new Error(
        'Figma access token not found. Set FIGMA_ACCESS_TOKEN environment variable ' +
        'or pass accessToken parameter.'
      );
    }
  }

  /**
   * Make HTTP request to Figma API with rate limit handling
   */
  private async makeRequest(
    method: string,
    endpoint: string,
    params?: Record<string, string>,
    maxRetries = 3
  ): Promise<FigmaResponse> {
    const queryString = params 
      ? '?' + new URLSearchParams(params).toString() 
      : '';
    
    const options: https.RequestOptions = {
      hostname: this.baseUrl,
      path: `/v1${endpoint}${queryString}`,
      method: method,
      headers: {
        'X-Figma-Token': this.accessToken,
        'Content-Type': 'application/json'
      }
    };

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const result = await this.httpRequest(options);
        return result;
      } catch (error: any) {
        if (error.statusCode === 429) {
          // Rate limit exceeded
          const retryAfter = parseInt(error.headers?.['retry-after'] || '60', 10);
          console.error(`Rate limit exceeded. Waiting ${retryAfter} seconds...`);
          await this.sleep(retryAfter * 1000);
          continue;
        }
        
        if (attempt === maxRetries - 1) {
          throw error;
        }
        
        console.error(`Request failed (attempt ${attempt + 1}/${maxRetries}): ${error.message}`);
        await this.sleep(Math.pow(2, attempt) * 1000); // Exponential backoff
      }
    }

    throw new Error('Max retries exceeded');
  }

  /**
   * Promise wrapper for https request
   */
  private httpRequest(options: https.RequestOptions): Promise<FigmaResponse> {
    return new Promise((resolve, reject) => {
      const req = https.request(options, (res) => {
        let data = '';
        
        res.on('data', (chunk) => {
          data += chunk;
        });
        
        res.on('end', () => {
          if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
            try {
              resolve(JSON.parse(data));
            } catch {
              reject(new Error(`Failed to parse JSON response: ${data}`));
            }
          } else {
            const error: any = new Error(`HTTP ${res.statusCode}: ${res.statusMessage}`);
            error.statusCode = res.statusCode;
            error.headers = res.headers;
            error.body = data;
            reject(error);
          }
        });
      });

      req.on('error', reject);
      req.end();
    });
  }

  /**
   * Sleep utility
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get full file information including all nodes
   */
  async getFile(fileKey: string, options: FileOptions = {}): Promise<FigmaResponse> {
    const params: Record<string, string> = {};
    if (options.geometry !== null) {
      params.geometry = options.geometry || 'paths';
    }
    
    return this.makeRequest('GET', `/files/${fileKey}`, Object.keys(params).length ? params : undefined);
  }

  /**
   * Get specific nodes from a file
   */
  async getFileNodes(
    fileKey: string,
    nodeIds: string[],
    options: FileOptions = {}
  ): Promise<FigmaResponse> {
    const params: Record<string, string> = {
      ids: nodeIds.join(',')
    };
    
    if (options.geometry !== null) {
      params.geometry = options.geometry || 'paths';
    }
    
    return this.makeRequest('GET', `/files/${fileKey}/nodes`, params);
  }

  /**
   * Export images of specific nodes
   */
  async getImages(
    fileKey: string,
    nodeIds: string[],
    options: ImageExportOptions = {}
  ): Promise<FigmaResponse> {
    const params: Record<string, string> = {
      ids: nodeIds.join(','),
      scale: String(options.scale || 1),
      format: options.format || 'png'
    };
    
    return this.makeRequest('GET', `/images/${fileKey}`, params);
  }

  /**
   * Get download URLs for all images in a file
   */
  async getImageFills(fileKey: string): Promise<FigmaResponse> {
    return this.makeRequest('GET', `/files/${fileKey}/images`);
  }

  /**
   * Get all components in a file
   */
  async getComponents(fileKey: string): Promise<FigmaResponse> {
    const fileData = await this.getFile(fileKey);
    return {
      components: fileData.components || {},
      componentSets: fileData.componentSets || {}
    };
  }

  /**
   * Get all styles in a file
   */
  async getStyles(fileKey: string): Promise<FigmaResponse> {
    const fileData = await this.getFile(fileKey);
    return fileData.styles || {};
  }

  /**
   * Get local variables from a file
   */
  async getVariables(fileKey: string): Promise<FigmaResponse> {
    return this.makeRequest('GET', `/files/${fileKey}/variables/local`);
  }

  /**
   * Get file metadata without full content
   */
  async getFileMetadata(fileKey: string): Promise<FigmaResponse> {
    const fileData = await this.getFile(fileKey);
    return {
      name: fileData.name,
      lastModified: fileData.lastModified,
      thumbnailUrl: fileData.thumbnailUrl,
      version: fileData.version,
      role: fileData.role,
      editorType: fileData.editorType
    };
  }
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Parse Figma URL to extract file key and node ID
 */
function parseFigmaUrl(figmaUrl: string): ParsedUrl {
  // Match file key from URL
  const fileMatch = figmaUrl.match(/figma\.com\/(?:file|design)\/([a-zA-Z0-9]+)/);
  const fileKey = fileMatch ? fileMatch[1] : null;
  
  // Match node ID from URL
  const nodeMatch = figmaUrl.match(/node-id=([^&]+)/);
  const nodeId = nodeMatch ? nodeMatch[1] : null;
  
  return { file_key: fileKey, node_id: nodeId };
}

/**
 * Format data as pretty-printed JSON
 */
function formatJsonOutput(data: any, indent = 2): string {
  return JSON.stringify(data, null, indent);
}

// ============================================================================
// CLI Implementation
// ============================================================================

interface CliArgs {
  command: string;
  fileKey?: string;
  nodeIds?: string;
  url?: string;
  format?: 'png' | 'jpg' | 'svg' | 'pdf';
  scale?: number;
  noGeometry?: boolean;
}

function printHelp(): void {
  console.log(`
Figma API Client for Claude Code Skills

Usage: npx ts-node figma_client.ts <command> [options]

Commands:
  get-file <file_key>                    Get complete file information
  get-nodes <file_key> <node_ids>        Get specific nodes from file
  export-images <file_key> <node_ids>    Export node images
  get-components <file_key>              Get all components in file
  get-styles <file_key>                  Get all styles in file
  get-variables <file_key>               Get variables from file
  get-metadata <file_key>                Get file metadata
  parse-url <url>                        Parse Figma URL

Options:
  --format <png|jpg|svg|pdf>  Export format (default: png)
  --scale <number>            Scale multiplier (0.01-4, default: 1)
  --no-geometry               Exclude vector geometry

Examples:
  npx ts-node figma_client.ts get-file abc123xyz
  npx ts-node figma_client.ts get-nodes abc123xyz "10:5,10:6"
  npx ts-node figma_client.ts export-images abc123xyz "10:5" --format svg --scale 2
  npx ts-node figma_client.ts parse-url "https://www.figma.com/file/abc123/MyDesign"

Environment Variables:
  FIGMA_ACCESS_TOKEN    Your Figma Personal Access Token (required)
`);
}

function parseArgs(args: string[]): CliArgs {
  const result: CliArgs = {
    command: args[0] || ''
  };
  
  let i = 1;
  while (i < args.length) {
    const arg = args[i];
    
    if (arg === '--format' && args[i + 1]) {
      result.format = args[i + 1] as 'png' | 'jpg' | 'svg' | 'pdf';
      i += 2;
    } else if (arg === '--scale' && args[i + 1]) {
      result.scale = parseFloat(args[i + 1]);
      i += 2;
    } else if (arg === '--no-geometry') {
      result.noGeometry = true;
      i += 1;
    } else if (arg === '--help' || arg === '-h') {
      printHelp();
      process.exit(0);
    } else if (!result.fileKey && !arg.startsWith('--')) {
      result.fileKey = arg;
      i += 1;
    } else if (!result.nodeIds && !arg.startsWith('--')) {
      result.nodeIds = arg;
      i += 1;
    } else if (!result.url && !arg.startsWith('--')) {
      result.url = arg;
      i += 1;
    } else {
      i += 1;
    }
  }
  
  return result;
}

async function main(): Promise<number> {
  const args = parseArgs(process.argv.slice(2));
  
  if (!args.command || args.command === '--help' || args.command === '-h') {
    printHelp();
    return args.command ? 0 : 1;
  }
  
  try {
    // Handle parse-url command separately (no auth needed)
    if (args.command === 'parse-url') {
      const urlToParse = args.fileKey || args.url || '';
      const parsed = parseFigmaUrl(urlToParse);
      console.log(formatJsonOutput(parsed));
      return 0;
    }
    
    // Extract file key if URL provided
    let fileKey = args.fileKey || '';
    if (fileKey.startsWith('http')) {
      const parsed = parseFigmaUrl(fileKey);
      if (!parsed.file_key) {
        console.error('Error: Could not extract file key from URL');
        return 1;
      }
      fileKey = parsed.file_key;
    }
    
    // Initialize client
    const client = new FigmaClient();
    let result: FigmaResponse;
    
    // Execute command
    switch (args.command) {
      case 'get-file': {
        const geometry = args.noGeometry ? null : 'paths';
        result = await client.getFile(fileKey, { geometry });
        break;
      }
      
      case 'get-nodes': {
        if (!args.nodeIds) {
          console.error('Error: node_ids required for get-nodes command');
          return 1;
        }
        const nodeIds = args.nodeIds.split(',').map(n => n.trim());
        const geometry = args.noGeometry ? null : 'paths';
        result = await client.getFileNodes(fileKey, nodeIds, { geometry });
        break;
      }
      
      case 'export-images': {
        if (!args.nodeIds) {
          console.error('Error: node_ids required for export-images command');
          return 1;
        }
        const nodeIds = args.nodeIds.split(',').map(n => n.trim());
        result = await client.getImages(fileKey, nodeIds, {
          scale: args.scale,
          format: args.format
        });
        break;
      }
      
      case 'get-components': {
        result = await client.getComponents(fileKey);
        break;
      }
      
      case 'get-styles': {
        result = await client.getStyles(fileKey);
        break;
      }
      
      case 'get-variables': {
        result = await client.getVariables(fileKey);
        break;
      }
      
      case 'get-metadata': {
        result = await client.getFileMetadata(fileKey);
        break;
      }
      
      default:
        console.error(`Unknown command: ${args.command}`);
        printHelp();
        return 1;
    }
    
    // Output result as JSON
    console.log(formatJsonOutput(result));
    return 0;
    
  } catch (error: any) {
    if (error.message?.includes('access token')) {
      console.error(`Configuration error: ${error.message}`);
    } else if (error.statusCode) {
      console.error(`HTTP error: ${error.message}`);
      if (error.body) {
        console.error(`Response: ${error.body}`);
      }
    } else {
      console.error(`Error: ${error.message}`);
      if (process.env.DEBUG) {
        console.error(error.stack);
      }
    }
    return 1;
  }
}

// Export for module usage
export { FigmaClient, parseFigmaUrl, formatJsonOutput };

// Run CLI if executed directly
main().then(code => process.exit(code));
