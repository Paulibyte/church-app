module.exports = {
  apps: [{
    name: "church",
    cwd: __dirname,
    script: "node_modules/next/dist/bin/next",
    args: "start -p 3030",
    env: { NODE_ENV: "production" },
    max_memory_restart: "400M",
  }],
};
