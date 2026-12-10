-- Adds a fact box (status, level, format, partners, next session) to the top
-- of any page whose front matter has `course-id`.
local function str(v)
  if v == nil then return nil end
  if pandoc.utils.type(v) == "List" then
    local parts = {}
    for _, item in ipairs(v) do table.insert(parts, pandoc.utils.stringify(item)) end
    return table.concat(parts, ", ")
  end
  local s = pandoc.utils.stringify(v)
  if s == "" then return nil end
  return s
end

local function esc(s)
  return (s:gsub("&", "&amp;"):gsub("<", "&lt;"):gsub(">", "&gt;"))
end

function Pandoc(doc)
  local m = doc.meta
  if not m["course-id"] then return doc end
  local id = pandoc.utils.stringify(m["course-id"])
  local rows = {
    { "Status", str(m.status) },
    { "Level", str(m.level) },
    { "Format", str(m["course-format"]) },
    { "Partners", str(m.partners) },
  }
  local html = { '<dl class="course-facts">' }
  for _, r in ipairs(rows) do
    if r[2] then
      table.insert(html, '<div><dt>' .. r[1] .. '</dt><dd>' .. esc(r[2]) .. '</dd></div>')
    end
  end
  if str(m["course-format"]) == "Self-guided" then
    table.insert(html, '<div><dt>Next session</dt><dd>Start any time</dd></div>')
  else
    table.insert(html, '<div><dt>Next session</dt><dd><a href="/agenda/"><span class="next-session" data-course="'
      .. esc(id) .. '" data-empty="To be announced">To be announced</span></a></dd></div>')
  end
  table.insert(html, '</dl>')
  table.insert(doc.blocks, 1, pandoc.RawBlock("html", table.concat(html, "")))
  return doc
end
