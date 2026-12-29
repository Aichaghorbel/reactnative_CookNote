const files = new Set();

module.exports = {
  DocumentDirectoryPath: '/mock-documents',
  exists: async path => files.has(path),
  mkdir: async path => {
    files.add(path);
  },
  copyFile: async (_src, dest) => {
    files.add(dest);
  },
  unlink: async path => {
    files.delete(path);
  },
};
