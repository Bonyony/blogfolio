import * as sass from "sass";
import esbuild from "esbuild-wasm";
import path from "node:path";

export default function (eleventyConfig) {
  // SASS
  eleventyConfig.addTemplateFormats("scss");
  eleventyConfig.addExtension("scss", {
    outputFileExtension: "css",
    compile: async function (inputContent, inputPath) {
      let parsed = path.parse(inputPath);
      if (parsed.name.startsWith("_")) return;

      return async (data) => {
        let result = sass.compileString(inputContent, {
          loadPaths: [parsed.dir || ".", this.config.dir.includes],
        });
        return result.css;
      };
    },
  });

  // TypeScript
  eleventyConfig.on("eleventy.after", async () => {
    try {
      await esbuild.initialize({
        wasmURL: "./node_modules/esbuild-wasm/esbuild.wasm",
      });
    } catch (e) {}

    return esbuild.build({
      entryPoints: ["src/assets/ts/main.ts"],
      bundle: true,
      outfile: "_site/assets/js/main.js",
      minify: process.env.NODE_ENV === "production",
    });
  });

  // General Settings
  eleventyConfig.addWatchTarget("./src/assets/");
  eleventyConfig.addWatchTarget("./src/assets/scss/");
  eleventyConfig.addPassthroughCopy("src/assets/");

  // Shortcodes
  eleventyConfig.addShortcode("year", () => `${new Date().getFullYear()}`);

  return {
    dir: {
      input: "src",
      output: "_site",
    },
    templateFormats: ["md", "njk", "html", "liquid"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
