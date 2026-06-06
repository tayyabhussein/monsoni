const publicConfig = {
    endpoint: "https://monsoni-lead-engine.onrender.com/api/leads",
    tokenStorageKey: "monsoniAdminToken",
    csvFilenamePrefix: "monsoni-leads",
};

module.exports = {
    ...publicConfig,
    publicConfigJson: JSON.stringify(publicConfig).replace(/</g, "\\u003c"),
};
