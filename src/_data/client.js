module.exports = {
    name: "Monsoni",
    // Email is intentionally NOT rendered as a public contact route - visitors
    // are routed through /contact/. Kept here for schema/internal use only.
    email: "hello@monsoni.net",
    // No public phone, address or social profiles yet. Leave these empty
    // (rather than placeholder values) so nothing fake can ever render.
    // The schema components check these before outputting anything.
    phoneForTel: "",
    phoneFormatted: "",
    address: null,
    socials: null,
    //! Make sure you include the file protocol (e.g. https://) and that NO TRAILING SLASH is included
    domain: "https://monsoni.net",
    // Passing the isProduction variable for use in HTML templates
    isProduction: process.env.ELEVENTY_ENV === "PROD",
};
