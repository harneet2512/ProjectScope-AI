import https from 'https';
import http from 'http';
import { URL } from 'url';

export interface WebPageData {
  html: string;
  javascriptFiles: string[];
  cssFiles: string[];
  performanceMetrics: {
    statusCode: number;
    ttfbMs: number;
    totalBytes: number;
    sslOk: boolean;
  };
}

export interface ExtractedCode {
  inlineScripts: string[];
  externalScripts: string[];
  framework: string | null;
  buildTool: string | null;
  routes: string[];
  apiEndpoints: string[];
}

export class WebFetcher {
  async fetchWebPage(url: string): Promise<WebPageData> {
    return new Promise((resolve, reject) => {
      const startTime = Date.now();
      const parsedUrl = new URL(url);
      const isHttps = parsedUrl.protocol === 'https:';
      const client = isHttps ? https : http;

      const options = {
        hostname: parsedUrl.hostname,
        port: parsedUrl.port || (isHttps ? 443 : 80),
        path: parsedUrl.pathname + parsedUrl.search,
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; ProofPortfolio/1.0)',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        },
        timeout: 10000,
      };

      const req = client.request(options, (res) => {
        const ttfbMs = Date.now() - startTime;
        let data = '';
        let totalBytes = 0;

        res.on('data', (chunk) => {
          data += chunk;
          totalBytes += chunk.length;
        });

        res.on('end', () => {
          try {
            const javascriptFiles = this.extractJavaScriptUrls(data, url);
            const cssFiles = this.extractCSSUrls(data, url);

            resolve({
              html: data,
              javascriptFiles,
              cssFiles,
              performanceMetrics: {
                statusCode: res.statusCode || 0,
                ttfbMs,
                totalBytes,
                sslOk: isHttps,
              },
            });
          } catch (error) {
            reject(error);
          }
        });
      });

      req.on('error', (error) => {
        reject(error);
      });

      req.on('timeout', () => {
        req.destroy();
        reject(new Error('Request timeout'));
      });

      req.end();
    });
  }

  private extractJavaScriptUrls(html: string, baseUrl: string): string[] {
    const scriptRegex = /<script[^>]*src=["']([^"']+)["'][^>]*>/gi;
    const urls: string[] = [];
    let match;

    while ((match = scriptRegex.exec(html)) !== null) {
      try {
        const scriptUrl = new URL(match[1], baseUrl).href;
        urls.push(scriptUrl);
      } catch (error) {
        // Skip invalid URLs
      }
    }

    return urls.slice(0, 5); // Limit to 5 JS files to avoid overload
  }

  private extractCSSUrls(html: string, baseUrl: string): string[] {
    const linkRegex = /<link[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*>/gi;
    const urls: string[] = [];
    let match;

    while ((match = linkRegex.exec(html)) !== null) {
      try {
        const cssUrl = new URL(match[1], baseUrl).href;
        urls.push(cssUrl);
      } catch (error) {
        // Skip invalid URLs
      }
    }

    return urls.slice(0, 3); // Limit to 3 CSS files
  }

  async fetchJavaScriptContent(urls: string[]): Promise<string[]> {
    const contents: string[] = [];

    for (const url of urls) {
      try {
        const content = await this.fetchTextContent(url);
        contents.push(content);
      } catch (error) {
        console.warn(`Failed to fetch JS from ${url}:`, error);
        contents.push('// Failed to fetch');
      }
    }

    return contents;
  }

  private fetchTextContent(url: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const parsedUrl = new URL(url);
      const isHttps = parsedUrl.protocol === 'https:';
      const client = isHttps ? https : http;

      const options = {
        hostname: parsedUrl.hostname,
        port: parsedUrl.port || (isHttps ? 443 : 80),
        path: parsedUrl.pathname + parsedUrl.search,
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; ProofPortfolio/1.0)',
        },
        timeout: 5000,
      };

      const req = client.request(options, (res) => {
        let data = '';

        res.on('data', (chunk) => {
          data += chunk;
          // Limit content size to prevent memory issues
          if (data.length > 500000) {
            req.destroy();
            resolve(data.slice(0, 500000));
          }
        });

        res.on('end', () => {
          resolve(data);
        });
      });

      req.on('error', reject);
      req.on('timeout', () => {
        req.destroy();
        reject(new Error('Request timeout'));
      });

      req.end();
    });
  }

  extractCodePatterns(html: string, jsContents: string[]): ExtractedCode {
    const allCode = [html, ...jsContents].join('\n');
    
    // Detect frameworks
    let framework = null;
    if (allCode.includes('React') || allCode.includes('ReactDOM')) {
      framework = 'React';
    } else if (allCode.includes('Vue') || allCode.includes('vue')) {
      framework = 'Vue';
    } else if (allCode.includes('Angular') || allCode.includes('@angular')) {
      framework = 'Angular';
    }

    // Detect build tools
    let buildTool = null;
    if (allCode.includes('__vite__') || allCode.includes('import.meta.hot')) {
      buildTool = 'Vite';
    } else if (allCode.includes('__webpack_require__') || allCode.includes('webpackChunkName')) {
      buildTool = 'Webpack';
    } else if (allCode.includes('__NEXT_DATA__') || allCode.includes('next/')) {
      buildTool = 'Next.js';
    }

    // Extract inline scripts
    const inlineScriptRegex = /<script[^>]*>([^<]+)<\/script>/gi;
    const inlineScripts: string[] = [];
    let match;
    while ((match = inlineScriptRegex.exec(html)) !== null) {
      inlineScripts.push(match[1]);
    }

    return {
      inlineScripts,
      externalScripts: jsContents,
      framework,
      buildTool,
      routes: [],
      apiEndpoints: [],
    };
  }

  // Discover internal routes from HTML links
  discoverRoutes(html: string, baseUrl: string): string[] {
    const linkRegex = /<a[^>]*href=["\']([\/][^"\']*)["\']/gi;
    const routes = new Set<string>();
    let match;

    while ((match = linkRegex.exec(html)) !== null) {
      const path = match[1];
      if (path.startsWith('/') && !path.includes('http') && !path.includes('#')) {
        routes.add(path);
      }
    }

    return Array.from(routes).slice(0, 10); // Limit to 10 routes
  }

  // Detect API endpoints from JavaScript code
  detectApiEndpoints(jsContents: string[]): string[] {
    const endpoints = new Set<string>();
    const allJs = jsContents.join('\n');
    
    // Look for fetch() calls and axios requests
    const apiRegex = /(?:fetch|axios\.(?:get|post|put|delete))\(['"`](\/api\/[^'`"]+)['"`]/gi;
    let match;
    
    while ((match = apiRegex.exec(allJs)) !== null) {
      endpoints.add(match[1]);
    }
    
    return Array.from(endpoints).slice(0, 10);
  }
}