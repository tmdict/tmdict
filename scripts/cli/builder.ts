import crypto from "crypto";
import fs from "fs";
import { bundle } from "lightningcss";
import { dirname } from "path";
import sharp from "sharp";
import { SitemapStream, streamToPromise } from "sitemap";

import { AppPaths } from "./types.js";

/** Same browser targets Vite uses for the site's own CSS (Chrome 111, Firefox 114, Safari 16.4) */
const cssTargets = {
  chrome: 111 << 16,
  edge: 111 << 16,
  firefox: 114 << 16,
  safari: (16 << 16) | (4 << 8),
  ios_saf: (16 << 16) | (4 << 8),
};

/** Bundles a stylesheet's @imports and minifies it */
export function buildCssFile(filename: string): string {
  return Buffer.from(bundle({ filename, minify: true, targets: cssTargets }).code).toString();
}

/**
 * @param content Content to be written to output file
 * @param path Directory + filename of output file
 */
export function outputFile(content: string, path: string): void {
  try {
    fs.mkdirSync(dirname(path), { recursive: true });
    fs.writeFileSync(path, content);
  } catch (err) {
    console.log(err);
  }
}

/** Converts PNG to JPG and AVIF */
function optimizeImg(dir: string, output: string): void {
  function processDirectory(currentDir: string) {
    fs.readdir(currentDir, { withFileTypes: true }, (err, entries) => {
      if (err) {
        console.log(`[ ERROR fs/sharp ] ${err}`);
        return;
      }

      entries.forEach(entry => {
        const fullPath = `${currentDir}/${entry.name}`;
        const relativePath = fullPath.replace(dir, '');

        if (entry.isDirectory()) {
          // Recursively process subdirectory
          processDirectory(fullPath);
        } else if (entry.isFile() && !/(^|\/)\.[^/.]/g.test(entry.name)) {
          // Process image files
          const outfile = `${relativePath.substring(0, relativePath.lastIndexOf("."))}`;
          try {
            // Create output directories for image formats if they don't exist
            ['jpg', 'avif'].forEach(format => {
              const outDir = `${output}/${format}${outfile.substring(0, outfile.lastIndexOf("/"))}`;
              if (!fs.existsSync(outDir)) {
                fs.mkdirSync(outDir, { recursive: true });
              }
            });

            // Convert to JPG and AVIF
            sharp(fullPath).clone().jpeg({ mozjpeg: true }).toFile(`${output}/jpg${outfile}.jpg`);
            sharp(fullPath).clone().avif().toFile(`${output}/avif${outfile}.avif`);
          } catch (err) {
            console.error(`[ ERROR sharp/${fullPath} ] ${err}`);
          }
        }
      });
    });
  }
  // Start processing from the root directory
  processDirectory(dir);
}

export default class Builder {
  // Generate JSON data with `name` as key
  toJsonExport = (path: string, data: any, formatted = false): void => {
    try {
      outputFile(JSON.stringify(data, null, formatted ? 2 : undefined), path);
    } catch (err) {
      console.log(`[ERROR toJsonExport] [${path}]: ${err}`);
    }
  };

  // Synchronously copy static assets from `source` dir to `output` dir
  buildImg = (paths: AppPaths): void => {
    console.log("Building assets");
    optimizeImg(`${paths.data}/img`, "static/__generated/img");
  };

  // Post-process CSS
  buildCss = (paths: AppPaths): void => {
    console.log(`Building css`);
    let hashes: { [key: string]: string } = {};
    try {
      paths.css.files.forEach((file) => {
        const css = fs.readFileSync(`scripts/css/${file}.css`, "utf8");
        const hash = crypto.createHash("md5").update(css).digest("hex");
        console.log(`css: ${file} - hash: ${hash}`);
        hashes[file] = hash;
        outputFile(buildCssFile(`scripts/css/${file}.css`), `static/__generated/css/${hash}.css`);
      });
      this.toJsonExport("src/lib/__generated/hashes.json", hashes);
    } catch (err) {
      console.log(`[ERROR css]: ${err}`);
    }
  };

  /** Output sitemap to dist root */
  buildSitemap = (hostname: string, data: { [key: string]: any }[]): void => {
    // Create a stream to write to
    const stream = new SitemapStream({ hostname: hostname });
    // Loop over your links and add them to your stream
    data.forEach((sm) => stream.write(sm));
    // End the stream
    stream.end();
    // Return a promise that resolves with your XML string
    streamToPromise(stream).then((data) => {
      // Write sitemap to file
      outputFile(data.toString(), "static/sitemap.xml");
    });
  };
}

export const builder = new Builder();
