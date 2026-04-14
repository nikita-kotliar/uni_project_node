import { EventEmitter } from "events";
import fs from "fs/promises";
import path from "path";

export class Scanner extends EventEmitter {
  async scan(directory) {
    this.emit("scan-start", { directory });

    let allFiles = [];
    try {
      const entries = await fs.readdir(directory, {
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
        console.error(`❌ Error: Directory not found: ${directory}`);
      } else if (error.code === "EACCES") {
        console.error(`❌ Error: Permission denied: ${directory}`);
      } else {
        console.error(`❌ Unexpected error: ${error.message}`);
      }
      process.exit(1);
    }

    const total = allFiles.length;
    const stats = {
      totalFiles: total,
      totalSize: 0,
      byExtension: new Map(),
      ageLast7: 0,
      ageLast30: 0,
      olderThan90: 0,
      largest: [],
      oldest: null,
    };

    const now = Date.now();

    for (let i = 0; i < total; i++) {
      const filePath = allFiles[i];
      try {
        const stat = await fs.stat(filePath);
        const ext = path.extname(filePath).toLowerCase() || "(no ext)";
        const size = stat.size;
        const mtime = stat.mtime;
        const daysOld = (now - mtime.getTime()) / (1000 * 60 * 60 * 24);

        stats.totalSize += size;

        if (!stats.byExtension.has(ext)) {
          stats.byExtension.set(ext, { count: 0, totalSize: 0 });
        }
        const extData = stats.byExtension.get(ext);
        extData.count++;
        extData.totalSize += size;

        if (daysOld <= 7) stats.ageLast7++;
        if (daysOld <= 30) stats.ageLast30++;
        if (daysOld > 90) stats.olderThan90++;

        stats.largest.push({ path: filePath, size });
        stats.largest.sort((a, b) => b.size - a.size);
        if (stats.largest.length > 3) stats.largest.pop();

        if (!stats.oldest || mtime < stats.oldest.mtime) {
          stats.oldest = {
            path: filePath,
            mtime,
            daysOld: Math.round(daysOld),
          };
        }

        this.emit("file-found", {
          path: filePath,
          size,
          current: i + 1,
          total,
        });
      } catch (error) {
        console.error(`❌ Could not stat file ${filePath}: ${error.message}`);
      }
    }

    this.emit("scan-complete", stats);
    return stats;
  }
}
