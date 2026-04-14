import { EventEmitter } from "events";
import fs from "fs";
import fsp from "fs/promises";
import path from "path";
import crypto from "crypto";

export class DuplicateFinder extends EventEmitter {
  calculateHash(filePath) {
    return new Promise((resolve, reject) => {
      const hash = crypto.createHash("sha256");
      const stream = fs.createReadStream(filePath);
      stream.on("data", (chunk) => hash.update(chunk));
      stream.on("end", () => resolve(hash.digest("hex")));
      stream.on("error", reject);
    });
  }

  async find(directory) {
    this.emit("find-start", { directory });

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

    const total = allFiles.length;
    const hashMap = new Map(); 

    for (let i = 0; i < total; i++) {
      const filePath = allFiles[i];
      try {
        const stat = await fsp.stat(filePath);
        const hash = await this.calculateHash(filePath);

        if (!hashMap.has(hash)) {
          hashMap.set(hash, []);
        }
        hashMap.get(hash).push({ path: filePath, size: stat.size });

        this.emit("file-processed", { path: filePath, current: i + 1, total });
      } catch (error) {
        console.error(`❌ Could not process ${filePath}: ${error.message}`);
      }
    }

    const duplicates = [];
    for (const [hash, files] of hashMap) {
      if (files.length > 1) {
        duplicates.push({ hash, files, size: files[0].size });
      }
    }

    this.emit("duplicates-found", { duplicates });
    return duplicates;
  }
}
