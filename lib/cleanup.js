import { EventEmitter } from "events";
import fsp from "fs/promises";
import path from "path";

export class Cleanup extends EventEmitter {
  async run(directory, olderThanDays, confirm = false) {
    this.emit("cleanup-start", { directory, olderThanDays, confirm });

    let allFiles = [];
    try {
      const entries = await fsp.readdir(directory, {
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

    const now = Date.now();
    const toDelete = [];

    for (const filePath of allFiles) {
      try {
        const stat = await fsp.stat(filePath);
        const daysOld = (now - stat.mtime.getTime()) / (1000 * 60 * 60 * 24);
        if (daysOld > olderThanDays) {
          toDelete.push({
            path: filePath,
            size: stat.size,
            daysOld: Math.round(daysOld),
            mtime: stat.mtime,
          });
          this.emit("file-found", {
            path: filePath,
            size: stat.size,
            daysOld: Math.round(daysOld),
          });
        }
      } catch (error) {
        if (error.code !== "EACCES") {
          console.error(`❌ Could not stat ${filePath}: ${error.message}`);
        }
      }
    }

    if (confirm) {
      let deleted = 0;
      let deletedSize = 0;
      const total = toDelete.length;

      for (let i = 0; i < total; i++) {
        const file = toDelete[i];
        try {
          await fsp.unlink(file.path);
          deleted++;
          deletedSize += file.size;
          this.emit("file-deleted", { path: file.path, current: i + 1, total });
        } catch (error) {
          if (error.code === "EACCES") {
            console.error(`❌ Permission denied: ${file.path}`);
          } else if (error.code === "ENOENT") {
            console.error(`❌ File not found (already deleted?): ${file.path}`);
          } else {
            console.error(`❌ Could not delete ${file.path}: ${error.message}`);
          }
        }
      }

      this.emit("cleanup-complete", { deleted, deletedSize, dryRun: false });
      return { toDelete, deleted, dryRun: false };
    } else {
      this.emit("cleanup-complete", { toDelete, dryRun: true });
      return { toDelete, dryRun: true };
    }
  }
}
