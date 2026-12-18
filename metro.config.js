const fs = require('node:fs');
const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');

// On Windows inside OneDrive folders, Node's readdir(withFileTypes: true)
// reports OneDrive reparse-point files as symlinks, causing Metro's readlink()
// to fail with EINVAL. Refine dirent flags via lstatSync only for reported links.
if (process.platform === 'win32') {
  const originalReaddir = fs.readdir;
  fs.readdir = function patchedReaddir(dirPath, options, callback) {
    let opts = options;
    let cb = callback;
    if (typeof opts === 'function') {
      cb = opts;
      opts = undefined;
    }

    if (!opts || typeof opts !== 'object' || !opts.withFileTypes || typeof cb !== 'function') {
      return originalReaddir.call(fs, dirPath, options, callback);
    }

    return originalReaddir.call(fs, dirPath, opts, (err, entries) => {
      if (err || !Array.isArray(entries)) {
        cb(err, entries);
        return;
      }

      for (const entry of entries) {
        if (entry && typeof entry.isSymbolicLink === 'function' && entry.isSymbolicLink()) {
          const fullPath = path.join(String(dirPath), entry.name);
          try {
            const lstat = fs.lstatSync(fullPath);
            if (!lstat.isSymbolicLink()) {
              const stat = fs.statSync(fullPath);
              const isDir = stat.isDirectory();
              entry.isSymbolicLink = () => false;
              entry.isDirectory = () => isDir;
              entry.isFile = () => !isDir;
            }
          } catch {
            // Keep original dirent methods if stat fails
          }
        }
      }

      cb(null, entries);
    });
  };
}

const config = getDefaultConfig(__dirname);

const existingBlockList = config.resolver.blockList;
const backendPattern = /[\\/]backend[\\/].*/;

config.resolver.blockList = Array.isArray(existingBlockList)
  ? [...existingBlockList, backendPattern]
  : existingBlockList
    ? [existingBlockList, backendPattern]
    : [backendPattern];

module.exports = config;
