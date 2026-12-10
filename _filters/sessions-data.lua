-- Embeds agenda/sessions.yml as JSON in every page, so the small script in
-- assets/sessions.html can show the next session on course cards and pages
-- and split the agenda into upcoming and past without a rebuild.
local json = quarto.json

local function load_sessions()
  local path = pandoc.path.join({ quarto.project.directory, "agenda", "sessions.yml" })
  local f = io.open(path, "r")
  if not f then return {} end
  local text = f:read("a")
  f:close()
  local meta = pandoc.read("---\nsessions:\n" .. text:gsub("([^\n]*)", "  %1") .. "\n---\n", "markdown").meta
  local out = {}
  for _, s in ipairs(meta.sessions or {}) do
    local item = {}
    for k, v in pairs(s) do item[k] = pandoc.utils.stringify(v) end
    table.insert(out, item)
  end
  return out
end

local cache = nil

function Pandoc(doc)
  if not quarto.doc.is_format("html") then return doc end
  cache = cache or load_sessions()
  local payload = json.encode(cache):gsub("</", "<\\/")
  table.insert(doc.blocks, pandoc.RawBlock("html",
    '<script type="application/json" id="rsm-sessions">' .. payload .. '</script>'))
  return doc
end
