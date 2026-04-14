import { EventEmitter } from "events";
import fs from "fs";
import fsp from "fs/promises";
import path from "path";
import { pipeline } from "stream/promises";

const CATEGORIES = {
  Documents: [
    ".pdf",
    ".docx",
    ".doc",
    ".txt",
    ".md",
    ".xlsx",
    ".pptx",
    ".odt",
    ".rtf",
    ".csv",
  ],
  Images: [
    ".png",
    ".jpg",
    ".jpeg",
    ".gif",
    ".svg",
    ".webp",
    ".bmp",
    ".tiff",
    ".ico",
  ],
  Archives: [".zip", ".rar", ".tar", ".gz", ".7z", ".bz2", ".xz"],
  Code: [
    ".js",
    ".ts",
    ".py",
    ".java",
    ".cpp",
    ".c",
    ".h",
    ".html",
    ".css",
    ".json",
    ".xml",
    ".sh",
    ".rb",
    ".go",
    ".rs",
    ".php",
  ],
  Videos: [".mp4", ".avi", ".mkv", ".mov", ".webm", ".flv", ".wmv", ".m4v"],
  Other: [],
};

const LARGE_FILE_THRESHOLD = 10 * 1024 * 1024;

function getCategoryForExt(ext) {
  const lower = ext.toLowerCase();
  for (const [category, extensions] of Object.entries(CATEGORIES)) {
    if (category === "Other") continue;
    if (extensions.includes(lower)) return category;
  }
  return "Other";
}

async function resolveConflict(targetPath) {
  let resolved = targetPath;
  const dir = path.dirname(targetPath);
  const ext = path.extname(targetPath);
  const base = path.basename(targetPath, ext);

  let counter = 1;
  while (true) {
    try {
      await fsp.access(resolved);
      resolved = path.join(dir, `${base}(${counter})${ext}`);
      counter++;
    } catch {
      break;
    }
  }
  return resolved;
}

export class Organizer extends EventEmitter {
  async organize(sourceDir, targetDir) {
    this.emit("organize-start", { sourceDir, targetDir });

    let allFiles = [];
    try {
      const entries = await fsp.readdir(sourceDir, {
        recursive: true,
        withFileTypes: true,
      });
      for (const entry of entries) {
        if (entry.isFile()) {
          const fullPath = path.join(
            entry.parentPath ?? entry.path,
            entry.name,
          );
          allFiles.push(fullPath);
        }
      }
    } catch (error) {
      if (error.code === "ENOENT") {
        console.error(`❌ Error: Source directory not found: ${sourceDir}`);
      } else if (error.code === "EACCES") {
        console.error(`❌ Error: Permission denied: ${sourceDir}`);
      } else {
        console.error(`❌ Unexpected error: ${error.message}`);
      }
      process.exit(1);
    }

    const categoryDirs = {};
    for (const category of Object.keys(CATEGORIES)) {
      const categoryPath = path.join(targetDir, category);
      try {
        await fsp.mkdir(categoryPath, { recursive: true });
        categoryDirs[category] = categoryPath;
        this.emit("folder-created", { category, categoryPath });
      } catch (error) {
        console.error(
          `❌ Could not create directory ${categoryPath}: ${error.message}`,
        );
        process.exit(1);
      }
    }

    const total = allFiles.length;
    const summary = {};
    for (const cat of Object.keys(CATEGORIES)) summary[cat] = 0;
    let totalSize = 0;

    for (let i = 0; i < total; i++) {
      const filePath = allFiles[i];
      const ext = path.extname(filePath);
      const category = getCategoryForExt(ext);
      const fileName = path.basename(filePath);
      let targetPath = path.join(categoryDirs[category], fileName);

      try {
        const stat = await fsp.stat(filePath);
        targetPath = await resolveConflict(targetPath);

        this.emit("copy-start", {
          filePath,
          targetPath,
          current: i + 1,
          total,
        });

        if (stat.size >= LARGE_FILE_THRESHOLD) {
          await pipeline(
            fs.createReadStream(filePath),
            fs.createWriteStream(targetPath),
          );
        } else {
          await fsp.copyFile(filePath, targetPath);
        }

        summary[category]++;
        totalSize += stat.size;
        this.emit("copy-complete", {
          filePath,
          targetPath,
          current: i + 1,
          total,
        });
      } catch (error) {
        if (error.code === "EACCES") {
          console.error(`❌ Permission denied: ${filePath}`);
        } else {
          console.error(`❌ Could not copy ${filePath}: ${error.message}`);
        }
        this.emit("copy-error", { filePath, error });
      }
    }

    this.emit("organize-complete", { summary, totalFiles: total, totalSize });
    return { summary, totalFiles: total, totalSize };
  }
}
