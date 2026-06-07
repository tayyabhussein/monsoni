const leadSystemConfig = window.LEAD_SYSTEM_CONFIG || {};
const ENDPOINT = leadSystemConfig.endpoint;
const TOKEN_KEY = leadSystemConfig.tokenStorageKey || "leadAdminToken";
const CSV_FILENAME_PREFIX = leadSystemConfig.csvFilenamePrefix || "leads";
const LEAD_STATUS_OPTIONS = ["new", "contacted", "closed"];

const tokenInput = document.getElementById("admin-token");
const loadButton = document.getElementById("load-leads");
const clearButton = document.getElementById("clear-token");
const statusMessage = document.getElementById("leads-status");
const filterControls = document.getElementById("leads-filters");
const searchInput = document.getElementById("lead-search");
const statusFilter = document.getElementById("lead-status-filter");
const clearFiltersButton = document.getElementById("clear-filters");
const leadCount = document.getElementById("lead-count");
const noResultsMessage = document.getElementById("leads-no-results");
const tableWrap = document.querySelector(".table-wrap");
const leadsBody = document.getElementById("leads-body");
const exportButton = document.getElementById("export-csv");

let allLeads = [];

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

const createCell = (text, label) => {
    const cell = document.createElement("td");
    cell.textContent = text || "";
    cell.dataset.label = label;
    return cell;
};

const getLeadStatus = (lead) => (
    LEAD_STATUS_OPTIONS.includes(lead.lead_status) ? lead.lead_status : "new"
);

const getSearchValue = (value) => String(value ?? "").toLowerCase();

const getLeadSearchText = (lead) => [
    lead.name,
    lead.email,
    lead.phone,
    lead.company,
    lead.message,
    lead.findUs,
    lead.admin_notes,
    getLeadStatus(lead),
].map(getSearchValue).join(" ");

const getFilteredLeads = () => {
    const searchTerm = searchInput.value.trim().toLowerCase();
    const selectedStatus = statusFilter.value;

    return allLeads.filter((lead) => {
        if (selectedStatus && getLeadStatus(lead) !== selectedStatus) {
            return false;
        }

        if (!searchTerm) {
            return true;
        }

        return getLeadSearchText(lead).includes(searchTerm);
    });
};

const normalizeCsvValue = (value) => {
    let text = String(value ?? "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");

    if (/^[=+\-@]/.test(text)) {
        text = `'${text}`;
    }

    const escaped = text.replace(/"/g, '""');
    return `"${escaped}"`;
};

const createCsvRow = (cells) => cells.map(normalizeCsvValue).join(",");

const getExportFilename = () => {
    const date = new Date().toISOString().slice(0, 10);
    return `${CSV_FILENAME_PREFIX}-${date}.csv`;
};

const hasLeadEndpoint = () => {
    if (ENDPOINT) {
        return true;
    }

    setStatus("Lead system endpoint is not configured.", "error");
    return false;
};

const buildLeadsCsv = (leads) => {
    const header = [
        "Submitted at",
        "Name",
        "Email",
        "Phone",
        "Source",
        "Lead status",
        "Message",
        "Admin notes",
    ];

    const rows = [createCsvRow(header)];

    leads.forEach((lead) => {
        rows.push(createCsvRow([
            formatDate(getLeadDate(lead)),
            lead.name,
            lead.email,
            lead.phone,
            lead.findUs,
            getLeadStatus(lead),
            lead.message,
            lead.admin_notes,
        ]));
    });

    return rows.join("\r\n");
};

const updateExportState = () => {
    if (exportButton) {
        exportButton.disabled = allLeads.length === 0;
    }
};

const exportLeadsCsv = () => {
    if (!allLeads.length) {
        setStatus("Load leads before exporting CSV.", "error");
        return;
    }

    const visibleLeads = getFilteredLeads();

    if (!visibleLeads.length) {
        setStatus("No visible leads to export. Change filters before exporting.", "error");
        return;
    }

    const csvText = buildLeadsCsv(visibleLeads);
    const blob = new Blob(["\uFEFF", csvText], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = getExportFilename();
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setStatus(`Exported ${visibleLeads.length} visible lead${visibleLeads.length === 1 ? "" : "s"} to CSV.`, "success");
};

const updateFilterSummary = (filteredLeads) => {
    leadCount.textContent = `Showing ${filteredLeads.length} of ${allLeads.length} lead${allLeads.length === 1 ? "" : "s"}`;
};

const renderFilteredLeads = () => {
    const filteredLeads = getFilteredLeads();
    const hasLeads = allLeads.length > 0;
    const hasResults = filteredLeads.length > 0;

    filterControls.hidden = !hasLeads;
    noResultsMessage.hidden = !hasLeads || hasResults;
    renderLeads(filteredLeads);
    tableWrap.hidden = !hasResults;

    updateExportState();

    if (hasLeads) {
        updateFilterSummary(filteredLeads);
    } else {
        leadCount.textContent = "";
    }
};

const clearFilters = () => {
    searchInput.value = "";
    statusFilter.value = "";
    renderFilteredLeads();
};

const updateLeadStatus = async (select, leadId, previousValue) => {
    const token = getToken();
    const nextValue = select.value;

    if (!hasLeadEndpoint()) {
        select.value = previousValue;
        return;
    }

    if (!token) {
        select.value = previousValue;
        setStatus("Paste your admin token before updating a lead status.", "error");
        tokenInput.focus();
        return;
    }

    sessionStorage.setItem(TOKEN_KEY, token);
    select.disabled = true;
    setStatus(`Updating lead status to ${nextValue}...`);

    try {
        const response = await fetch(`${ENDPOINT}/${encodeURIComponent(leadId)}/lead-status`, {
            method: "PATCH",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ leadStatus: nextValue }),
        });

        if (response.status === 401) {
            throw new Error("Unauthorized. Check your admin token.");
        }

        if (!response.ok) {
            throw new Error("Unable to update lead status. Please try again.");
        }

        select.dataset.currentValue = nextValue;
        allLeads = allLeads.map((lead) => (
            lead.id === leadId ? { ...lead, lead_status: nextValue } : lead
        ));
        renderFilteredLeads();
        setStatus(`Lead status updated to ${nextValue}.`, "success");
    } catch (error) {
        select.value = previousValue;
        setStatus(error.message || "Unable to update lead status. Please try again.", "error");
    } finally {
        select.disabled = false;
    }
};

const createLeadStatusCell = (lead) => {
    const cell = document.createElement("td");
    const currentValue = getLeadStatus(lead);

    cell.dataset.label = "Status";

    if (!lead.id) {
        cell.textContent = currentValue;
        return cell;
    }

    const select = document.createElement("select");
    select.className = "lead-status-select";
    select.dataset.currentValue = currentValue;
    select.setAttribute("aria-label", `Lead status for ${lead.name || lead.email || "lead"}`);

    LEAD_STATUS_OPTIONS.forEach((status) => {
        const option = document.createElement("option");
        option.value = status;
        option.textContent = status;
        select.append(option);
    });

    select.value = currentValue;
    select.addEventListener("change", () => {
        updateLeadStatus(select, lead.id, select.dataset.currentValue || "new");
    });

    cell.append(select);
    return cell;
};

const updateLeadAdminNotes = async (button, textarea, leadId) => {
    const token = getToken();
    const adminNotes = textarea.value;

    if (!hasLeadEndpoint()) {
        return;
    }

    if (!leadId) {
        setStatus("Unable to save this note because the lead is missing an ID.", "error");
        return;
    }

    if (!token) {
        setStatus("Paste your admin token before saving a private note.", "error");
        tokenInput.focus();
        return;
    }

    sessionStorage.setItem(TOKEN_KEY, token);
    button.disabled = true;
    textarea.disabled = true;
    button.textContent = "Saving...";
    setStatus("Saving private internal note...");

    try {
        const response = await fetch(`${ENDPOINT}/${encodeURIComponent(leadId)}/admin-notes`, {
            method: "PATCH",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ admin_notes: adminNotes }),
        });

        if (response.status === 401) {
            throw new Error("Unauthorized. Check your admin token.");
        }

        if (!response.ok) {
            throw new Error("Unable to save private note. Please try again.");
        }

        allLeads = allLeads.map((lead) => (
            lead.id === leadId ? { ...lead, admin_notes: adminNotes } : lead
        ));
        renderFilteredLeads();
        setStatus("Private internal note saved.", "success");
    } catch (error) {
        setStatus(error.message || "Unable to save private note. Please try again.", "error");
        button.disabled = false;
        textarea.disabled = false;
        button.textContent = "Save note";
    }
};

const createLeadNotesRow = (lead) => {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    const notesWrap = document.createElement("div");
    const label = document.createElement("label");
    const labelText = document.createElement("span");
    const textarea = document.createElement("textarea");
    const button = document.createElement("button");

    row.className = "lead-notes-row";
    cell.className = "lead-notes-cell";
    cell.colSpan = 7;
    notesWrap.className = "lead-notes";
    label.className = "lead-notes-field";
    labelText.className = "lead-notes-label";
    labelText.textContent = "Private internal notes";
    textarea.className = "lead-notes-input";
    textarea.placeholder = "Add private internal notes...";
    textarea.value = lead.admin_notes || "";
    textarea.setAttribute("maxlength", "5000");
    textarea.dataset.leadNotesInput = lead.id || "";
    textarea.setAttribute("aria-label", `Private internal notes for ${lead.name || lead.email || "lead"}`);
    button.className = "clear-button lead-notes-save";
    button.type = "button";
    button.textContent = "Save note";
    button.dataset.leadNotesSave = lead.id || "";

    if (!lead.id) {
        button.disabled = true;
    }

    button.addEventListener("click", () => {
        updateLeadAdminNotes(button, textarea, lead.id);
    });

    label.append(labelText, textarea);
    notesWrap.append(label, button);
    cell.append(notesWrap);
    row.append(cell);

    return row;
};

const renderLeads = (leads) => {
    leadsBody.replaceChildren();

    leads.forEach((lead) => {
        const row = document.createElement("tr");

        row.className = "lead-summary-row";
        row.append(
            createCell(formatDate(getLeadDate(lead)), "Submitted"),
            createCell(lead.name, "Name"),
            createCell(lead.email, "Email"),
            createCell(lead.phone, "Phone"),
            createCell(lead.findUs, "Source"),
            createLeadStatusCell(lead),
            createCell(lead.message, "Message"),
        );

        leadsBody.append(row, createLeadNotesRow(lead));
    });
};

const getToken = () => tokenInput.value.trim();

const loadLeads = async () => {
    const token = getToken();

    if (!hasLeadEndpoint()) {
        tableWrap.hidden = true;
        filterControls.hidden = true;
        noResultsMessage.hidden = true;
        return;
    }

    if (!token) {
        tableWrap.hidden = true;
        filterControls.hidden = true;
        noResultsMessage.hidden = true;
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
            filterControls.hidden = true;
            noResultsMessage.hidden = true;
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

        allLeads = result.leads;
        renderFilteredLeads();
        setStatus(result.leads.length ? `Loaded ${result.leads.length} lead${result.leads.length === 1 ? "" : "s"}.` : "No leads found.", "success");
    } catch (error) {
        tableWrap.hidden = true;
        filterControls.hidden = true;
        noResultsMessage.hidden = true;
        setStatus(error.message || "Unable to load leads. Please try again.", "error");
    } finally {
        setLoading(false);
        updateExportState();
    }
};

const clearToken = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    tokenInput.value = "";
    allLeads = [];
    searchInput.value = "";
    statusFilter.value = "";
    tableWrap.hidden = true;
    filterControls.hidden = true;
    noResultsMessage.hidden = true;
    leadsBody.replaceChildren();
    setStatus("Token cleared for this browser session.");
    updateExportState();
    tokenInput.focus();
};

tokenInput.value = sessionStorage.getItem(TOKEN_KEY) || "";

loadButton.addEventListener("click", loadLeads);
clearButton.addEventListener("click", clearToken);
searchInput.addEventListener("input", renderFilteredLeads);
statusFilter.addEventListener("change", renderFilteredLeads);
clearFiltersButton.addEventListener("click", clearFilters);
if (exportButton) {
    exportButton.addEventListener("click", exportLeadsCsv);
}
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
