const state = {
  withdraw: [],
  deposit: [],
  historyCoin: [],
  historyDpPga: [],
  historyWdPga: [],
  admin: [],
  cashbackTables: [[], [], []],
  wdQris: [],
  dpQris: [],
  wdQrisLastPaidAtMs: null,
  hiddenMenus: [],
  sidebarCollapsed: false,
  sort: {},
  predState: { pasaran: "", kategori: "", digitMax: 4, is5D: false },
  rekapUser: [],
}

const $ = (id) => document.getElementById(id)

/* ===== INIT (AMAN & URUT) ===== */
function bootApp() {
  try {
    initLoginGate()
    initInteractionGuards()
    initSidebarState()
    initTheme()
    initAccentColor()
    initMenuVisibility()
    initSettingsPanel()
    initPrediksiEvents()

  document.querySelectorAll(".nav-btn").forEach((button) => {
    button.addEventListener("click", () => switchTab(button.dataset.tab))
  })

  $("darkModeBtn")?.addEventListener("click", () => setTheme("dark"))
  $("lightModeBtn")?.addEventListener("click", () => setTheme("light"))
  $("accentColorInput")?.addEventListener("input", (event) => setAccentColor(event.target.value))
  $("toggleMenuManagerBtn")?.addEventListener("click", () => {
    $("menuManager")?.classList.toggle("hidden")
  })
  $("toggleSidebarBtn")?.addEventListener("click", toggleSidebar)
  $("settingsPanel")?.addEventListener("click", (event) => {
    event.stopPropagation()
  })
  $("toggleThemeBtn")?.addEventListener("click", (event) => {
    event.stopPropagation()
    toggleTheme()
  })
  document.querySelectorAll(".menu-visibility-toggle").forEach((checkbox) => {
    checkbox.addEventListener("change", () => toggleMenuVisibility(checkbox.dataset.menuTab, checkbox.checked))
  })

  $("parseWithdrawBtn")?.addEventListener("click", parseWithdraw)
  $("copyWithdrawBtn")?.addEventListener("click", () => {
    const text = state.withdraw.map((i) => `${i.username}\t\t${i.amount}\t\t\t\t${i.name}`).join("\n")
    copyText(text, "withdrawMessage")
  })
  $("clearWithdrawBtn")?.addEventListener("click", clearWithdraw)

  $("parseWdQrisBtn")?.addEventListener("click", parseWdQris)
  $("copyWdQrisMemberBtn")?.addEventListener("click", () => {
    copyCustom(state.wdQris, (row) => `${row.member}\t${row.nominal}\t${row.nominal}`, "wdQrisMessage")
  })
  $("copyWdQrisTransactionBtn")?.addEventListener("click", () => {
    copyCustom(state.wdQris, (row) => row.transactionId, "wdQrisMessage")
  })
  $("clearWdQrisBtn")?.addEventListener("click", clearWdQris)

  $("parseDpQrisBtn")?.addEventListener("click", parseDpQris)
  $("copyDpQrisIdAmountBtn")?.addEventListener("click", () => {
    copyCustom(state.dpQris, (row) => `${row.paid}\t${row.id}\t${row.amount}\t${row.amount}`, "dpQrisMessage")
  })
  $("copyDpQrisTransactionBtn")?.addEventListener("click", () => {
    copyCustom(state.dpQris, (row) => row.transactionId, "dpQrisMessage")
  })
  $("clearDpQrisBtn")?.addEventListener("click", clearDpQris)

  $("depositFile")?.addEventListener("change", handleDepositFile)
  $("copyDepositIdAmountBtn")?.addEventListener("click", () => copyCustom(state.deposit, (row) => `${row.id}\t${row.amount}`, "depositMessage"))
  $("copyDepositRefBtn")?.addEventListener("click", () => copyCustom(state.deposit, (row) => row.refNumb || "", "depositMessage"))
  $("clearDepositBtn")?.addEventListener("click", clearDeposit)

  $("historyCoinFile")?.addEventListener("change", handleHistoryCoinFile)
  $("copyHistoryCoinBtn")?.addEventListener("click", () => copyCustom(state.historyCoin, (row) => `${row.id}\t${row.coin}`, "historyCoinMessage"))
  $("clearHistoryCoinBtn")?.addEventListener("click", clearHistoryCoin)

  $("historyDpPgaFile")?.addEventListener("change", handleHistoryDpPgaFile)
  $("copyHistoryDpPgaRefAmountBtn")?.addEventListener("click", () => copyCustom(state.historyDpPga, (row) => `${row.refNumber}\t${row.amount}`, "historyDpPgaMessage"))
  $("clearHistoryDpPgaBtn")?.addEventListener("click", clearHistoryDpPga)

  $("historyWdPgaFile")?.addEventListener("change", handleHistoryWdPgaFile)
  $("copyHistoryWdPgaIdAmountBtn")?.addEventListener("click", () => copyCustom(state.historyWdPga, (row) => `${row.id}\t${row.amount}`, "historyWdPgaMessage"))
  $("copyHistoryWdPgaRefBtn")?.addEventListener("click", () => copyCustom(state.historyWdPga, (row) => row.refNumber, "historyWdPgaMessage"))
  $("clearHistoryWdPgaBtn")?.addEventListener("click", clearHistoryWdPga)

  $("parseAdminBtn")?.addEventListener("click", parseAdmin)
  $("copyAdminBtn")?.addEventListener("click", () => {
    const text = state.admin.map((i) => `${i.username}\t\t${i.amount}\t\t\t\t${i.name}`).join("\n")
    copyText(text, "adminMessage")
  })
  $("clearAdminBtn")?.addEventListener("click", clearAdmin)

  $("cashbackFile")?.addEventListener("change", handleCashbackFile)
  $("clearCashbackBtn")?.addEventListener("click", clearCashback)

  // RUMUS SPREADSHEET (TAMBAHAN BARU)
  $("fetchRumusBtn")?.addEventListener("click", fetchRumusFromSpreadsheet)
  $("refreshRumusBtn")?.addEventListener("click", refreshRumus)
  $("copyRumusBtn")?.addEventListener("click", copyAllRumus)
  $("clearRumusBtn")?.addEventListener("click", clearRumus)
  $("rumusSearch")?.addEventListener("input", filterRumus)

    // CEKNYA
  $("cekProsesBtn")?.addEventListener("click", cekProses)
  $("cekCopyBtn")?.addEventListener("click", cekCopy)
  $("cekClearBtn")?.addEventListener("click", cekClear)
  $("cekFilterSelisih")?.addEventListener("change", () => {
    if (cekState.rows.length) {
      const onlySelisih = $("cekFilterSelisih").checked
      const filtered = onlySelisih ? cekState.rows.filter((r) => r.selisih !== 0) : cekState.rows
      renderCek(filtered, cekState.unique)
    }
  })

  // REKAP USER
  $("renderRekapBtn")?.addEventListener("click", renderRekapUser)
  $("copyRekapBtn")?.addEventListener("click", () => {
    if (!state.rekapUser.length) return showMessage("rekapMessage", "Belum ada data rekap.", "error")
    const text = state.rekapUser
      .map((r) => `${r.username}\t${r.source}\t${r.count}\t${r.totalAmount}`)
      .join("\n")
    copyText(text, "rekapMessage")
  })
  $("rekapSearch")?.addEventListener("input", renderRekapUser)
  $("rekapSource")?.addEventListener("change", renderRekapUser)

  document.querySelectorAll("[data-copy-cashback]").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.copyCashback)
      copyCustom(state.cashbackTables[index], (row) => `${row.id}\t${stripCashbackDecimals(row.amount)}`, "cashbackMessage")
    })
  })

  document.querySelectorAll("[data-sort-table]").forEach((header) => {
    header.addEventListener("click", () => sortTable(header.dataset.sortTable, header.dataset.sortKey))
  })
  } catch (err) {
    console.error("bootApp error:", err)
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootApp)
} else {
  bootApp()
}

function initInteractionGuards() {
  document.addEventListener("contextmenu", (event) => {
    event.preventDefault()
  })

  document.addEventListener("click", (event) => {
    const target = event.target
    if (!(target instanceof Element)) return
    if (!target.closest(".sidebar")) {
      $("menuManager")?.classList.add("hidden")
    }
  })

  window.addEventListener(
    "keydown",
    (event) => {
      const key = String(event.key || "").toLowerCase()
      const ctrlOrMeta = event.ctrlKey || event.metaKey
      const blockedShortcut =
        key === "f12" ||
        (ctrlOrMeta && key === "i") ||
        (ctrlOrMeta && key === "u") ||
        (ctrlOrMeta && event.shiftKey && ["i", "j", "c"].includes(key))

      if (!blockedShortcut) return

      event.preventDefault()
      event.stopPropagation()
      event.stopImmediatePropagation?.()
      return false
    },
    true
  )
}

function initSidebarState() {
  let savedCollapsed = false
  try {
    savedCollapsed = localStorage.getItem("parser-sidebar-collapsed") === "true"
  } catch {
    savedCollapsed = false
  }
  state.sidebarCollapsed = savedCollapsed && window.innerWidth > 1100
  applySidebarState()
  window.addEventListener("resize", () => {
    if (window.innerWidth <= 1100 && state.sidebarCollapsed) {
      state.sidebarCollapsed = false
      applySidebarState()
    }
  })
}

function toggleSidebar() {
  if (window.innerWidth <= 1100) return
  state.sidebarCollapsed = !state.sidebarCollapsed
  applySidebarState()
  try {
    localStorage.setItem("parser-sidebar-collapsed", String(state.sidebarCollapsed))
  } catch { }
}

function applySidebarState() {
  document.body.classList.toggle("sidebar-collapsed", !!state.sidebarCollapsed)
  document.querySelectorAll(".nav-btn").forEach((button) => {
    const fullLabel = button.dataset.fullLabel || button.textContent || ""
    const shortLabel = button.dataset.shortLabel || fullLabel
    button.textContent = state.sidebarCollapsed ? shortLabel : fullLabel
    button.setAttribute("aria-label", fullLabel)
    button.title = state.sidebarCollapsed ? fullLabel : ""
  })
}

function initSettingsPanel() {
  $("settingsPanel")?.classList.remove("hidden")
}

function toggleTheme() {
  const isLight = document.body.dataset.theme === "light"
  setTheme(isLight ? "dark" : "light")
}

function switchTab(name) {
  document.querySelectorAll(".nav-btn").forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === name)
  })

  document.querySelectorAll(".panel").forEach((panel) => {
    panel.classList.toggle("active", panel.id === `${name}-panel`)
  })

  if (name === "rekap") {
    renderRekapUser()
  }
}

function initTheme() {
  let savedTheme = "dark"
  try {
    savedTheme = localStorage.getItem("parser-theme") || "dark"
  } catch {
    savedTheme = "dark"
  }
  setTheme(savedTheme)
}

function initAccentColor() {
  let savedColor = "#ffffff"
  try {
    savedColor = localStorage.getItem("parser-accent-color") || "#ffffff"
  } catch {
    savedColor = "#ffffff"
  }
  setAccentColor(savedColor)
  if ($("accentColorInput")) $("accentColorInput").value = savedColor
}

function setTheme(theme) {
  const nextTheme = theme === "light" ? "light" : "dark"
  const targetTheme = nextTheme === "light" ? "dark" : "light"
  document.body.dataset.theme = nextTheme

  $("darkModeBtn")?.classList.toggle("active", nextTheme === "dark")
  $("lightModeBtn")?.classList.toggle("active", nextTheme === "light")
  $("toggleThemeBtn")?.classList.toggle("is-light", targetTheme === "light")
  $("toggleThemeBtn")?.setAttribute("aria-label", targetTheme === "light" ? "Aktifkan light mode" : "Aktifkan dark mode")
  if ($("toggleThemeIcon")) {
    $("toggleThemeIcon").className = `theme-icon ${targetTheme === "light" ? "sun-icon" : "moon-icon"}`
  }

  try {
    localStorage.setItem("parser-theme", nextTheme)
  } catch { }
}

function hexToRgbString(hex) {
  const value = String(hex || "").replace("#", "").trim()
  if (!/^[0-9a-fA-F]{6}$/.test(value)) return "245, 209, 95"
  const r = Number.parseInt(value.slice(0, 2), 16)
  const g = Number.parseInt(value.slice(2, 4), 16)
  const b = Number.parseInt(value.slice(4, 6), 16)
  return `${r}, ${g}, ${b}`
}

function setAccentColor(color) {
  const hex = /^#[0-9a-fA-F]{6}$/.test(String(color || "").trim()) ? color : "#ffffff"
  document.documentElement.style.setProperty("--custom-accent", hex)
  document.documentElement.style.setProperty("--custom-accent-rgb", hexToRgbString(hex))
  try {
    localStorage.setItem("parser-accent-color", hex)
  } catch { }
}

function initMenuVisibility() {
  let hiddenMenus = []
  try {
    hiddenMenus = JSON.parse(localStorage.getItem("parser-hidden-menus") || "[]")
  } catch {
    hiddenMenus = []
  }
  state.hiddenMenus = Array.isArray(hiddenMenus) ? hiddenMenus : []
  applyMenuVisibility()
}

function applyMenuVisibility() {
  const navButtons = Array.from(document.querySelectorAll(".nav-btn"))
  navButtons.forEach((button) => {
    const hidden = state.hiddenMenus.includes(button.dataset.tab)
    button.classList.toggle("hidden", hidden)
  })

  document.querySelectorAll(".menu-visibility-toggle").forEach((checkbox) => {
    checkbox.checked = !state.hiddenMenus.includes(checkbox.dataset.menuTab)
  })

  const activeVisible = navButtons.find((button) => button.classList.contains("active") && !button.classList.contains("hidden"))
  if (!activeVisible) {
    const firstVisible = navButtons.find((button) => !button.classList.contains("hidden"))
    if (firstVisible) switchTab(firstVisible.dataset.tab)
  }

  try {
    localStorage.setItem("parser-hidden-menus", JSON.stringify(state.hiddenMenus))
  } catch { }
}

function toggleMenuVisibility(tab, isVisible) {
  if (!tab) return
  if (isVisible) {
    state.hiddenMenus = state.hiddenMenus.filter((item) => item !== tab)
  } else {
    const visibleCount = Array.from(document.querySelectorAll(".nav-btn")).filter((button) => !state.hiddenMenus.includes(button.dataset.tab)).length
    if (visibleCount <= 1) {
      applyMenuVisibility()
      return
    }
    if (!state.hiddenMenus.includes(tab)) state.hiddenMenus.push(tab)
  }
  applyMenuVisibility()
}

function getStoredWdQrisLastPaidAt() {
  try {
    const raw = localStorage.getItem("wdqris-last-paidat")
    const num = raw ? Number(raw) : NaN
    return Number.isFinite(num) ? num : null
  } catch {
    return null
  }
}

function setStoredWdQrisLastPaidAt(ms) {
  try {
    if (ms == null) localStorage.removeItem("wdqris-last-paidat")
    else localStorage.setItem("wdqris-last-paidat", String(ms))
  } catch { }
}

function parsePaidAt(value) {
  const raw = String(value || "").trim().replace(/\s+/g, " ")
  const match = raw.match(/(\d{4}-\d{2}-\d{2})\s*(\d{2}:\d{2}:\d{2})/)
  if (!match) return null
  const date = match[1]
  const time = match[2]
  const d = new Date(`${date}T${time}`)
  const ms = d.getTime()
  return Number.isFinite(ms) ? ms : null
}

function formatTimeOnly(ms) {
  if (!Number.isFinite(ms)) return ""
  const d = new Date(ms)
  const hh = String(d.getHours()).padStart(2, "0")
  const mm = String(d.getMinutes()).padStart(2, "0")
  const ss = String(d.getSeconds()).padStart(2, "0")
  return `${hh}:${mm}:${ss}`
}

function parseTimeToSeconds(value) {
  const raw = String(value || "").trim()
  if (!raw) return null
  const match = raw.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/)
  if (!match) return null
  const hh = Number(match[1])
  const mm = Number(match[2])
  const ss = Number(match[3] ?? "0")
  if (![hh, mm, ss].every(Number.isFinite)) return null
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59 || ss < 0 || ss > 59) return null
  return hh * 3600 + mm * 60 + ss
}

function secondsSinceMidnight(ms) {
  const d = new Date(ms)
  return d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds()
}

function showMessage(slotId, text, type = "success") {
  $(slotId).innerHTML = `<div class="message ${type}">${text}</div>`
  setTimeout(() => {
    if ($(slotId)) $(slotId).innerHTML = ""
  }, 3200)
}

function showGlobalToast(text) {
  const t = document.getElementById("toastGlobal")
  if (!t) return
  t.textContent = text
  t.classList.add("show")
  clearTimeout(t._tt)
  t._tt = setTimeout(() => t.classList.remove("show"), 1800)
}

function formatNumber(value) {
  const numeric = parseAmount(value)
  // Untuk tampilan Total Nominal: pakai koma (,) dan tanpa desimal/titik.
  // Contoh: 2534000 -> 2,534,000
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.trunc(numeric))
}

function parseAmount(value) {
  if (typeof value === "number") return value
  if (!value) return 0
  const cleaned = String(value).replace(/[^0-9,.-]/g, "").trim()
  if (!cleaned) return 0

  const commaCount = (cleaned.match(/,/g) || []).length
  const dotCount = (cleaned.match(/\./g) || []).length

  if (commaCount > 0 && dotCount > 0) {
    const lastComma = cleaned.lastIndexOf(",")
    const lastDot = cleaned.lastIndexOf(".")

    if (lastComma > lastDot) {
      return Number.parseFloat(cleaned.replace(/\./g, "").replace(",", ".")) || 0
    }

    return Number.parseFloat(cleaned.replace(/,/g, "")) || 0
  }

  if (commaCount > 0) {
    const parts = cleaned.split(",")
    if (parts.length === 2 && parts[1].length <= 2) {
      return Number.parseFloat(parts[0] + "." + parts[1]) || 0
    }
    return Number.parseFloat(parts.join("")) || 0
  }

  if (dotCount > 0) {
    const parts = cleaned.split(".")
    if (parts.length === 2 && parts[1].length <= 2) {
      return Number.parseFloat(cleaned) || 0
    }
    if (parts.length > 2 && parts[parts.length - 1].length <= 2) {
      const decimal = parts.pop()
      return Number.parseFloat(parts.join("") + "." + decimal) || 0
    }
    return Number.parseFloat(parts.join("")) || 0
  }

  return Number.parseFloat(cleaned) || 0
}

function updateStats(targetId, items) {
  const totalAmount = items.reduce((sum, row) => {
    return sum + parseAmount(row.amount)
  }, 0)

  const countLabel =
    targetId === "withdrawStats"
      ? "Total Withdraw PGA"
      : targetId === "adminStats"
        ? "Total Withdraw"
        : targetId === "depositStats"
          ? "Total Deposit PGA"
          : "Total baris"
  const amountLabel = "Total Amount"

  $(targetId).innerHTML = `
    <div class="stat"><span>${countLabel}</span><strong>${items.length}</strong></div>
    <div class="stat"><span>${amountLabel}</span><strong>Rp ${formatNumber(totalAmount)}</strong></div>
  `
}

function renderTable(bodyId, rows, columns) {
  $(bodyId).innerHTML = rows
    .map((row) => {
      const cells = columns.map((column) => `<td>${escapeHtml(row[column] ?? "")}</td>`).join("")
      return `<tr>${cells}</tr>`
    })
    .join("")
}

/* ===== LOGIN GATE ===== */
function initLoginGate() {
  const gate = $("loginGate")
  const user = $("loginUser")
  const pass = $("loginPass")
  const btn = $("loginBtn")
  const msg = $("loginMsg")

  if (!gate) return

  const VALID_USER = "morgan7788@gmail.com"
  const VALID_PASS = "tamiya99"
  const STORAGE_KEY = "xo_login"

  function isLoggedIn() {
    try {
      return sessionStorage.getItem(STORAGE_KEY) === "ok"
    } catch {
      return false
    }
  }

  function unlockGate() {
    gate.classList.add("hidden")
    if (msg) msg.innerHTML = ""
    document.body.classList.remove("login-locked")
  }

  function doLogin() {
    const u = (user?.value || "").trim()
    const p = (pass?.value || "").trim()

    if (u === VALID_USER && p === VALID_PASS) {
      try {
        sessionStorage.setItem(STORAGE_KEY, "ok")
      } catch { }
      unlockGate()
    } else {
      if (msg) msg.innerHTML = `<div class="message error">SALAH TOLOL</div>`
    }
  }

  if (isLoggedIn()) {
    unlockGate()
  } else {
    document.body.classList.add("login-locked")
  }

  btn?.addEventListener("click", doLogin)

  pass?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") doLogin()
  })

  user?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") pass?.focus()
  })
}

function renderWithdraw() {
  const rows = state.withdraw || []
  const tbody = $("withdrawTableBody")
  if (!tbody) return

  tbody.innerHTML = rows
    .map((r) => `<tr><td>${escapeHtml(r.username)}</td><td>[Kosong]</td><td style="font-weight:700;">${escapeHtml(r.amount)}</td><td>[Kosong]</td><td>[Kosong]</td><td>[Rumus]</td><td>${escapeHtml(r.name)}</td></tr>`)
    .join("")

  const sum = rows.reduce((s, r) => s + parseAmount(r.amount), 0)
  const statsEl = $("withdrawStats")
  if (statsEl) {
    statsEl.innerHTML = `
      <div class="stat"><span>Total Withdraw PGA</span><strong>${rows.length}</strong></div>
      <div class="stat"><span>Total Amount</span><strong>Rp ${formatNumber(sum)}</strong></div>
    `
  }
  $("withdrawResultCard")?.classList.toggle("hidden", rows.length === 0)
}

function renderWdQris() {
  renderTable("wdQrisTableBody", state.wdQris, ["member", "nominal", "nominal", "transactionId"])
  updateWdQrisStats()
  $("wdQrisResultCard").classList.toggle("hidden", state.wdQris.length === 0)
}

function renderDpQris() {
  renderTable("dpQrisTableBody", state.dpQris, ["paid", "id", "amount", "amount", "transactionId"])
  updateDpQrisStats()
  $("dpQrisResultCard").classList.toggle("hidden", state.dpQris.length === 0)
}

function renderDeposit() {
  renderTable("depositTableBody", state.deposit, ["id", "amount", "refNumb"])
  updateStats("depositStats", state.deposit)
  $("depositResultCard").classList.toggle("hidden", state.deposit.length === 0)
}

function renderHistoryCoin() {
  renderTable("historyCoinTableBody", state.historyCoin, ["id", "coin"])
  updateHistoryCoinStats()
  $("historyCoinResultCard").classList.toggle("hidden", state.historyCoin.length === 0)
}

function renderHistoryDpPga() {
  renderTable("historyDpPgaTableBody", state.historyDpPga, ["refNumber", "amount"])
  updateHistoryDpPgaStats()
  $("historyDpPgaResultCard").classList.toggle("hidden", state.historyDpPga.length === 0)
}

function renderHistoryWdPga() {
  renderTable("historyWdPgaTableBody", state.historyWdPga, ["id", "amount", "refNumber"])
  updateHistoryWdPgaStats()
  $("historyWdPgaResultCard").classList.toggle("hidden", state.historyWdPga.length === 0)
}

function renderAdmin() {
  const rows = state.admin
  if (!$("adminTableBody")) return
  $("adminTableBody").innerHTML = rows
    .map((r) => `<tr><td>${escapeHtml(r.username)}</td><td class="empty-cell">[Kosong]</td><td style="color:var(--text-primary);font-weight:700;">${escapeHtml(r.amount)}</td><td class="empty-cell">[Kosong]</td><td class="empty-cell">[Kosong]</td><td class="empty-cell">[Rumus]</td><td>${escapeHtml(r.name)}</td></tr>`)
    .join("")

  const sum = rows.reduce((s, r) => s + (parseInt(String(r.amount).replace(/,/g, ""), 10) || 0), 0)
  $("adminStats").innerHTML = `
    <div class="stat"><span>Total Withdraw</span><strong>${rows.length}</strong></div>
    <div class="stat"><span>Total Amount</span><strong>Rp ${formatNumber(sum)}</strong></div>
  `
  $("adminResultCard").classList.toggle("hidden", rows.length === 0)
}

function renderCashback() {
  state.cashbackTables.forEach((table, index) => {
    renderTable(`cashbackTable${index}`, table, ["id", "amount"])
  })
  const hasData = state.cashbackTables.some((table) => table.length > 0)
  $("cashbackGrid").classList.toggle("hidden", !hasData)
}

/* ===== REKAP USER ===== */
function buildRekapUser() {
  const buckets = new Map()

  const push = (username, source, amount) => {
    const user = String(username || "").trim()
    if (!user) return
    const key = `${user.toLowerCase()}|${source}`
    const num = parseAmount(amount)
    if (!buckets.has(key)) {
      buckets.set(key, { username: user, source, count: 0, totalValue: 0 })
    }
    const item = buckets.get(key)
    item.count++
    item.totalValue += num
  }

  state.withdraw.forEach((r) => push(r.username, "withdraw", r.amount))
  state.admin.forEach((r) => push(r.username, "admin", r.amount))
  state.deposit.forEach((r) => push(r.id, "deposit", r.amount))
  state.wdQris.forEach((r) => push(r.member, "wdqris", r.nominal))
  state.dpQris.forEach((r) => push(r.id, "dpqris", r.amount))
  state.historyCoin.forEach((r) => push(r.id, "historyCoin", r.coinValue))
  state.historyDpPga.forEach((r) => push(r.refNumber, "historyDpPga", r.amountValue))
  state.historyWdPga.forEach((r) => push(r.id, "historyWdPga", r.amountValue))

  return Array.from(buckets.values()).map((item) => ({
    ...item,
    totalAmount: formatNumber(item.totalValue),
  }))
}

function renderRekapUser() {
  const search = ($("rekapSearch")?.value || "").toLowerCase().trim()
  const sourceFilter = $("rekapSource")?.value || "all"

  let rows = buildRekapUser()

  if (sourceFilter !== "all") {
    rows = rows.filter((r) => r.source === sourceFilter)
  }

  if (search) {
    rows = rows.filter((r) => r.username.toLowerCase().includes(search))
  }

  rows.sort((a, b) => b.totalValue - a.totalValue)

  state.rekapUser = rows

  const tbody = $("rekapTableBody")
  if (tbody) {
    tbody.innerHTML = rows
      .map((r) => `<tr><td>${escapeHtml(r.username)}</td><td>${escapeHtml(r.source)}</td><td>${r.count}</td><td style="font-weight:700;">Rp ${escapeHtml(r.totalAmount)}</td></tr>`)
      .join("")
  }

  const totalAmount = rows.reduce((s, r) => s + r.totalValue, 0)
  const totalCount = rows.reduce((s, r) => s + r.count, 0)

  const statsEl = $("rekapStats")
  if (statsEl) {
    statsEl.innerHTML = `
      <div class="stat"><span>Total Baris Rekap</span><strong>${rows.length}</strong></div>
      <div class="stat"><span>Total Transaksi</span><strong>${totalCount}</strong></div>
      <div class="stat"><span>Total Amount</span><strong>Rp ${formatNumber(totalAmount)}</strong></div>
    `
  }

  $("rekapResultCard")?.classList.toggle("hidden", rows.length === 0)

  if (rows.length === 0) {
    showMessage("rekapMessage", "Tidak ada data rekap yang cocok.", "error")
  } else {
    showMessage("rekapMessage", `${rows.length} baris rekap berhasil dihitung.`)
  }
}
  function parseWithdraw() {
  const inputEl = $("withdrawInput")
  const tbody = $("withdrawTableBody")
  if (!inputEl || !tbody) return

  const input = inputEl.value
  tbody.innerHTML = ""
  state.withdraw = []

  if (!input.trim()) {
    renderWithdraw()
    showMessage("withdrawMessage", "Tempel data withdraw terlebih dahulu.", "error")
    return
  }

  let count = 0
  let sum = 0
  let html = ""

  // ===== MODE 1: MOTION MODE (NOTE-based block) =====
  if (/NOTE/i.test(input)) {
    const blocks = input.split(/NOTE/i).map((b) => b.trim()).filter((b) => b.length > 0)

    blocks.forEach((b) => {
      const lines = b.split("\n").map((l) => l.trim()).filter((l) => l.length > 0)
      if (lines.length >= 10) {
        const user = (lines[4] || "").toLowerCase().trim()
        const name = (lines[5] || "").toUpperCase().trim()
        const amt = (lines[8] || "").replace(/Rp/i, "").trim()
        const num = parseAmount(amt)

        if (user && amt && name) {
          state.withdraw.push({ username: user, amount: amt, name })
          sum += num
          count++
          html += `<tr><td>${escapeHtml(user)}</td><td>[Kosong]</td><td style="font-weight:700;">${escapeHtml(amt)}</td><td>[Kosong]</td><td>[Kosong]</td><td>[Rumus]</td><td>${escapeHtml(name)}</td></tr>`
        }
      }
    })

    tbody.innerHTML = html
    const statsEl = $("withdrawStats")
    if (statsEl) {
      statsEl.innerHTML = `
        <div class="stat"><span>Total Withdraw PGA</span><strong>${count}</strong></div>
        <div class="stat"><span>Total Amount</span><strong>Rp ${formatNumber(sum)}</strong></div>
      `
    }
    $("withdrawResultCard")?.classList.toggle("hidden", count === 0)

    if (count === 0) {
      showMessage("withdrawMessage", "Tidak ada data valid yang berhasil diparse.", "error")
    } else {
      showMessage("withdrawMessage", `${count} Withdraw berhasil di parse`)
    }
    return
  }

  // ===== MODE 2: FORMAT LAMA (baris angka + username) =====
  const lines = input.split("\n").map((l) => l.trim()).filter((l) => l.length > 0)

  for (let i = 0; i < lines.length; i++) {
    const parts = lines[i].split(/\s+/)
    if (parts.length >= 2 && /^\d+$/.test(parts[0])) {
      const username = parts.slice(1).join(" ").toLowerCase()
      let amount = "0"
      let name = ""

      if (i + 1 < lines.length) {
        const sParts = lines[i + 1].split(/\s+/)
        for (let j = 2; j < sParts.length; j++) {
          if (sParts[j].includes(",") || (/^\d+$/.test(sParts[j]) && sParts[j].length > 3)) {
            amount = sParts[j]
            break
          }
        }
      }

      let sIndex = i + 2
      while (sIndex < lines.length && sIndex < i + 5) {
        if (lines[sIndex].includes(",")) {
          const bParts = lines[sIndex].split(",").map((p) => p.trim())
          if (bParts.length >= 3) name = bParts[2].toUpperCase()
          break
        }
        sIndex++
      }

      if (username && amount && amount !== "0" && name) {
        state.withdraw.push({ username, amount, name })
        sum += parseAmount(amount)
        count++
        html += `<tr><td>${escapeHtml(username)}</td><td>[Kosong]</td><td style="font-weight:700;">${escapeHtml(amount)}</td><td>[Kosong]</td><td>[Kosong]</td><td>[Rumus]</td><td>${escapeHtml(name)}</td></tr>`
      }
    }
  }

  tbody.innerHTML = html
  const statsEl = $("withdrawStats")
  if (statsEl) {
    statsEl.innerHTML = `
      <div class="stat"><span>Total Withdraw PGA</span><strong>${count}</strong></div>
      <div class="stat"><span>Total Amount</span><strong>Rp ${formatNumber(sum)}</strong></div>
    `
  }
  $("withdrawResultCard")?.classList.toggle("hidden", count === 0)

  if (count === 0) {
    showMessage("withdrawMessage", "Tidak ada data valid yang berhasil diparse.", "error")
  } else {
    showMessage("withdrawMessage", `${count} Withdraw berhasil di parse`)
  }
}

function parseWdQris() {
  const input = $("wdQrisInput").value.trim()
  if (!input) {
    showMessage("wdQrisMessage", "Tempel data WITHDRAW QRIS terlebih dahulu.", "error")
    return
  }

  const lastTrxId = ($("wdQrisLastTrxId")?.value || "").trim()

  const rows = parseTabular(input)
  if (rows.length < 2) {
    showMessage("wdQrisMessage", "Data WD QRIS tidak valid atau kosong.", "error")
    return
  }

  const rawHeader = rows[0].map((c) => String(c || "").trim())
  const rawHeaderLower = rawHeader.map((c) => c.toLowerCase())
  const normalizedHeader = rawHeader.map((c) => normalizeHeader(c))

  const looksLikeHeader = rawHeaderLower.some((h) => {
    return (
      h === "#" ||
      h === "no" ||
      h.includes("paid date") ||
      h.includes("transaction id") ||
      h.includes("jumlah") ||
      h.includes("created") ||
      h.includes("status") ||
      h.includes("member name") ||
      h.includes("bank") ||
      h.includes("rekening")
    )
  })

  let memberIndex = -1
  let amountIndex = -1
  let trxIndex = -1
  let paidAtIndex = -1
  let dataRows = rows

  if (looksLikeHeader) {
    dataRows = rows.slice(1)
    memberIndex = normalizedHeader.findIndex((h) => h === "membername" || h === "member" || (h.includes("member") && h.includes("name")))
    amountIndex = normalizedHeader.findIndex((h) => h === "jumlah" || h === "nominal" || h.includes("jumlah"))
    trxIndex = normalizedHeader.findIndex((h) => h === "transactionid" || (h.includes("transaction") && h.includes("id")))
    paidAtIndex = normalizedHeader.findIndex((h) => h.includes("paiddate") || (h.includes("paid") && h.includes("date")))
  } else {
    // Fallback jika user paste tanpa header.
    // Urutan kolom yang umum (sesuai instruksi): #, PAID DATE, TRANSACTION ID, JUMLAH, CREATED, STATUS, MEMBER NAME, BANK, REKENING
    memberIndex = 6
    amountIndex = 3
    trxIndex = 2
    paidAtIndex = 1
    // Jika ternyata baris pertama adalah header tapi tidak terbaca (mis. tanda '#'),
    // skip baris pertama supaya tidak ikut masuk ke tabel.
    const firstRowLower = (rows[0] || []).map((c) => String(c || "").trim().toLowerCase())
    const firstLooksHeader = firstRowLower.some((c) => c.includes("member name") || c.includes("transaction id") || c.includes("jumlah"))
    if (firstLooksHeader) dataRows = rows.slice(1)
  }

  if ([memberIndex, amountIndex, trxIndex].includes(-1)) {
    showMessage(
      "wdQrisMessage",
      "Kolom wajib tidak ditemukan. Pastikan data berisi `MEMBER NAME`, `JUMLAH`, dan `TRANSACTION ID` (boleh dengan atau tanpa header).",
      "error"
    )
    return
  }

  state.wdQris = dataRows
    .map((row) => {
      if (!row || row.length === 0) return { member: "", nominal: "", transactionId: "" }
      const rawMember = (row[memberIndex] || "").trim()
      const member = rawMember.split("-")[0].trim()
      const nominalRaw = (row[amountIndex] || "").trim()
      const nominal = formatNumber(parseAmount(nominalRaw))
      const transactionId = (row[trxIndex] || "").trim()
      const paidAtMs = paidAtIndex >= 0 ? parsePaidAt(row[paidAtIndex] || "") : null
      // Buang baris header yang terlanjur ikut ter-parse (mis. "Member Name", "JUMLAH", "Transaction ID")
      if (/member\s*name/i.test(member) || /transaction\s*id/i.test(transactionId)) return null
      return { member, nominal, transactionId, paidAtMs }
    })
    .filter((row) => row && row.member && row.nominal && row.transactionId)

  // Mode manual baru: filter berdasarkan TRANSACTION ID terakhir.
  // Jika diisi, maka yang ditampilkan hanya baris setelah Transaction ID tersebut (index+1 dst) sesuai urutan input.
  if (lastTrxId) {
    const index = state.wdQris.findIndex((row) => row.transactionId === lastTrxId)
    if (index === -1) {
      renderWdQris()
      showMessage("wdQrisMessage", "Transaction ID terakhir tidak ditemukan di data yang Anda paste.", "error")
      return
    }
    state.wdQris = state.wdQris.slice(index + 1)
  }

  if (state.wdQris.length === 0) {
    renderWdQris()
    showMessage("wdQrisMessage", "Tidak ada data WD QRIS yang bisa ditampilkan.", "error")
    return
  }

  // Mode "data terbaru": tampilkan hanya transaksi di antara jam parse terakhir dan jam terbaru pada input sekarang.
  // Jika user memakai filter Transaction ID terakhir, auto-filter waktu tidak dipakai.
  if (lastTrxId) {
    renderWdQris()
    $("wdQrisMessage").innerHTML = ""
    return
  }

  const currentMaxMs = state.wdQris.reduce((max, row) => {
    return row.paidAtMs != null && row.paidAtMs > max ? row.paidAtMs : max
  }, -Infinity)

  const storedLast = state.wdQrisLastPaidAtMs ?? getStoredWdQrisLastPaidAt()
  if (storedLast != null && Number.isFinite(currentMaxMs) && currentMaxMs > storedLast) {
    const beforeCount = state.wdQris.length
    state.wdQris = state.wdQris.filter((row) => row.paidAtMs != null && row.paidAtMs > storedLast && row.paidAtMs <= currentMaxMs)
    // Jika hasil filter kosong, tetap tampilkan kosong + info singkat.
    if (state.wdQris.length === 0) {
      renderWdQris()
      showMessage("wdQrisMessage", "Tidak ada data terbaru pada rentang waktu tersebut.", "error")
      state.wdQrisLastPaidAtMs = currentMaxMs
      setStoredWdQrisLastPaidAt(currentMaxMs)
      return
    }
    showMessage(
      "wdQrisMessage",
      `${state.wdQris.length} data terbaru (${formatTimeOnly(storedLast)} - ${formatTimeOnly(currentMaxMs)})`,
      "success"
    )
    // Simpan waktu terakhir (jam terbaru di input sekarang)
    state.wdQrisLastPaidAtMs = currentMaxMs
    setStoredWdQrisLastPaidAt(currentMaxMs)
    // Agar tidak membingungkan, hilangkan pesan setelah beberapa detik (showMessage sudah handle).
  } else if (Number.isFinite(currentMaxMs)) {
    // Pertama kali parse: simpan titik awalnya.
    state.wdQrisLastPaidAtMs = currentMaxMs
    setStoredWdQrisLastPaidAt(currentMaxMs)
  }

  renderWdQris()
}

function parseDpQris() {
  const input = $("dpQrisInput").value.trim()
  if (!input) {
    showMessage("dpQrisMessage", "Tempel data DP QRIS terlebih dahulu.", "error")
    return
  }

  const lastTrxId = ($("dpQrisLastTrxId")?.value || "").trim()
  const rows = parseTabular(input)
  if (rows.length < 2) {
    showMessage("dpQrisMessage", "Data DP QRIS tidak valid atau kosong.", "error")
    return
  }

  const parsed = parseQrisRows(rows)
  if (parsed.error) {
    showMessage("dpQrisMessage", parsed.error, "error")
    return
  }

  state.dpQris = parsed.rows.map((row) => ({
    paid: formatPaidDisplay(row.rawPaidAt, row.paidAtMs),
    id: row.member,
    amount: row.nominal,
    transactionId: row.transactionId,
  }))

  if (lastTrxId) {
    const normalizedLastTrxId = normalizeTransactionId(lastTrxId)
    const index = state.dpQris.findIndex((row) => normalizeTransactionId(row.transactionId) === normalizedLastTrxId)
    if (index === -1) {
      renderDpQris()
      showMessage("dpQrisMessage", "Transaction ID terakhir tidak ditemukan di data yang Anda paste.", "error")
      return
    }
    state.dpQris = state.dpQris.slice(index + 1)
  }

  if (state.dpQris.length === 0) {
    renderDpQris()
    showMessage("dpQrisMessage", "Tidak ada data DP QRIS yang bisa ditampilkan.", "error")
    return
  }

  renderDpQris()
  $("dpQrisMessage").innerHTML = ""
}

function handleDepositFile(event) {
  const file = event.target.files?.[0]
  if (!file) return

  $("depositActions").classList.remove("hidden")
  const reader = new FileReader()
  reader.onload = () => parseDepositCsv(String(reader.result || ""))
  reader.readAsText(file)
}

function parseDepositCsv(csvText) {
  const rows = parseCsv(csvText)
  if (rows.length < 2) {
    showMessage("depositMessage", "CSV kosong atau tidak valid.", "error")
    return
  }

  const headers = rows[0].map((cell) => cell.trim().toLowerCase())
  const idIndex = headers.findIndex((header) => header.includes("id invoice"))
  const amountIndex = headers.findIndex((header) => header.includes("nominal"))
  const refIndex = headers.findIndex((header) => header.includes("ref.no") || header.includes("ref no") || header.includes("ref"))

  if ([idIndex, amountIndex, refIndex].includes(-1)) {
    showMessage("depositMessage", "Kolom wajib `ID Invoice`, `Nominal`, dan `Ref.no` tidak ditemukan.", "error")
    return
  }

  state.deposit = rows
    .slice(1)
    .map((row) => ({
      id: (row[idIndex] || "").trim(),
      amount: formatNumber(parseAmount(row[amountIndex] || "")),
      refNumb: (row[refIndex] || "").trim(),
    }))
    .filter((row) => row.id && row.amount)

  renderDeposit()
  $("depositMessage").innerHTML = ""
}

function handleHistoryCoinFile(event) {
  const file = event.target.files?.[0]
  if (!file) return

  $("historyCoinActions").classList.remove("hidden")
  $("historyCoinMessage").innerHTML = ""
  const reader = new FileReader()
  reader.onload = () => parseHistoryCoinCsv(String(reader.result || ""))
  reader.readAsText(file)
}

function parseHistoryCoinCsv(csvText) {
  const rows = parseCsv(csvText)
  if (rows.length < 2) {
    showMessage("historyCoinMessage", "CSV kosong atau tidak valid.", "error")
    return
  }

  const headers = rows[0].map((cell) => normalizeHeader(cell))
  const toIndex = headers.findIndex((header) => header === "to")
  const byIndex = headers.findIndex((header) => header === "by")
  const coinIndex = headers.findIndex((header) => header === "coin")

  if ([toIndex, byIndex, coinIndex].includes(-1)) {
    showMessage("historyCoinMessage", "Kolom wajib `TO`, `BY`, dan `Coin` tidak ditemukan.", "error")
    return
  }

  const excludedByValues = new Set(["VWUAAQRIS", "PGA", "VWUAACB1", "VWUAACB2", "VWUAACB3"])
  state.historyCoin = rows
    .slice(1)
    .map((row) => {
      const id = String(row[toIndex] || "").trim()
      const by = String(row[byIndex] || "").trim()
      const coinValue = parseAmount(row[coinIndex] || "")
      return {
        id,
        by,
        coinValue,
        coin: formatNumber(coinValue),
      }
    })
    .filter((row) => row.id && row.by && row.coinValue > 0 && !excludedByValues.has(row.by.toUpperCase()))

  if (state.historyCoin.length === 0) {
    renderHistoryCoin()
    showMessage("historyCoinMessage", "Tidak ada data yang cocok setelah filter `BY` diterapkan.", "error")
    return
  }

  renderHistoryCoin()
  $("historyCoinMessage").innerHTML = ""
}

function handleHistoryDpPgaFile(event) {
  const file = event.target.files?.[0]
  if (!file) return

  $("historyDpPgaActions").classList.remove("hidden")
  $("historyDpPgaMessage").innerHTML = ""

  if (typeof XLSX === "undefined") {
    showMessage("historyDpPgaMessage", "Library XLSX belum termuat. Coba refresh halaman.", "error")
    return
  }

  const reader = new FileReader()
  reader.onload = () => parseHistoryDpPgaWorkbook(reader.result)
  reader.readAsArrayBuffer(file)
}

function parseHistoryDpPgaWorkbook(arrayBuffer) {
  let workbook
  try {
    workbook = XLSX.read(arrayBuffer, { type: "array" })
  } catch {
    showMessage("historyDpPgaMessage", "File XLSX tidak bisa dibaca.", "error")
    return
  }

  const firstSheetName = workbook.SheetNames?.[0]
  const worksheet = firstSheetName ? workbook.Sheets[firstSheetName] : null
  if (!worksheet) {
    showMessage("historyDpPgaMessage", "Sheet pada file XLSX tidak ditemukan.", "error")
    return
  }

  const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1, raw: false, defval: "" })
  if (rows.length < 2) {
    showMessage("historyDpPgaMessage", "File XLSX kosong atau tidak valid.", "error")
    return
  }

  const headers = rows[0].map((cell) => normalizeHeader(cell))
  const refIndex = headers.findIndex((header) => header === "noref")
  const amountIndex = headers.findIndex((header) => header === "jumlahbayar")

  if ([refIndex, amountIndex].includes(-1)) {
    showMessage("historyDpPgaMessage", "Kolom wajib `No.Ref` dan `Jumlah Bayar` tidak ditemukan.", "error")
    return
  }

  state.historyDpPga = rows
    .slice(1)
    .map((row) => {
      const rawRef = String(row[refIndex] || "").trim()
      const refNumber = rawRef.replace(/^'+/, "").trim()
      const amountValue = parseAmount(row[amountIndex] || "")
      return {
        refNumber,
        amountValue,
        amount: formatNumber(amountValue),
      }
    })
    .filter((row) => row.refNumber && row.amountValue > 0)

  if (state.historyDpPga.length === 0) {
    renderHistoryDpPga()
    showMessage("historyDpPgaMessage", "Tidak ada data valid yang bisa ditampilkan.", "error")
    return
  }

  renderHistoryDpPga()
  $("historyDpPgaMessage").innerHTML = ""
}

function handleHistoryWdPgaFile(event) {
  const file = event.target.files?.[0]
  if (!file) return

  $("historyWdPgaActions").classList.remove("hidden")
  $("historyWdPgaMessage").innerHTML = ""

  const reader = new FileReader()
  reader.onload = () => parseHistoryWdPgaCsv(String(reader.result || ""))
  reader.readAsText(file)
}

function parseHistoryWdPgaCsv(csvText) {
  const rows = parseCsv(csvText)
  if (rows.length < 2) {
    showMessage("historyWdPgaMessage", "File CSV kosong atau tidak valid.", "error")
    return
  }

  const headers = rows[0].map((cell) => normalizeHeader(cell))
  const refIndex = headers.findIndex((header) => header === "noref")
  const descriptionIndex = headers.findIndex((header) => header === "deskripsi")
  const amountIndex = headers.findIndex((header) => header === "diterimakustomer")

  if ([refIndex, descriptionIndex, amountIndex].includes(-1)) {
    showMessage("historyWdPgaMessage", "Kolom wajib `No.Ref`, `Deskripsi`, dan `Diterima Kustomer` tidak ditemukan.", "error")
    return
  }

  state.historyWdPga = rows
    .slice(1)
    .map((row) => {
      const rawRef = String(row[refIndex] || "").trim()
      const refNumber = rawRef.replace(/^'+/, "").trim()
      const description = String(row[descriptionIndex] || "").trim()
      const id = description.split(/\s+/).filter(Boolean)[0] || ""
      const amountValue = parseAmount(row[amountIndex] || "")
      return {
        id,
        amountValue,
        amount: formatNumber(amountValue),
        refNumber,
      }
    })
    .filter((row) => row.id && row.refNumber && row.amountValue > 0)

  if (state.historyWdPga.length === 0) {
    renderHistoryWdPga()
    showMessage("historyWdPgaMessage", "Tidak ada data valid yang bisa ditampilkan.", "error")
    return
  }

  renderHistoryWdPga()
  $("historyWdPgaMessage").innerHTML = ""
}

function parseAdmin() {
  const inputEl = $("adminInput")
  const tbody = $("adminTableBody")
  if (!inputEl || !tbody) return

  const input = inputEl.value
  tbody.innerHTML = ""
  state.admin = []

  if (!input.trim()) {
    renderAdmin()
    showMessage("adminMessage", "Tempel data withdraw terlebih dahulu.", "error")
    return
  }

  const lines = input.split("\n").map((l) => l.trim()).filter((l) => l.length > 0)
  const result = []

  // 1) FORMAT LAMA (lalatogel ... NOTE)
  const isOldFormat = lines.some((l) => /^\s*lalatogel\s*$/i.test(l)) || lines.some((l) => l === "NOTE")
  if (isOldFormat) {
    for (let i = 0; i < lines.length; i++) {
      if (!/^\s*lalatogel\s*$/i.test(lines[i])) continue
      const block = []
      for (let j = i; j < lines.length && block.length < 50; j++) {
        block.push(lines[j])
        if (lines[j].trim() === "NOTE") {
          const get = (index) => (block[index - 1] || "").trim()
          const amountRaw = get(15).replace(/^Rp\s*/i, "")
          const amount = formatNumber(parseAmount(amountRaw))
          const id = get(9).toLowerCase()
          const name = get(11).toUpperCase()
          if (id && name && amount) {
            result.push({ username: id, amount, name })
          }
          i = j
          break
        }
      }
    }
    state.admin = result
    renderAdmin()
    showMessage("adminMessage", state.admin.length ? `${state.admin.length} Withdraw berhasil di parse` : "Tidak ada data valid.", state.admin.length ? "success" : "error")
    return
  }

  // 2) FORMAT TABEL MENTAH (baris ada "Withdraw" + "Locked")
  const tableRows = []
  for (const line of lines) {
    if (!/withdraw/i.test(line) || !/locked/i.test(line)) continue

    const mUser = line.match(/^\d+\s+([^\s]+)/i)
    const username = mUser ? mUser[1].toLowerCase() : ""

    let amount = "0"
    const afterLocked = line.split(/locked/i)[1] || line
    const allNums = afterLocked.match(/[0-9][0-9.,]*/g) || []
    const candidate = allNums.find((n) => {
      const clean = n.replace(/\D/g, "")
      if (clean.startsWith("08") && clean.length > 10) return false
      return n.includes(",") || clean.length >= 4
    })
    if (candidate) {
      amount = formatNumber(parseAmount(candidate))
    }

    let name = ""
    const mName = line.match(/([A-Za-z]+)\s*$/)
    if (mName) name = mName[1].toUpperCase()

    if (username && amount && amount !== "0" && name) {
      tableRows.push({ username, amount, name })
    }
  }

  if (tableRows.length > 0) {
    state.admin = tableRows
    renderAdmin()
    showMessage("adminMessage", `${tableRows.length} Withdraw berhasil di parse`)
    return
  }

  // 3) FORMAT BARU (username / amount / name) - fallback
  for (let i = 0; i < lines.length; i++) {
    const parts = lines[i].split(/\s+/)
    if (parts.length >= 2 && !isNaN(parts[0])) {
      const username = parts.slice(1).join(" ").toLowerCase()
      let amount = "0"
      let name = ""

      if (i + 1 < lines.length) {
        const sParts = lines[i + 1].split(/\s+/)
        for (let j = 2; j < sParts.length; j++) {
          if (sParts[j].includes(",") || (!isNaN(sParts[j]) && sParts[j].length > 3)) {
            amount = sParts[j]
            break
          }
        }
      }

      let sIndex = i + 2
      while (sIndex < lines.length && sIndex < i + 5) {
        if (lines[sIndex].includes(",")) {
          const bParts = lines[sIndex].split(",").map((p) => p.trim())
          if (bParts.length >= 3) name = bParts[2].toUpperCase()
          break
        }
        sIndex++
      }

      if (username && amount && name) {
        result.push({ username, amount, name })
      }
    }
  }

  state.admin = result
  renderAdmin()

  if (state.admin.length === 0) {
    showMessage("adminMessage", "Tidak ada data valid yang berhasil diparse.", "error")
  } else {
    showMessage("adminMessage", `${state.admin.length} Withdraw berhasil di parse`)
  }
}

function handleCashbackFile(event) {
  const file = event.target.files?.[0]
  if (!file) return

  $("cashbackActions").classList.remove("hidden")
  const reader = new FileReader()
  reader.onload = () => parseCashbackRows(String(reader.result || ""))
  reader.readAsText(file)
}

function parseCashbackRows(rawText) {
  let parsedRows = []

  if (rawText.includes(",")) {
    const csvRows = parseCsv(rawText)
    if (csvRows.length > 0) {
      const header = csvRows[0].map((value) => value.trim().toLowerCase())
      const looksLikeHeader = header.some((cell) => {
        return (
          cell.includes("id") ||
          cell.includes("amount") ||
          cell.includes("loss") ||
          cell.includes("player") ||
          cell.includes("pemain") ||
          cell.includes("menang") ||
          cell.includes("kalah")
        )
      })

      if (looksLikeHeader) {
        const playerIndex = header.findIndex((cell) => {
          return cell === "pemain" || cell === "player" || cell.includes("pemain") || cell.includes("player")
        })
        const playerMenangKalahIndex = header.findIndex((cell) => {
          return (
            cell.includes("player menang kalah") ||
            (cell.includes("player") && cell.includes("menang") && cell.includes("kalah")) ||
            cell.includes("menang kalah")
          )
        })
        const amountIndex = header.findIndex((cell) => {
          return (
            cell.includes("player menang kalah") ||
            (cell.includes("player") && cell.includes("menang") && cell.includes("kalah")) ||
            cell.includes("menang kalah") ||
            cell.includes("loss") ||
            cell.includes("amount") ||
            cell.includes("nominal")
          )
        })

        parsedRows = csvRows
          .slice(1)
          .map((row) => {
            const id = (row[playerIndex] || row[0] || "").trim()
            const rawAmount = (row[playerMenangKalahIndex] || row[amountIndex] || row[1] || "").trim()
            const numericAmount = parseCashbackThresholdAmount(rawAmount)
            return {
              id,
              amount: formatCashbackDisplay(rawAmount),
              numericAmount,
            }
          })
          .filter((row) => row.id && row.amount && Number.isFinite(row.numericAmount))
      } else {
        parsedRows = csvRows
          .map((row) => {
            const id = (row[0] || "").trim()
            const rawAmount = (row[1] || "").trim()
            const numericAmount = parseCashbackThresholdAmount(rawAmount)
            return {
              id,
              amount: formatCashbackDisplay(rawAmount),
              numericAmount,
            }
          })
          .filter((row) => row.id && row.amount && Number.isFinite(row.numericAmount))
      }
    }
  }

  if (parsedRows.length === 0) {
    parsedRows = rawText
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const parts = line.split(/[,\t|]/).map((item) => item.trim())
        const rawAmount = parts[1] || ""
        return {
          id: parts[0] || "",
          amount: formatCashbackDisplay(rawAmount),
          numericAmount: parseCashbackThresholdAmount(rawAmount),
        }
      })
      .filter((row) => row.id && row.amount && Number.isFinite(row.numericAmount))
  }

  parsedRows = takeCashbackRange(parsedRows)

  if (parsedRows.length === 0) {
    clearCashbackTablesOnly()
    showMessage("cashbackMessage", "Tidak ada data cashback yang memenuhi batas sampai -100000.", "error")
    return
  }

  state.cashbackTables = splitRowsEvenly(parsedRows, 3)

  renderCashback()
  $("cashbackMessage").innerHTML = ""
}

function sortTable(tableName, key) {
  const current = state.sort[tableName]
  const order = current?.key === key && current?.order === "asc" ? "desc" : "asc"
  state.sort[tableName] = { key, order }

  const compare = (a, b) => {
    const aValue = a[key] ?? ""
    const bValue = b[key] ?? ""
    const numeric = ["amount"].includes(key)
    const left = numeric ? parseAmount(aValue) : String(aValue).toLowerCase()
    const right = numeric ? parseAmount(bValue) : String(bValue).toLowerCase()
    if (left < right) return order === "asc" ? -1 : 1
    if (left > right) return order === "asc" ? 1 : -1
    return 0
  }

  state[tableName].sort(compare)

  if (tableName === "withdraw") renderWithdraw()
  if (tableName === "deposit") renderDeposit()
  if (tableName === "admin") renderAdmin()
}

function clearWithdraw() {
  state.withdraw = []
  const inputEl = $("withdrawInput")
  if (inputEl) inputEl.value = ""
  const msgEl = $("withdrawMessage")
  if (msgEl) msgEl.innerHTML = ""
  renderWithdraw()
}

function updateWdQrisStats() {
  const totalNominal = state.wdQris.reduce((sum, row) => sum + parseAmount(row.nominal), 0)
  $("wdQrisStats").innerHTML = `
    <div class="stat"><span>Total Withdraw QRIS</span><strong>${state.wdQris.length}</strong></div>
    <div class="stat"><span>Total Amount</span><strong>Rp ${formatNumber(totalNominal)}</strong></div>
  `
}

function updateDpQrisStats() {
  const totalAmount = state.dpQris.reduce((sum, row) => sum + parseAmount(row.amount), 0)
  $("dpQrisStats").innerHTML = `
    <div class="stat"><span>Total Deposit QRIS</span><strong>${state.dpQris.length}</strong></div>
    <div class="stat"><span>Total Amount</span><strong>Rp ${formatNumber(totalAmount)}</strong></div>
  `
}

function updateHistoryCoinStats() {
  const totalCoin = state.historyCoin.reduce((sum, row) => sum + parseAmount(row.coinValue), 0)
  $("historyCoinStats").innerHTML = `
    <div class="stat"><span>Total History Coin</span><strong>${state.historyCoin.length}</strong></div>
    <div class="stat"><span>Total Coin</span><strong>${formatNumber(totalCoin)}</strong></div>
  `
}

function updateHistoryDpPgaStats() {
  const totalAmount = state.historyDpPga.reduce((sum, row) => sum + parseAmount(row.amountValue), 0)
  $("historyDpPgaStats").innerHTML = `
    <div class="stat"><span>Total History DP PGA</span><strong>${state.historyDpPga.length}</strong></div>
    <div class="stat"><span>Total Amount</span><strong>${formatNumber(totalAmount)}</strong></div>
  `
}

function updateHistoryWdPgaStats() {
  const totalAmount = state.historyWdPga.reduce((sum, row) => sum + parseAmount(row.amountValue), 0)
  $("historyWdPgaStats").innerHTML = `
    <div class="stat"><span>Total History WD PGA</span><strong>${state.historyWdPga.length}</strong></div>
    <div class="stat"><span>Total Amount</span><strong>${formatNumber(totalAmount)}</strong></div>
  `
}

function clearWdQris() {
  state.wdQris = []
  state.wdQrisLastPaidAtMs = null
  setStoredWdQrisLastPaidAt(null)
  $("wdQrisInput").value = ""
  if ($("wdQrisLastTrxId")) $("wdQrisLastTrxId").value = ""
  $("wdQrisMessage").innerHTML = ""
  renderWdQris()
}

function clearDpQris() {
  state.dpQris = []
  if ($("dpQrisInput")) $("dpQrisInput").value = ""
  if ($("dpQrisLastTrxId")) $("dpQrisLastTrxId").value = ""
  $("dpQrisMessage").innerHTML = ""
  renderDpQris()
}

function clearDeposit() {
  state.deposit = []
  $("depositFile").value = ""
  $("depositActions").classList.add("hidden")
  renderDeposit()
}

function clearHistoryCoin() {
  state.historyCoin = []
  $("historyCoinFile").value = ""
  $("historyCoinActions").classList.add("hidden")
  $("historyCoinMessage").innerHTML = ""
  renderHistoryCoin()
}

function clearHistoryDpPga() {
  state.historyDpPga = []
  $("historyDpPgaFile").value = ""
  $("historyDpPgaActions").classList.add("hidden")
  $("historyDpPgaMessage").innerHTML = ""
  renderHistoryDpPga()
}

function clearHistoryWdPga() {
  state.historyWdPga = []
  $("historyWdPgaFile").value = ""
  $("historyWdPgaActions").classList.add("hidden")
  $("historyWdPgaMessage").innerHTML = ""
  renderHistoryWdPga()
}

function clearAdmin() {
  state.admin = []
  if ($("adminInput")) $("adminInput").value = ""
  if ($("adminTableBody")) $("adminTableBody").innerHTML = ""
  if ($("adminResultCard")) $("adminResultCard").classList.add("hidden")
  showMessage("adminMessage", "Data dibersihkan.", "success")
}

function clearCashbackTablesOnly() {
  state.cashbackTables = [[], [], []]
  renderCashback()
}

function clearCashback() {
  clearCashbackTablesOnly()
  $("cashbackFile").value = ""
  $("cashbackActions").classList.add("hidden")
}

function copyRows(rows, keys, slotId) {
  if (!rows.length) {
    showMessage(slotId, "Belum ada data untuk disalin.", "error")
    return
  }
  const text = rows.map((row) => keys.map((key) => row[key] ?? "").join("\t")).join("\n")
  copyText(text, slotId)
}

function copyCustom(rows, mapper, slotId) {
  if (!rows.length) {
    showMessage(slotId, "Belum ada data untuk disalin.", "error")
    return
  }
  copyText(rows.map(mapper).join("\n"), slotId)
}

async function copyText(text, slotId) {
  try {
    await navigator.clipboard.writeText(text)
    showMessage(slotId, "Data berhasil disalin.")
  } catch {
    const textarea = document.createElement("textarea")
    textarea.value = text
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand("copy")
    textarea.remove()
    showMessage(slotId, "Data berhasil disalin.")
  }
}

function parseCsv(text) {
  const rows = []
  const normalizedText = String(text || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n")
  const sampleLine = normalizedText
    .split("\n")
    .map((line) => line.trim())
    .find(Boolean) || ""
  const commaCount = (sampleLine.match(/,/g) || []).length
  const semicolonCount = (sampleLine.match(/;/g) || []).length
  const delimiter = semicolonCount > commaCount ? ";" : ","
  let current = []
  let value = ""
  let inQuotes = false

  for (let i = 0; i < normalizedText.length; i += 1) {
    const char = normalizedText[i]
    const next = normalizedText[i + 1]

    if (char === '"') {
      if (inQuotes && next === '"') {
        value += '"'
        i += 1
      } else {
        inQuotes = !inQuotes
      }
      continue
    }

    if (char === delimiter && !inQuotes) {
      current.push(value)
      value = ""
      continue
    }

    if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && next === "\n") i += 1
      current.push(value)
      if (current.some((cell) => cell.trim() !== "")) rows.push(current)
      current = []
      value = ""
      continue
    }

    value += char
  }

  current.push(value)
  if (current.some((cell) => cell.trim() !== "")) rows.push(current)
  return rows
}

function splitRowsEvenly(rows, totalTables) {
  const result = Array.from({ length: totalTables }, () => [])
  const totalRows = rows.length
  const baseSize = Math.floor(totalRows / totalTables)
  const remainder = totalRows % totalTables
  let startIndex = 0

  for (let tableIndex = 0; tableIndex < totalTables; tableIndex += 1) {
    const currentSize = baseSize + (tableIndex < remainder ? 1 : 0)
    result[tableIndex] = rows.slice(startIndex, startIndex + currentSize)
    startIndex += currentSize
  }

  return result
}

function takeCashbackRange(rows) {
  const result = []
  let started = false

  for (const row of rows) {
    if (!row.id || !row.amount) continue

    if (row.numericAmount <= -100000) {
      started = true
      result.push(row)
      continue
    }

    if (started) {
      break
    }
  }

  return result
}

function parseCashbackThresholdAmount(value) {
  const cleaned = String(value || "").replace(/[^0-9,.-]/g, "").trim()
  if (!cleaned) return Number.NEGATIVE_INFINITY

  // Untuk data seperti: -33321210.000, -100000.000, dll.
  if (/^-?\d+[.,]000$/.test(cleaned)) {
    return Number.parseInt(cleaned.replace(/([.,]000)$/, ""), 10)
  }

  return parseAmount(cleaned)
}

function formatCashbackDisplay(value) {
  return formatCashbackLossAmount(value)
}

function formatCashbackLossAmount(value) {
  const raw = String(value ?? "").trim()
  if (!raw) return ""

  // Target format (sesuai request):
  // - hilangkan pemisah ribuan koma (,)
  // - gunakan titik (.) sebagai pemisah desimal
  // - jika input TIDAK punya desimal: anggap angka punya 3 digit desimal (milli),
  //   lalu tampilkan 2 digit desimal (contoh: -16,202,369,620 -> -16202369.62)
  const cleaned = raw.replace(/[^0-9,.\-]/g, "").trim()
  if (!cleaned) return ""

  const withoutComma = cleaned.replace(/,/g, "")

  // Jika user sudah punya desimal (ada titik), tinggal pastikan tanpa koma ribuan
  // dan pakai 2 digit desimal.
  if (withoutComma.includes(".")) {
    const num = Number.parseFloat(withoutComma)
    if (!Number.isFinite(num)) return ""
    const fixed = num.toFixed(2)
    return fixed.endsWith(".00") ? fixed.slice(0, -3) : fixed
  }

  const negative = withoutComma.startsWith("-")
  const digitsOnly = withoutComma.replace(/[^0-9]/g, "")
  if (!digitsOnly) return ""

  // Rounding dari 3 digit desimal -> 2 digit desimal:
  // ambil 1 digit terakhir (digit ke-3 desimal), lalu /10 dan round half-up.
  let absMilli = BigInt(digitsOnly)
  let cents = absMilli / 10n
  const thirdDecimal = absMilli % 10n
  if (thirdDecimal >= 5n) cents += 1n

  let centsStr = cents.toString()
  if (centsStr.length <= 2) centsStr = centsStr.padStart(3, "0")
  const intPart = centsStr.slice(0, -2) || "0"
  const fracPart = centsStr.slice(-2)

  if (fracPart === "00") return `${negative ? "-" : ""}${intPart}`
  return `${negative ? "-" : ""}${intPart}.${fracPart}`
}

function stripCashbackDecimals(value) {
  const raw = String(value ?? "").trim()
  if (!raw) return ""
  return raw.includes(".") ? raw.split(".")[0] : raw
}

function parseTabular(text) {
  const normalized = String(text).replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim()
  if (!normalized) return []
  const lines = normalized.split("\n").filter((l) => l.trim().length > 0)
  // Umumnya copy dari spreadsheet = tab-separated
  if (lines.some((l) => l.includes("\t"))) {
    return lines.map((line) => line.split("\t").map((cell) => cell.trim()))
  }
  // Fallback: coba CSV
  if (lines.some((l) => l.includes(","))) {
    return parseCsv(normalized)
  }
  // Fallback terakhir: split 2+ spasi
  return lines.map((line) => line.split(/\s{2,}/).map((cell) => cell.trim()))
}

function normalizeHeader(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[^a-z0-9]/g, "")
}

function extractTimeText(value) {
  const raw = String(value || "").trim().replace(/\s+/g, " ")
  const match = raw.match(/(\d{2}:\d{2}:\d{2})/)
  return match ? match[1] : raw
}

function normalizeTransactionId(value) {
  return String(value || "").trim().replace(/\s+/g, "").toUpperCase()
}

function formatPaidDisplay(rawPaidAt, paidAtMs) {
  const raw = String(rawPaidAt || "").trim().replace(/\s+/g, " ")
  if (/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}$/.test(raw)) return raw
  if (Number.isFinite(paidAtMs)) {
    const d = new Date(paidAtMs)
    const yyyy = d.getFullYear()
    const mm = String(d.getMonth() + 1).padStart(2, "0")
    const dd = String(d.getDate()).padStart(2, "0")
    const hh = String(d.getHours()).padStart(2, "0")
    const mi = String(d.getMinutes()).padStart(2, "0")
    const ss = String(d.getSeconds()).padStart(2, "0")
    return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`
  }
  return raw
}

function parseQrisRows(rows) {
  const rawHeader = rows[0].map((c) => String(c || "").trim())
  const rawHeaderLower = rawHeader.map((c) => c.toLowerCase())
  const normalizedHeader = rawHeader.map((c) => normalizeHeader(c))

  const looksLikeHeader = rawHeaderLower.some((h) => {
    return (
      h === "#" ||
      h === "no" ||
      h.includes("paid date") ||
      h.includes("transaction id") ||
      h.includes("jumlah") ||
      h.includes("created") ||
      h.includes("status") ||
      h.includes("member name") ||
      h.includes("bank") ||
      h.includes("rekening")
    )
  })

  let memberIndex = -1
  let amountIndex = -1
  let trxIndex = -1
  let paidAtIndex = -1
  let dataRows = rows

  if (looksLikeHeader) {
    dataRows = rows.slice(1)
    memberIndex = normalizedHeader.findIndex((h) => h === "membername" || h === "member" || (h.includes("member") && h.includes("name")))
    amountIndex = normalizedHeader.findIndex((h) => h === "jumlah" || h === "nominal" || h.includes("jumlah"))
    trxIndex = normalizedHeader.findIndex((h) => h === "transactionid" || (h.includes("transaction") && h.includes("id")))
    paidAtIndex = normalizedHeader.findIndex((h) => h.includes("paiddate") || (h.includes("paid") && h.includes("date")))
  } else {
    memberIndex = 6
    amountIndex = 3
    trxIndex = 2
    paidAtIndex = 1
    const firstRowLower = (rows[0] || []).map((c) => String(c || "").trim().toLowerCase())
    const firstLooksHeader = firstRowLower.some((c) => c.includes("member name") || c.includes("transaction id") || c.includes("jumlah"))
    if (firstLooksHeader) dataRows = rows.slice(1)
  }

  if ([memberIndex, amountIndex, trxIndex].includes(-1)) {
    return {
      error: "Kolom wajib tidak ditemukan. Pastikan data berisi `MEMBER NAME`, `JUMLAH`, dan `TRANSACTION ID` (boleh dengan atau tanpa header).",
      rows: [],
    }
  }

  const parsedRows = dataRows
    .map((row) => {
      if (!row || row.length === 0) return null
      const rawMember = (row[memberIndex] || "").trim()
      const member = rawMember.split("-")[0].trim()
      const nominalRaw = (row[amountIndex] || "").trim()
      const nominal = formatNumber(parseAmount(nominalRaw))
      const transactionId = (row[trxIndex] || "").trim()
      const rawPaidAt = paidAtIndex >= 0 ? String(row[paidAtIndex] || "").trim() : ""
      const paidAtMs = paidAtIndex >= 0 ? parsePaidAt(row[paidAtIndex] || "") : null
      if (/member\s*name/i.test(member) || /transaction\s*id/i.test(transactionId)) return null
      return { member, nominal, transactionId, paidAtMs, rawPaidAt }
    })
    .filter((row) => row && row.member && row.nominal && row.transactionId)

  return { error: null, rows: parsedRows }
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
}

/* ================= PREDIKSI ================= */
function predPilihKategori(kategori) {
  const besar = $("predSelBesar"), lima = $("predSel5D"), lain = $("predSelLain");
  if (!besar || !lima || !lain) return;

  if (kategori === "besar") { lima.value = ""; lain.value = ""; state.predState.pasaran = besar.value; state.predState.is5D = false; }
  if (kategori === "5d") { besar.value = ""; lain.value = ""; state.predState.pasaran = lima.value; state.predState.is5D = true; }
  if (kategori === "lain") { besar.value = ""; lima.value = ""; state.predState.pasaran = lain.value; state.predState.is5D = false; }

  state.predState.kategori = kategori;
  state.predState.digitMax = state.predState.is5D ? 5 : 4;

  const info = $("predDigitLabel");
  if (!state.predState.pasaran) {
    if (info) info.textContent = "PILIH PASARAN UNTUK CEK BATAS DIGIT";
    return;
  }
  if (info) info.textContent = `PASARAN: ${state.predState.pasaran} — MAKSIMAL 6 DIGIT`;
  if ($("predInDigit")) $("predInDigit").placeholder = "Masukkan maksimal 6 digit...";
}

function initPrediksiEvents() {
  $("predInDigit")?.addEventListener("input", function () {
    if (this.value.length > 6) this.value = this.value.slice(0, 6);
  });
  $("predSelBesar")?.addEventListener("change", () => predPilihKategori("besar"));
  $("predSel5D")?.addEventListener("change", () => predPilihKategori("5d"));
  $("predSelLain")?.addEventListener("change", () => predPilihKategori("lain"));
  $("predGenerateBtn")?.addEventListener("click", predGenerateVisual);
}

function predGenerateVisual() {
  const val = $("predInDigit").value.trim();
  const msgInit = $("predMsgInitial"), msgDone = $("predMsgDone");

  if (!state.predState.pasaran) { if (msgInit) msgInit.textContent = "PILIH PASARAN DULU, BRO!"; msgDone?.classList.add("pred-hidden"); return; }
  if (!val) { if (msgInit) msgInit.textContent = "ISI ANGKA BBFS NYA DULU!"; msgDone?.classList.add("pred-hidden"); return; }
  if (!/^\d+$/.test(val)) { if (msgInit) msgInit.textContent = "HARAP MASUKKAN ANGKA SAJA (0-9)!"; msgDone?.classList.add("pred-hidden"); return; }

  const digits = val.split("").map(Number);
  const bbfs = digits.join("");
  const am = digits.slice().sort(() => Math.random() - 0.5).slice(0, 5).join("");

  const today = new Date();
  const tgl = `${String(today.getDate()).padStart(2, "0")}/${String(today.getMonth() + 1).padStart(2, "0")}/${today.getFullYear()}`;

  if ($("predOutPasaran")) $("predOutPasaran").textContent = state.predState.pasaran;
  if ($("predOutTgl")) $("predOutTgl").textContent = tgl;
  if ($("predOutBBFS")) $("predOutBBFS").textContent = bbfs;
  if ($("predOutAM")) $("predOutAM").textContent = am;
  $("predRow5D")?.classList.toggle("pred-hidden", !state.predState.is5D);

  const rnd = (n) => { let s = ""; for (let i = 0; i < n; i++) s += Math.floor(Math.random() * 10); return s; };
  const rndTwin = () => { const d = Math.floor(Math.random() * 10); return String(d) + String(d); };

  for (let i = 1; i <= 4; i++) {
    if ($("predD4_" + i)) $("predD4_" + i).textContent = rnd(4);
    if ($("predD3_" + i)) $("predD3_" + i).textContent = rnd(3);
    if ($("predD2_" + i)) $("predD2_" + i).textContent = rnd(2);
    if (state.predState.is5D && $("predD5_" + i)) $("predD5_" + i).textContent = rnd(5);
  }

  if ($("predCB_1")) $("predCB_1").textContent = rnd(2);
  if ($("predCB_2")) $("predCB_2").textContent = rnd(2);
  if ($("predTwin_1")) $("predTwin_1").textContent = rndTwin();
  if ($("predTwin_2")) $("predTwin_2").textContent = rndTwin();

  $("predTableContainer")?.classList.remove("pred-hidden");
  if (msgInit) msgInit.textContent = "";
  msgDone?.classList.remove("pred-hidden");

  let text = `${state.predState.pasaran}\nTANGGAL : ${tgl}\nBBFS/POLTAR : ${bbfs}\nAM : ${am}\n`;
  text += `4D BB : ${$("predD4_1")?.textContent} ${$("predD4_2")?.textContent} ${$("predD4_3")?.textContent} ${$("predD4_4")?.textContent}\n`;
  text += `3D BB : ${$("predD3_1")?.textContent} ${$("predD3_2")?.textContent} ${$("predD3_3")?.textContent} ${$("predD3_4")?.textContent}\n`;
  text += `2D BB : ${$("predD2_1")?.textContent} ${$("predD2_2")?.textContent} ${$("predD2_3")?.textContent} ${$("predD2_4")?.textContent}\n`;
  text += `CB : ${$("predCB_1")?.textContent} ${$("predCB_2")?.textContent}\n`;
  text += `TWIN : ${$("predTwin_1")?.textContent} ${$("predTwin_2")?.textContent}`;

  navigator.clipboard.writeText(text).catch(() => {});
}

/* ============ POLA GACOR ============ */
const providers = [
  { id: "pragmatic", name: "PRAGMATIC PLAY", icon: "fa-fire", toastCls: "prag",
    games: ["Big Bass Trophy Catch", "Furry Bonanza Megaways", "Gates Of Olympus Super Scatter", "Mahjong Wins 3 Black Scatter", "Starlight Princess Super Scatter"],
    templates: ["{t}x {m} {s1}{s2}{s3} DC {d}", "{t}x {m} {s1}{s2}{s3} DC {d}", "{t}x {m} {s1}{s2}{s3} DC {d}", "{t}x {m} {s1}{s2}{s3} DC {d}", "{t}x {m} {s1}{s2}{s3} DC {d}"]
  },
  { id: "idnslot", name: "IDNSLOT", icon: "fa-gem", toastCls: "idn",
    games: ["Dragon Gold", "Classic Slot 777", "Power Of Odin 1000", "God Of Wealth", "Glory Of King Arthur"],
    templates: ["{t}x {m} {s1}{s2}{s3} DC {d}", "{t}x {m} {s1}{s2}{s3} DC {d}", "{t}x {m} {s1}{s2}{s3} DC {d}", "{t}x {m} {s1}{s2}{s3} DC {d}", "{t}x {m} {s1}{s2}{s3} DC {d}"]
  },
  { id: "pgsoft", name: "PGSOFT", icon: "fa-wand-magic-sparkles", toastCls: "pgs",
    games: ["Mahjong Ways", "Wild Bandito", "Lucky Neko", "Mafia Mayhem", "Jurassic Kingdom"],
    templates: ["{t}x {m} {s1}{s2}{s3} DC {d}", "{t}x {m} {s1}{s2}{s3} DC {d}", "{t}x {m} {s1}{s2}{s3} DC {d}", "{t}x {m} {s1}{s2}{s3} DC {d}", "{t}x {m} {s1}{s2}{s3} DC {d}"]
  }
];

const TA = [10, 15, 20, 25, 30, 35, 40, 45, 50, 60,];
const MO = ["turbo", "quick", "manual"];
const SC = ["✅", "❎"];
const DC = ["ON", "OFF"];
const pk = a => a[Math.floor(Math.random() * a.length)];
const allTemplates = [...providers[0].templates, ...providers[1].templates, ...providers[2].templates, "{t}x {m} {s1}{s2}{s3} DC {d}", "{t}x {m} {s1}{s2}{s3} DC {d}", "{t}x {m} {s1}{s2}{s3} DC {d}"];

const polaState = {};
let manualGames = [];
let manualIdCounter = 0;
let _ttPola = null;

function gen(tpl) {
  return tpl.replace("{t}", pk(TA)).replace("{m}", pk(MO)).replace("{s1}", pk(SC)).replace("{s2}", pk(SC)).replace("{s3}", pk(SC)).replace("{d}", pk(DC));
}

function gen5(tp) { const s = [...tp].sort(() => Math.random() - 0.5); return s.slice(0, 5).map(gen); }

function escPola(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

function showPolaToast(game, prov, cls) {
  const t = document.getElementById('polaToast');
  if (!t) return;
  t.className = 'pola-toast ' + cls + ' show';
  const tGame = t.querySelector('.t-game');
  const tInfo = t.querySelector('.t-info');
  if (tGame) tGame.textContent = '✅ ' + prov + ' — ' + game;
  if (tInfo) tInfo.textContent = 'Provider + game + 5 pola tercopy!';
  clearTimeout(_ttPola);
  _ttPola = setTimeout(() => t.classList.remove('show'), 1800);
}

function cpPola(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => fbPola(text));
  } else { fbPola(text); }
  showGlobalToast('✅ POLA COPIED!');
}

function fbPola(text) {
  const a = document.createElement('textarea');
  a.value = text;
  a.style.cssText = 'position:fixed;left:-9999px';
  document.body.appendChild(a);
  a.select();
  document.execCommand('copy');
  document.body.removeChild(a);
}

function renderProvider(pid) {
  const p = providers.find(x => x.id === pid);
  const el = document.getElementById('prov-' + pid);
  if (!el) return;
  const tbody = el.querySelector('tbody');
  let h = '';
  p.games.forEach((g, gi) => {
    const rl = polaState[pid][gi] || [];
    const chips = rl.map((r, i) => '<span class="rumus-chip"><span class="chip-num">' + (i + 1) + '.</span>' + escPola(r) + '</span>').join('');
    h += '<tr><td class="idx-col">' + (gi + 1) + '</td><td><span class="game-name">' + escPola(g) + '</span></td><td><div class="rumus-cell">' + chips + '</div></td><td style="width:70px;text-align:center"><button class="copy-game-btn" data-pid="' + pid + '" data-gi="' + gi + '"><i class="fa-solid fa-copy"></i></button></td></tr>';
  });
  tbody.innerHTML = h;

  tbody.querySelectorAll('.copy-game-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const pId = this.getAttribute('data-pid');
      const gIdx = parseInt(this.getAttribute('data-gi'));
      const pv = providers.find(x => x.id === pId);
      const game = pv.games[gIdx];
      const rumusList = polaState[pId][gIdx] || [];
      const text = '🔥 JAM GACOR DIMULAI LANGSUNG DI COBA 🔥\n' + pv.name + '\n' + game + '\n' + rumusList.join('\n');
      cpPola(text);
      this.classList.remove('done');
      void this.offsetWidth;
      this.classList.add('done');
      showPolaToast(game, pv.name, pv.toastCls);
    });
  });
}

function renderManual() {
  const el = document.getElementById('manual-section');
  if (!el) return;
  const tbody = el.querySelector('tbody');
  if (manualGames.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" class="manual-empty">Ketik nama game di atas lalu klik "Tambah Game"</td></tr>';
    return;
  }
  let h = '';
  manualGames.forEach((g, i) => {
    const chips = g.rumus.map((r, ri) => '<span class="rumus-chip"><span class="chip-num">' + (ri + 1) + '.</span>' + escPola(r) + '</span>').join('');
    h += '<tr><td class="idx-col">' + (i + 1) + '</td><td><span class="game-name">' + escPola(g.name) + '</span></td><td><div class="rumus-cell">' + chips + '</div></td><td style="width:100px;text-align:center;display:flex;gap:3px;justify-content:center;flex-wrap:wrap"><button class="copy-game-btn" data-mid="' + g.id + '"><i class="fa-solid fa-copy"></i></button><button class="copy-game-btn" data-del="' + g.id + '" style="border-color:#ff0044;color:#ff0044;"><i class="fa-solid fa-trash"></i></button></td></tr>';
  });
  tbody.innerHTML = h;

  tbody.querySelectorAll('[data-mid]').forEach(btn => {
    btn.addEventListener('click', function() {
      const mid = parseInt(this.getAttribute('data-mid'));
      const g = manualGames.find(x => x.id === mid);
      if (!g) return;
      const text = '🔥 JAM GACOR DIMULAI LANGSUNG DI COBA 🔥\nISI PROVINDER NYA\n' + g.name + '\n' + g.rumus.join('\n');
      cpPola(text);
      this.classList.remove('done');
      void this.offsetWidth;
      this.classList.add('done');
      showPolaToast(g.name, 'ISI PROVINDER NYA', 'man');
    });
  });

  tbody.querySelectorAll('[data-del]').forEach(btn => {
    btn.addEventListener('click', function() {
      const mid = parseInt(this.getAttribute('data-del'));
      manualGames = manualGames.filter(x => x.id !== mid);
      renderManual();
      const countEl = el.querySelector('.manual .prov-count') || el.querySelector('.prov-count');
      if (countEl) countEl.textContent = manualGames.length + ' GAME';
    });
  });
}

function renderPola() {
  const app = document.getElementById('polaApp');
  if (!app) return;
  app.innerHTML = '';

  providers.forEach(p => {
    polaState[p.id] = {};
    p.games.forEach((_, i) => { polaState[p.id][i] = gen5(p.templates); });

    const sec = document.createElement('section');
    sec.className = 'provider-section';
    sec.id = 'prov-' + p.id;
    sec.innerHTML = '<div class="prov-header"><div class="prov-title"><i class="fa-solid ' + p.icon + '"></i><h2>' + p.name + '</h2><span class="prov-count">' + p.games.length + ' GAMES</span></div><button class="shuffle-btn" data-pid="' + p.id + '"><i class="fa-solid fa-shuffle"></i> Acak</button></div><div class="table-wrap"><table><thead><tr><th class="idx-col">#</th><th>GAME</th><th>5 POLA ACAK</th><th style="width:70px;text-align:center">AKSI</th></tr></thead><tbody></tbody></table></div>';
    app.appendChild(sec);
    renderProvider(p.id);

    sec.querySelector('.shuffle-btn').addEventListener('click', function() {
      const pId = this.getAttribute('data-pid');
      const pv = providers.find(x => x.id === pId);
      pv.games.forEach((_, i) => { polaState[pId][i] = gen5(pv.templates); });
      renderProvider(pId);
      showPolaToast('🔄 ' + pv.name, 'Semua pola diacak ulang!', pv.toastCls);
    });
  });

  const mSec = document.createElement('section');
  mSec.className = 'provider-section';
  mSec.id = 'manual-section';
  mSec.innerHTML = '<div class="prov-header"><div class="prov-title"><i class="fa-solid fa-pen"></i><h2>MANUAL</h2><span class="prov-count">0 GAME</span></div><button class="shuffle-btn" id="shuffleManual"><i class="fa-solid fa-shuffle"></i> Acak</button></div><div class="manual-input-row"><input type="text" id="manualInput" placeholder="Ketik nama game..." maxlength="50"><button class="manual-add-btn" id="addManualBtn"><i class="fa-solid fa-plus"></i> Tambah</button></div><div class="table-wrap"><table><thead><tr><th class="idx-col">#</th><th>GAME</th><th>5 POLA ACAK</th><th style="width:100px;text-align:center">AKSI</th></tr></thead><tbody></tbody></table></div>';
  app.appendChild(mSec);
  renderManual();

  document.getElementById('addManualBtn').addEventListener('click', function() {
    const input = document.getElementById('manualInput');
    const name = input.value.trim();
    if (!name) return;
    manualGames.push({ id: ++manualIdCounter, name: name, rumus: gen5(allTemplates) });
    input.value = '';
    renderManual();
    const countEl = mSec.querySelector('.prov-count');
    if (countEl) countEl.textContent = manualGames.length + ' GAME';
  });

  document.getElementById('manualInput').addEventListener('keydown', function(e) {
    if (e.key === 'Enter') document.getElementById('addManualBtn').click();
  });

  document.getElementById('shuffleManual').addEventListener('click', function() {
    manualGames.forEach(g => { g.rumus = gen5(allTemplates); });
    renderManual();
    showPolaToast('🔄 MANUAL', 'Semua pola manual diacak ulang!', 'man');
  });
}

document.addEventListener("DOMContentLoaded", () => {
  try {
    renderPola();
  } catch (err) {
    console.error("renderPola error:", err);
  }
});	

/* ============ RUMUS SPREADSHEET ============ */
const RUMUS_SPREADSHEET_URL = "https://docs.google.com/spreadsheets/d/ID_SPREADSHEET_LO/edit?usp=sharing";

const rumusState = {
  data: [],
  filtered: [],
  search: "",
  loading: false,
  error: null,
};

async function fetchRumusFromSpreadsheet() {
  if (rumusState.loading) return;
  rumusState.loading = true;
  rumusState.error = null;
  renderRumusLoading();

  try {
    const csvUrl = RUMUS_SPREADSHEET_URL.replace(/\/edit.*$/, "/export?format=csv");
    const res = await fetch(csvUrl);
    if (!res.ok) throw new Error("Gagal fetch spreadsheet");
    const text = await res.text();
    const rows = parseCsv(text);
    if (rows.length < 2) throw new Error("Data spreadsheet kosong");

    const headers = rows[0].map((h) => h.trim());
    rumusState.data = rows.slice(1).map((row) => {
      const obj = {};
      headers.forEach((h, i) => {
        obj[h] = (row[i] || "").trim();
      });
      return obj;
    });
    rumusState.filtered = [...rumusState.data];
    renderRumusTable();
  } catch (err) {
    rumusState.error = err.message || "Gagal memuat data rumus";
    renderRumusError();
  } finally {
    rumusState.loading = false;
  }
}

function renderRumusLoading() {
  const tbody = $("rumusTableBody");
  if (tbody) {
    tbody.innerHTML = `<tr><td colspan="10" style="text-align:center;padding:20px;">⏳ Memuat data rumus...</td></tr>`;
  }
  $("rumusResultCard")?.classList.remove("hidden");
}

function renderRumusError() {
  const tbody = $("rumusTableBody");
  if (tbody) {
    tbody.innerHTML = `<tr><td colspan="10" style="text-align:center;padding:20px;color:#ff4444;">❌ ${escapeHtml(rumusState.error)}</td></tr>`;
  }
  $("rumusStats") && ($("rumusStats").innerHTML = "");
  $("rumusResultCard")?.classList.remove("hidden");
}

function renderRumusTable() {
  const tbody = $("rumusTableBody");
  if (!tbody) return;

  const data = rumusState.filtered;
  if (data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="10" style="text-align:center;padding:20px;">Tidak ada data rumus yang cocok.</td></tr>`;
    $("rumusStats") && ($("rumusStats").innerHTML = "");
    return;
  }

  const headers = Object.keys(data[0]);
  tbody.innerHTML = data
    .map((row) => {
      const cells = headers.map((h) => `<td>${escapeHtml(row[h] ?? "")}</td>`).join("");
      return `<tr>${cells}</tr>`;
    })
    .join("");

  const statsEl = $("rumusStats");
  if (statsEl) {
    statsEl.innerHTML = `
      <div class="stat"><span>Total Rumus</span><strong>${data.length}</strong></div>
      <div class="stat"><span>Total Kolom</span><strong>${headers.length}</strong></div>
    `;
  }
  $("rumusResultCard")?.classList.remove("hidden");
}

function filterRumus() {
  const search = ($("rumusSearch")?.value || "").toLowerCase().trim();
  rumusState.search = search;
  if (!search) {
    rumusState.filtered = [...rumusState.data];
  } else {
    rumusState.filtered = rumusState.data.filter((row) =>
      Object.values(row).some((v) => String(v).toLowerCase().includes(search))
    );
  }
  renderRumusTable();
}

function copyAllRumus() {
  if (!rumusState.filtered.length) {
    showMessage("rumusMessage", "Belum ada data rumus untuk disalin.", "error");
    return;
  }
  const headers = Object.keys(rumusState.filtered[0]);
  const text = [
    headers.join("\t"),
    ...rumusState.filtered.map((row) => headers.map((h) => row[h] ?? "").join("\t")),
  ].join("\n");
  copyText(text, "rumusMessage");
}

function refreshRumus() {
  fetchRumusFromSpreadsheet();
}

function clearRumus() {
  rumusState.data = [];
  rumusState.filtered = [];
  rumusState.error = null;
  if ($("rumusSearch")) $("rumusSearch").value = "";
  const tbody = $("rumusTableBody");
  if (tbody) tbody.innerHTML = "";
  $("rumusStats") && ($("rumusStats").innerHTML = "");
  $("rumusResultCard")?.classList.add("hidden");
  showMessage("rumusMessage", "Data rumus dibersihkan.", "success");
}

/* ============ CEKNYA (SELISIH & DUPLICATE) ============ */
let cekState = { rows: [], unique: [] }

function parseTabularData(text) {
  const normalized = String(text || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim()
  if (!normalized) return []
  const lines = normalized.split("\n").filter((l) => l.trim().length > 0)

  // Per-baris: deteksi delimiter sendiri (TAB, koma, atau spasi)
  return lines.map((line) => {
    const trimmed = line.trim()

    // 1) Tab dulu (paling akurat buat paste dari spreadsheet)
    if (trimmed.includes("\t")) {
      return trimmed.split("\t").map((c) => c.trim()).filter((c) => c.length > 0)
    }

    // 2) Koma (tapi hati-hati angka ribuan 51,187)
    if (trimmed.includes(",") && !/\d,\d{3}/.test(trimmed)) {
      return trimmed.split(",").map((c) => c.trim()).filter((c) => c.length > 0)
    }

    // 3) Spasi — pisahin [teks user] [spasi] [angka]
    const match = trimmed.match(/^(.+?)\s+([0-9][0-9.,]*)$/)
    if (match) {
      return [match[1].trim(), match[2].trim()]
    }

    // 4) Fallback: split per spasi
    return trimmed.split(/\s+/).filter((c) => c.length > 0)
  })
}

function cekProses() {
  const adminText = ($("cekAdminInput")?.value || "").trim()
  const docText = ($("cekDocInput")?.value || "").trim()

  if (!adminText || !docText) {
    showMessage("cekMessage", "Isi data ADMIN dan DOC dulu bro!", "error")
    return
  }

  const adminRowsRaw = parseTabularData(adminText)
  const docRowsRaw = parseTabularData(docText)

  // Filter header kalau ada
  const adminRows = adminRowsRaw.filter((r) => {
    const first = String(r[0] || "").toLowerCase()
    return !(first.includes("user id") || first.includes("userid"))
  })
  const docRows = docRowsRaw.filter((r) => {
    const first = String(r[0] || "").toLowerCase()
    return !(first.includes("user id") || first.includes("userid"))
  })

  // Helper: ambil angka nominal dari array kolom (scan dari belakang)
  const extractNominal = (r) => {
    for (let i = r.length - 1; i >= 1; i--) {
      const raw = String(r[i] || "").trim()
      if (!raw) continue
      if (/^[0-9][0-9.,]*$/.test(raw)) {
        const val = parseAmount(raw)
        if (val > 0) return val
      }
    }
    return 0
  }

  // ADMIN MAP
  const adminMap = new Map()
  adminRows.forEach((r) => {
    const user = String(r[0] || "").trim().toLowerCase()
    if (!user) return
    const nominal = extractNominal(r)
    adminMap.set(user, { user: r[0], bank: r[1] || "", nominal })
  })

  // DOC LIST
  const docList = docRows
    .map((r) => {
      const user = String(r[0] || "").trim()
      const nominal = extractNominal(r)
      return { user, nominal }
    })
    .filter((r) => r.user && r.nominal)

  // Hitung duplikat nominal DOC
  const nominalCount = new Map()
  docList.forEach((r) => {
    const key = `${r.nominal}`
    nominalCount.set(key, (nominalCount.get(key) || 0) + 1)
  })

  // Bandingin DOC vs ADMIN per USER ID
  const hasil = docList.map((doc, idx) => {
    const admin = adminMap.get(doc.user.toLowerCase())
    const adminNominal = admin?.nominal ?? 0
    const selisih = doc.nominal - adminNominal
    const isDup = (nominalCount.get(`${doc.nominal}`) || 0) > 1

    let status = "OK"
    if (!admin || selisih !== 0) {
      status = "SELISIH"
    } else if (isDup) {
      status = "Duplikat"
    }

    return {
      no: idx + 1,
      docUser: doc.user,
      docNominal: doc.nominal,
      adminUser: admin?.user || "-",
      adminNominal,
      selisih,
      status,
    }
  })

  // Unique DOC by nominal
  const uniqueMap = new Map()
  docList.forEach((r) => {
    if (!uniqueMap.has(`${r.nominal}`)) uniqueMap.set(`${r.nominal}`, r)
  })
  const uniqueList = Array.from(uniqueMap.values())

  cekState.rows = hasil
  cekState.unique = uniqueList

  renderCek(hasil, uniqueList)

  const totalSelisih = hasil.reduce((s, r) => s + Math.abs(r.selisih), 0)
  const totalSelisihCount = hasil.filter((r) => r.selisih !== 0 || r.status === "SELISIH").length
  const totalDup = hasil.filter((r) => r.status === "Duplikat").length

  $("cekStats").innerHTML = `
    <div class="stat"><span>Total Baris</span><strong>${hasil.length}</strong></div>
    <div class="stat"><span>Selisih</span><strong style="color:#ff4444;">${totalSelisihCount}</strong></div>
    <div class="stat"><span>Duplikat</span><strong style="color:#facc15;">${totalDup}</strong></div>
    <div class="stat"><span>Total Selisih</span><strong style="color:#ff4444;">Rp ${formatNumber(totalSelisih)}</strong></div>
  `

  $("cekResultCard").classList.remove("hidden")
  showMessage(
    "cekMessage",
    `${hasil.length} baris selesai dicek. ${totalSelisihCount} selisih!`,
    totalSelisihCount > 0 ? "error" : "success"
  )
}

  // Coba pecah berdasarkan TAB dulu, tapi setiap baris harus punya minimal 2 sel valid
  if (lines.some((l) => l.includes("\t"))) {
    return lines.map((l) => {
      const parts = l.split("\t").map((c) => c.trim()).filter((c) => c.length > 0)
      return parts
    })
  }

  // CSV (koma), tapi hindari angka ribuan (mis. 51,187)
  if (lines.some((l) => l.includes(",")) && !lines.some((l) => /\d,\d{3}/.test(l))) {
    return parseCsv(normalized)
  }

  // Fallback: pisahkan nama di depan dan angka nominal di belakang
  return lines.map((l) => {
    const trimmed = l.trim()
    // Cari pola: [teks user] [spasi] [angka]
    const match = trimmed.match(/^(.+?)\s+([0-9][0-9.,]*)$/)
    if (match) {
      return [match[1].trim(), match[2].trim()]
    }
    // Kalau gak ketemu pola, split per spasi
    return trimmed.split(/\s+/)
  })
}

function cekProses() {
  const adminText = ($("cekAdminInput")?.value || "").trim()
  const docText = ($("cekDocInput")?.value || "").trim()

  if (!adminText || !docText) {
    showMessage("cekMessage", "Isi data ADMIN dan DOC dulu bro!", "error")
    return
  }

  const adminRowsRaw = parseTabularData(adminText)
  const docRowsRaw = parseTabularData(docText)

  const adminRows = adminRowsRaw.filter((r) => {
    const first = String(r[0] || "").toLowerCase()
    return !(first.includes("user id") || first.includes("userid"))
  })
  const docRows = docRowsRaw.filter((r) => {
    const first = String(r[0] || "").toLowerCase()
    return !(first.includes("user id") || first.includes("userid"))
  })

  // ADMIN: ambil username + nominal dari angka di kolom
  const adminMap = new Map()
  adminRows.forEach((r) => {
    const user = String(r[0] || "").trim().toLowerCase()
    if (!user) return

    // Cari angka nominal di kolom mana pun (scan dari belakang)
    let nominal = 0
    for (let i = r.length - 1; i >= 1; i--) {
      const raw = String(r[i] || "").trim()
      if (!raw) continue
      // Cek apakah isinya angka (boleh ada koma ribuan / titik desimal)
      if (/^[0-9][0-9.,]*$/.test(raw)) {
        const val = parseAmount(raw)
        if (val > 0) {
          nominal = val
          break
        }
      }
    }

    adminMap.set(user, { user: r[0], bank: r[1] || "", nominal })
  })

  // DOC: ambil username + nominal
  const docList = docRows
    .map((r) => {
      const user = String(r[0] || "").trim()
      let nominal = 0

      // Scan dari belakang cari angka
      for (let i = r.length - 1; i >= 1; i--) {
        const raw = String(r[i] || "").trim()
        if (!raw) continue
        if (/^[0-9][0-9.,]*$/.test(raw)) {
          const val = parseAmount(raw)
          if (val > 0) {
            nominal = val
            break
          }
        }
      }

      return { user, nominal }
    })
    .filter((r) => r.user && r.nominal)

  // Hitung duplikat nominal DOC
  const nominalCount = new Map()
  docList.forEach((r) => {
    const key = `${r.nominal}`
    nominalCount.set(key, (nominalCount.get(key) || 0) + 1)
  })

  // Bandingin DOC vs ADMIN per USER ID
  const hasil = docList.map((doc, idx) => {
    const admin = adminMap.get(doc.user.toLowerCase())
    const adminNominal = admin?.nominal ?? 0
    const selisih = doc.nominal - adminNominal
    const isDup = (nominalCount.get(`${doc.nominal}`) || 0) > 1

    let status = "OK"
    if (!admin || selisih !== 0) {
      status = "SELISIH"
    } else if (isDup) {
      status = "Duplikat"
    }

    return {
      no: idx + 1,
      docUser: doc.user,
      docNominal: doc.nominal,
      adminUser: admin?.user || "-",
      adminNominal,
      selisih,
      status,
    }
  })

  // Unique DOC by nominal
  const uniqueMap = new Map()
  docList.forEach((r) => {
    if (!uniqueMap.has(`${r.nominal}`)) uniqueMap.set(`${r.nominal}`, r)
  })
  const uniqueList = Array.from(uniqueMap.values())

  cekState.rows = hasil
  cekState.unique = uniqueList

  renderCek(hasil, uniqueList)

  const totalSelisih = hasil.reduce((s, r) => s + Math.abs(r.selisih), 0)
  const totalSelisihCount = hasil.filter((r) => r.selisih !== 0 || r.status === "SELISIH").length
  const totalDup = hasil.filter((r) => r.status === "Duplikat").length

  $("cekStats").innerHTML = `
    <div class="stat"><span>Total Baris</span><strong>${hasil.length}</strong></div>
    <div class="stat"><span>Selisih</span><strong style="color:#ff4444;">${totalSelisihCount}</strong></div>
    <div class="stat"><span>Duplikat</span><strong style="color:#facc15;">${totalDup}</strong></div>
    <div class="stat"><span>Total Selisih</span><strong style="color:#ff4444;">Rp ${formatNumber(totalSelisih)}</strong></div>
  `

  $("cekResultCard").classList.remove("hidden")
  showMessage(
    "cekMessage",
    `${hasil.length} baris selesai dicek. ${totalSelisihCount} selisih!`,
    totalSelisihCount > 0 ? "error" : "success"
  )
}

function renderCek(rows, unique) {
  const tbody = $("cekTableBody")
  if (tbody) {
    tbody.innerHTML = rows
      .map((r) => {
        const isSelisih = r.status === "SELISIH" || r.selisih !== 0
        const isDup = r.status === "Duplikat"
        const rowBg = isSelisih ? "background:rgba(255,68,68,0.18);" : ""
        const selisihColor = isSelisih ? "#ff4444" : "#4ade80"
        const statusText = isSelisih ? "❌ SELISIH" : isDup ? "⚠️ DUPLIKAT" : "✅ OK"
        const statusBg = isSelisih ? "#ff444455" : isDup ? "#facc1533" : "#4ade8033"
        const statusColor = isSelisih ? "#ff4444" : isDup ? "#facc15" : "#4ade80"

        return `<tr style="${rowBg}">
          <td>${r.no}</td>
          <td>${escapeHtml(r.docUser)}</td>
          <td style="font-weight:700;">${escapeHtml(formatNumber(r.docNominal))}</td>
          <td>${escapeHtml(r.adminUser)}</td>
          <td style="font-weight:700;">${escapeHtml(formatNumber(r.adminNominal))}</td>
          <td style="font-weight:800;color:${selisihColor};">${formatNumber(r.selisih)}</td>
          <td><span style="padding:2px 8px;border-radius:4px;font-weight:700;background:${statusBg};color:${statusColor};">${statusText}</span></td>
        </tr>`
      })
      .join("")
  }

  const ubody = $("cekUnikTableBody")
  if (ubody) {
    ubody.innerHTML = unique
      .map(
        (r, i) => `<tr>
          <td>${i + 1}</td>
          <td>${escapeHtml(r.user)}</td>
          <td style="font-weight:700;">${escapeHtml(formatNumber(r.nominal))}</td>
        </tr>`
      )
      .join("")
  }
}

function cekCopy() {
  if (!cekState.rows.length) {
    showMessage("cekMessage", "Belum ada hasil untuk disalin.", "error")
    return
  }
  const lines = ["NO\tUSER DOC\tNOMINAL DOC\tUSER ADMIN\tNOMINAL ADMIN\tSELISIH\tSTATUS"]
  cekState.rows.forEach((r) => {
    lines.push(`${r.no}\t${r.docUser}\t${r.docNominal}\t${r.adminUser}\t${r.adminNominal}\t${r.selisih}\t${r.status}`)
  })
  copyText(lines.join("\n"), "cekMessage")
}

function cekClear() {
  cekState = { rows: [], unique: [] }
  if ($("cekAdminInput")) $("cekAdminInput").value = ""
  if ($("cekDocInput")) $("cekDocInput").value = ""
  if ($("cekTableBody")) $("cekTableBody").innerHTML = ""
  if ($("cekUnikTableBody")) $("cekUnikTableBody").innerHTML = ""
  $("cekStats") && ($("cekStats").innerHTML = "")
  $("cekResultCard")?.classList.add("hidden")
  showMessage("cekMessage", "Data dibersihkan.", "success")
}

/* Fallback global biar inline onclick jalan */
window.cekProses = cekProses
window.cekCopy = cekCopy
window.cekClear = cekClear
