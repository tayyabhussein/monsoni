const ENDPOINT = "https://monsoni-lead-engine.onrender.com/api/leads";
const TOKEN_KEY = "monsoniAdminToken";

const tokenInput = document.getElementById("admin-token");
const loadButton = document.getElementById("load-leads");
const clearButton = document.getElementById("clear-token");
const statusMessage = document.getElementById("leads-status");
const tableWrap = document.querySelector(".table-wrap");
const leadsBody = document.getElementById("leads-body");

const setStatus = (message, type = "info") => {
    statusMessage.textContent = message;
    statusMessage.dataset.type = type;
};

const setLoading = (isLoading) => {
    loadButton.disabled = isLoading;
    loadButton.textContent = isLoading ? "Loading..." : "Load leads";
};

const formatDate = (value) => {
    if (!value) {
        return "";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return new Intl.DateTimeFormat("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(date);
};

const getLeadDate = (lead) => lead.submitted_at || lead.created_at || "";

const createCell = (text) => {
    const cell = document.createElement("td");
    cell.textContent = text || "";
    return cell;
};

const renderLeads = (leads) => {
    leadsBody.replaceChildren();

    leads.forEach((lead) => {
        const row = document.createElement("tr");

        row.append(
            createCell(formatDate(getLeadDate(lead))),
            createCell(lead.name),
            createCell(lead.email),
            createCell(lead.phone),
            createCell(lead.findUs),
            createCell(lead.status),
            createCell(lead.message),
        );

        leadsBody.append(row);
    });

    tableWrap.hidden = false;
};

const getToken = () => tokenInput.value.trim();

const loadLeads = async () => {
    const token = getToken();

    if (!token) {
        tableWrap.hidden = true;
        setStatus("Paste your admin token before loading leads.", "error");
        tokenInput.focus();
        return;
    }

    sessionStorage.setItem(TOKEN_KEY, token);
    setLoading(true);
    setStatus("Loading leads...");

    try {
        const response = await fetch(ENDPOINT, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        if (response.status === 401) {
            tableWrap.hidden = true;
            setStatus("Unauthorized. Check your admin token.", "error");
            return;
        }

        let result;

        try {
            result = await response.json();
        } catch {
            throw new Error("Invalid response from lead engine.");
        }

        if (!response.ok || !result.ok || !Array.isArray(result.leads)) {
            throw new Error("Lead engine returned an unexpected response.");
        }

        renderLeads(result.leads);
        setStatus(result.leads.length ? `Loaded ${result.leads.length} lead${result.leads.length === 1 ? "" : "s"}.` : "No leads found.", "success");
    } catch (error) {
        tableWrap.hidden = true;
        setStatus(error.message || "Unable to load leads. Please try again.", "error");
    } finally {
        setLoading(false);
    }
};

const clearToken = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    tokenInput.value = "";
    tableWrap.hidden = true;
    leadsBody.replaceChildren();
    setStatus("Token cleared for this browser session.");
    tokenInput.focus();
};

tokenInput.value = sessionStorage.getItem(TOKEN_KEY) || "";

loadButton.addEventListener("click", loadLeads);
clearButton.addEventListener("click", clearToken);
tokenInput.addEventListener("input", () => {
    const token = getToken();

    if (token) {
        sessionStorage.setItem(TOKEN_KEY, token);
    } else {
        sessionStorage.removeItem(TOKEN_KEY);
    }
});
tokenInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        loadLeads();
    }
});
