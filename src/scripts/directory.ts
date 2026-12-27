const search = document.querySelector<HTMLInputElement>("#search-input")!
const count = document.querySelector<HTMLElement>("#results-count")!
const label = document.querySelector<HTMLElement>("#results-label")!
const plural = label.textContent
const empty = document.querySelector<HTMLElement>("#empty-state")!
const filters = document.querySelectorAll<HTMLButtonElement>("[data-access-filter]")
const categories = document.querySelector<HTMLElement>(".category-sidebar")!
const active = categories.querySelector<HTMLElement>('[aria-current="page"]')!

function closeCategories() {
  if (categories.popover && categories.matches(":popover-open")) categories.hidePopover()
}

// Keep the current link visible in both the sidebar and the compact category picker.
function revealCategory() {
  if (categories.scrollWidth > categories.clientWidth) {
    categories.scrollLeft = active.offsetLeft - (categories.clientWidth - active.offsetWidth) / 2
  } else if (categories.scrollHeight > categories.clientHeight) {
    categories.scrollTop = active.offsetTop - (categories.clientHeight - active.offsetHeight) / 2
  }
}

categories.addEventListener("toggle", revealCategory)
categories.addEventListener("click", (event) => {
  if ((event.target as Element).closest("a")) closeCategories()
})
window.matchMedia("(max-width: 820px)").addEventListener("change", closeCategories)
revealCategory()

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
}

function indexCards() {
  return Array.from(document.querySelectorAll<HTMLElement>(".resource-card"), (card) => {
    const name = card.querySelector("h3")!.textContent
    const copy = Array.from(card.querySelectorAll("p"), (p) => p.textContent).join(" ")
    return {
      card,
      access: card.dataset.access,
      name: normalize(name).replaceAll(" ", ""),
      text: normalize([name, copy, card.dataset.search].join(" ")),
    }
  })
}

let cards: ReturnType<typeof indexCards> | undefined
let filter = "all"

function applyFilters() {
  const query = normalize(search.value)
  const compact = query.replaceAll(" ", "")
  let visible = 0

  cards ??= indexCards()
  for (const { card, access, name, text } of cards) {
    const allowed = filter === "all" || access === filter || (filter === "no-card" && access === "no-signup")
    const show = allowed && (!query || name.includes(compact) || text.includes(query))
    if (card.hidden === show) card.hidden = !show
    if (show) visible++
  }

  count.textContent = String(visible)
  label.textContent = visible === 1 ? (document.documentElement.lang === "es" ? "resultado" : "result") : plural
  empty.hidden = visible !== 0
}

function setFilter(value: string) {
  filter = value
  for (const button of filters) {
    button.setAttribute("aria-pressed", String(button.dataset.accessFilter === filter))
  }
  applyFilters()
}

for (const button of filters) {
  button.addEventListener("click", () => {
    const value = button.dataset.accessFilter!
    setFilter(filter === value ? "all" : value)
  })
}

search.addEventListener("input", applyFilters)
document.querySelector("#reset-filters")!.addEventListener("click", () => {
  search.value = ""
  setFilter("all")
  search.focus()
})

document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return
  if (event.key === "/" && document.activeElement !== search) {
    event.preventDefault()
    closeCategories()
    search.focus()
  }
  if (event.key === "Escape" && document.activeElement === search) {
    event.preventDefault()
    search.value = ""
    applyFilters()
    search.blur()
  }
})

// Also restore the selection when the browser evicts the page from its back/forward cache.
window.addEventListener("pagehide", () => {
  history.replaceState({ query: search.value, filter }, "")
})
window.addEventListener("pageshow", ({ persisted }) => {
  if (persisted) return
  if (history.state?.query != null) search.value = history.state.query
  if (search.value || history.state?.filter) setFilter(history.state?.filter ?? "all")
})
