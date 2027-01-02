/**
 * Development work by David Lane
 */
/**
 * Genealogy source file.
 * Author: Levi Lane.
 */
/**
 * Curated historical blurbs keyed by normalized occupation.job (lowercase).
 * New England / colonial–early republic framing where it fits the Lane record.
 */
const JOB_CONTEXT = {
  farmer:
    'In colonial and early American New England, “farmer” usually meant a household that worked arable land, pasture, and woodland for subsistence and market surplus. Families often combined crop rotation, livestock, and barter with local mills and trades. It was the most common recorded occupation in rural Lane lines and anchors much of the tree’s economic life.',
  husbandman:
    'Historically, “husbandman” denoted a small landholder or tenant who cultivated the soil—often with less status or acreage than a “yeoman” in older English usage. In New England records the term sometimes overlaps with farmer; both point to an agrarian household economy.',
  deacon:
    'Congregational and other Protestant churches elected deacons to assist the ministry—care of communion, charity, and church order. Holding the office signaled standing in the meetinghouse community and often went with literacy, respectability, and local leadership.',
  teacher:
    'District schools and private academies relied on men and women who taught reading, arithmetic, and sometimes Latin or surveying. Teaching could be seasonal or a step toward other professions; in the Lane data it appears often alongside farming and church roles.',
  carpenter:
    'Carpenters framed houses, barns, bridges, and meetinghouses—essential as towns spread. The trade combined hewing, joinery, and often onsite problem-solving; many carpenters also farmed part of the year.',
  shoemaker:
    'Cordwainers made and repaired footwear for households that rarely bought ready-made shoes. Shops were small; work could be urban or village-based and was easy to combine with tanning in family economies.',
  merchant:
    'Merchants bought and sold dry goods, lumber, West Indies imports, or local produce—linking farms to ports and credit networks. Success depended on trust, ledger discipline, and sometimes kin partnerships across towns.',
  tanner:
    'Tanners converted hides to leather using bark and lime—noisy, smelly, and often regulated to town edges. Leather fed shoemakers, saddlers, and harness makers; the trade paired naturally with small-scale shoemaking.',
  blacksmith:
    'Smiths forged iron into tools, hardware, nails, and repairs for agriculture and building. A village smith was a fixed point of maintenance; heavier work overlapped with wheelwrighting and farriery where horses mattered.',
  selectman:
    'New England towns elected selectmen yearly to administer roads, poor relief, warnings-out, and militia support—core local government before larger bureaucracies. Service marked community trust and time away from one’s trade.',
  clerk:
    'Clerks kept town, church, or business records—copying deeds, inventories, and meeting minutes. The title could mean a municipal officer, a shop clerk, or a trained scribe; literacy and neat hand were the real tools.',
  lawyer:
    'Country lawyers handled deeds, debt, probate, and occasional litigation as courts rode circuits. Reputation and connections mattered as much as statutes; many lawyers also held political or militia posts.',
  mason:
    'Masons laid stone and brick for chimneys, foundations, bridges, and public buildings. Seasonal frost and local stone shaped the work; masons often coordinated with carpenters on frames and roofs.',
  joiner:
    'Joiners specialized in interior woodwork—doors, window sash, stairs, and paneling—finer than rough framing. Their work dressed houses after the shell stood, overlapping with cabinetmaking in smaller places.',
  minister:
    'Ministers led worship, preached, catechized, and mediated community disputes. A settled minister could hold great moral authority; compensation mixed salary, firewood, and land grants depending on the parish.',
  physician:
    'Physicians in the long eighteenth and nineteenth centuries blended apprenticeship, humoral ideas, and emerging science. House calls, bleeding, and botanical remedies were common; many also served as town officers or veterans.',
  surveyor:
    'Surveyors laid out lots, roads, and disputed boundaries using chains and compasses—critical as settlement pushed into new townships. Mathematical skill tied surveying to teaching, engineering, and public office.',
  miller:
    'Millers ran gristmills and sawmills, converting grain to flour and logs to boards for the local economy. Toll in kind (a share of grain) was typical; mill sites on streams were social and political hubs.',
  tailor:
    'Tailors cut and sewed coats, breeches, and gowns—often in shops or by itinerant work. Cloth might be customer-supplied; fittings tied tailors to seasonal fairs and military contracts in wartime.',
  cooper:
    'Coopers built staves and hoops for barrels, casks, and buckets—essential for shipping salt fish, cider, and grain. Demand rose wherever commerce and farms met warehouses and wharves.',
  wheelwright:
    'Wheelwrights built and repaired wheels, hubs, and sometimes wagons—pairing woodworking with iron tires set by heat. They supported farming haulage and stage traffic as roads improved.',
  'professional soldier':
    'A “professional soldier” in older records often meant long-service regulars or officers who identified military pay and campaigns as a career, distinct from short militia turns. Context in the Lane book may tie to colonial garrisons or later standing forces.',
  soldier:
    'Generic “soldier” tags usually reflect wartime enlistment or muster rolls without a fuller trade line. Militia, provincial, and continental service all appear in New England lineages; pair with military notes in the person record when present.',
  gentleman:
    '“Gentleman” in deeds and genealogies sometimes meant a man of independent means or genteel status rather than a craft label—use cautiously as a job title. It may reflect style of address as much as daily work.',
  housewife:
    '“Housewife” as an occupation label is rare in older imports; when it appears it usually signals unpaid domestic labor—textiles, food preservation, childcare, and farm work—that structured household survival alongside men’s recorded trades.',
  sexton:
    'Sextons cared for the churchyard—digging graves, maintaining the burying ground, and sometimes ringing bells. The office sat between manual labor and parish dignity, often held for many years.'
};

const FALLBACK_CONTEXT =
  'Recorded in the Lane genealogy import; add curated context later.';

const STREAM_PALETTE = [
  '#d4a359', // warm brass
  '#4e9ec9', // harbor teal-blue
  '#c96f53', // terracotta
  '#63a683', // sage emerald
  '#9c7bd1', // muted amethyst
  '#e0c46c', // lantern gold
  '#5683b8', // slate cobalt
  '#d17c9f', // dusty rose
  '#4ab0a8', // seafoam
  '#b5835a', // cedar
  '#8499b1', // pewter blue
  '#b86d78', // vintage burgundy
];
const OTHER_COLOR = '#526075';

const ERA_MARKERS = [
  { year: 1675, label: "King Philip's War" },
  { year: 1776, label: 'Revolution' },
  { year: 1812, label: 'War of 1812' },
  { year: 1861, label: 'Civil War' },
];

let occupations = [];
let familyNodes = [];
let familyDataError = '';
let activeJobKey = '';

let vizMode = 'economy'; // 'economy' | 'names'
let activeNameKey = '';
let hoveredSeriesKey = '';
let currentStreamData = null;
let currentColorByKey = new Map();
let resizeTimer = null;

function memorialWallUrl(personId) {
  const id = personId != null ? String(personId).trim() : '';
  if (!id) return '/family/lane-memorial-wall.html';
  return `/family/lane-memorial-wall.html?personId=${encodeURIComponent(id)}`;
}

function findPersonById(personId) {
  const target = String(personId);
  const occ = occupations.find((o) => o.jobKey === activeJobKey);
  if (occ && Array.isArray(occ.people)) {
    const found = occ.people.find((p) => String(p.id) === target);
    if (found) return found;
  }
  for (let i = 0; i < occupations.length; i += 1) {
    const found = (occupations[i].people || []).find((p) => String(p.id) === target);
    if (found) return found;
  }
  if (Array.isArray(familyNodes)) {
    return familyNodes.find((p) => String(p.id) === target) || null;
  }
  return null;
}

function openOccPersonModal(personId) {
  const p = findPersonById(personId);
  if (!p) return;
  const titleEl = document.getElementById('occPersonModalTitle');
  const yearsEl = document.getElementById('occPersonModalYears');
  const wallBtn = document.getElementById('occPersonModalWallBtn');
  if (titleEl) titleEl.textContent = p.name || 'Person';
  if (yearsEl) {
    yearsEl.textContent = `${p.birthYear != null && p.birthYear !== '' ? p.birthYear : '?'} – ${
      p.deathYear != null && p.deathYear !== '' ? p.deathYear : '?'
    }`;
  }
  if (wallBtn) {
    wallBtn.href = memorialWallUrl(p.id);
  }
  const occModal = document.getElementById('occPersonModal');
  if (occModal && typeof bootstrap !== 'undefined' && bootstrap.Modal) {
    bootstrap.Modal.getOrCreateInstance(occModal).show();
  }
}

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed ${url}: ${res.status}`);
  return res.json();
}

function contextFor(jobKey) {
  const text = JOB_CONTEXT[jobKey];
  return text || FALLBACK_CONTEXT;
}

function renderMeta(summary) {
  const el = document.getElementById('occMeta');
  if (!el) return;
  const distinct = summary.totalDistinctJobs ?? occupations.length;
  const tags = summary.totalJobTags ?? '—';
  el.textContent = `${distinct} distinct occupation labels • ${tags} total job tags in records`;
}

function renderJobList() {
  const host = document.getElementById('occJobList');
  if (!host) return;
  host.innerHTML = occupations
    .map(
      (o) => `
      <button type="button" class="occ-job-btn ${o.jobKey === activeJobKey ? 'active' : ''}" data-job-key="${esc(o.jobKey)}">
        <span>${esc(o.jobLabel)}</span>
        <span class="occ-count">${esc(o.count)}</span>
      </button>`
    )
    .join('');

  host.querySelectorAll('.occ-job-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeJobKey = btn.dataset.jobKey;
      renderJobList();
      renderDetail();
      if (vizMode === 'economy') {
        syncLayerHighlight();
      }
    });
  });
}

function renderPersonRows(container, people) {
  if (!container) return;
  container.innerHTML = (people || [])
    .map((p) => {
      const pid = p.id != null ? String(p.id) : '';
      const wallHref = memorialWallUrl(pid);
      const safeIdAttr = esc(pid);
      return `
      <div class="occ-person-row">
        <div class="occ-person-name-cell">
          <button type="button" class="occ-person-name-btn btn btn-link p-0 text-left" data-person-id="${safeIdAttr}">
            ${esc(p.name || 'Unknown')}
          </button>
        </div>
        <span class="occ-person-years">${esc(p.birthYear || '?')} – ${esc(p.deathYear || '?')}</span>
        <div class="occ-person-actions">
          <a class="btn btn-sm btn-outline-info occ-wall-link" href="${esc(wallHref)}" title="Memorial wall profile">
            <i class="bi bi-heart" aria-hidden="true"></i> Wall
          </a>
        </div>
      </div>`;
    })
    .join('');

  container.querySelectorAll('.occ-person-name-btn[data-person-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-person-id');
      if (id) openOccPersonModal(id);
    });
  });
}

function renderDetail() {
  const occ = occupations.find((o) => o.jobKey === activeJobKey);
  const titleEl = document.getElementById('occDetailTitle');
  const countEl = document.getElementById('occDetailCount');
  const ctxEl = document.getElementById('occDetailContext');
  const peopleEl = document.getElementById('occPeople');

  if (!occ) {
    if (titleEl) titleEl.textContent = 'No selection';
    if (countEl) countEl.textContent = '';
    if (ctxEl) ctxEl.textContent = '';
    if (peopleEl) peopleEl.innerHTML = '';
    return;
  }

  if (titleEl) titleEl.textContent = occ.jobLabel;
  if (countEl) countEl.textContent = `${occ.count} people`;
  if (ctxEl) ctxEl.textContent = contextFor(occ.jobKey);
  renderPersonRows(peopleEl, occ.people || []);
}

function getSelectedSeriesKey() {
  return vizMode === 'economy' ? activeJobKey : activeNameKey;
}

function syncLayerHighlight() {
  const focusKey = hoveredSeriesKey || getSelectedSeriesKey();
  const hasMatch = Boolean(focusKey && currentStreamData?.keys?.includes(focusKey));

  document.querySelectorAll('#occStreamSvg .occ-stream-layer').forEach((el) => {
    const key = el.getAttribute('data-series-key');
    const isActive = hasMatch && key === focusKey;
    const isDimmed = hasMatch && key !== focusKey;
    el.classList.toggle('is-active', isActive);
    el.classList.toggle('is-dimmed', isDimmed);
  });

  document.querySelectorAll('#occStreamLegend .occ-legend-chip').forEach((el) => {
    const key = el.getAttribute('data-series-key');
    const isActive = hasMatch && key === focusKey;
    const isDimmed = hasMatch && key !== focusKey;
    el.classList.toggle('is-active', isActive);
    el.classList.toggle('is-dimmed', isDimmed);
  });
}

function renderNameDrilldown() {
  const panel = document.getElementById('occNameDrilldown');
  const titleEl = document.getElementById('occNameDrillTitle');
  const metaEl = document.getElementById('occNameDrillMeta');
  const peopleEl = document.getElementById('occNameDrillPeople');
  if (!panel) return;

  if (vizMode !== 'names' || !activeNameKey || !currentStreamData?.peopleByKey?.[activeNameKey]) {
    panel.hidden = true;
    return;
  }

  const label = currentStreamData.labels[activeNameKey] || activeNameKey;
  const total = currentStreamData.totals[activeNameKey] || 0;
  const peak = currentStreamData.peakDecadeByKey[activeNameKey];
  const people = currentStreamData.peopleByKey[activeNameKey];

  if (titleEl) titleEl.textContent = `Given name: ${label}`;
  if (metaEl) {
    metaEl.textContent = `${total} dated people${peak ? ` · peak ${peak}s` : ''}`;
  }
  renderPersonRows(peopleEl, people);
  panel.hidden = false;
}

function handleSeriesSelect(key) {
  if (!key || key === '__other__') return;
  if (vizMode === 'economy') {
    activeJobKey = key;
    renderJobList();
    renderDetail();
    const escapedKey =
      typeof CSS !== 'undefined' && typeof CSS.escape === 'function' ? CSS.escape(key) : key;
    const activeBtn = document.querySelector(`#occJobList .occ-job-btn[data-job-key="${escapedKey}"]`);
    if (activeBtn) {
      activeBtn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  } else {
    activeNameKey = activeNameKey === key ? '' : key;
    renderNameDrilldown();
  }
  syncLayerHighlight();
}

function showStreamFallback(msg) {
  const svgEl = document.getElementById('occStreamSvg');
  const fallbackEl = document.getElementById('occStreamFallback');
  const legendEl = document.getElementById('occStreamLegend');
  const tooltipEl = document.getElementById('occStreamTooltip');
  if (svgEl) svgEl.style.display = 'none';
  if (tooltipEl) tooltipEl.hidden = true;
  if (legendEl) legendEl.innerHTML = '';
  if (fallbackEl) {
    fallbackEl.textContent = msg;
    fallbackEl.hidden = false;
  }
}

function renderStreamLegend(data) {
  const host = document.getElementById('occStreamLegend');
  if (!host) return;
  host.innerHTML = data.keys
    .map((key) => {
      const color = currentColorByKey.get(key) || OTHER_COLOR;
      const label = data.labels[key] || key;
      const total = data.totals[key] || 0;
      const disabledTitle = key === '__other__' ? ' title="Grouped remaining items"' : '';
      return `
        <button type="button" class="occ-legend-chip" role="listitem" data-series-key="${esc(key)}"${disabledTitle}>
          <span class="occ-legend-swatch" style="background:${esc(color)}"></span>
          <span>${esc(label)}</span>
          <span class="occ-legend-count">${esc(total)}</span>
        </button>`;
    })
    .join('');

  host.querySelectorAll('.occ-legend-chip').forEach((chip) => {
    const key = chip.getAttribute('data-series-key');
    chip.addEventListener('mouseenter', () => {
      hoveredSeriesKey = key || '';
      syncLayerHighlight();
    });
    chip.addEventListener('mouseleave', () => {
      hoveredSeriesKey = '';
      syncLayerHighlight();
    });
    chip.addEventListener('click', () => handleSeriesSelect(key));
  });
}

function renderStreamgraph() {
  const utils = window.LaneStreamgraphUtils;
  const stage = document.getElementById('occStreamStage');
  const svgEl = document.getElementById('occStreamSvg');
  const fallbackEl = document.getElementById('occStreamFallback');
  const tooltipEl = document.getElementById('occStreamTooltip');
  const metaEl = document.getElementById('occVizMeta');
  if (!stage || !svgEl || !utils) return;

  if (typeof d3 === 'undefined') {
    showStreamFallback(
      'D3 visualization library could not be loaded (offline or blocked). The Occupation Directory below remains fully interactive.'
    );
    return;
  }

  if (vizMode === 'names' && !familyNodes.length) {
    showStreamFallback(
      familyDataError
        ? `Could not load given-name dataset: ${familyDataError}`
        : 'Loading family tree records for given-name waves…'
    );
    return;
  }

  const layout = document.getElementById('occVizLayout')?.value || 'stream';
  const topN = Number(document.getElementById('occVizTopN')?.value || 10);
  const includeFarmer = Boolean(document.getElementById('occVizIncludeFarmer')?.checked);
  const includeOther = Boolean(document.getElementById('occVizIncludeOther')?.checked);
  const gender = document.getElementById('occVizGender')?.value || 'all';

  const data =
    vizMode === 'economy'
      ? utils.buildOccupationStreamData(occupations, { topN, includeFarmer, includeOther })
      : utils.buildGivenNameStreamData(familyNodes, { topN, gender, includeOther: false });

  currentStreamData = data;
  currentColorByKey = new Map();
  let paletteIdx = 0;
  data.keys.forEach((key) => {
    if (key === '__other__') {
      currentColorByKey.set(key, OTHER_COLOR);
    } else {
      currentColorByKey.set(key, STREAM_PALETTE[paletteIdx % STREAM_PALETTE.length]);
      paletteIdx += 1;
    }
  });

  if (metaEl) {
    if (vizMode === 'economy') {
      metaEl.textContent = `${data.totalDatedRecords} dated tags (${data.undatedCount} undated)`;
    } else {
      metaEl.textContent = `${data.totalDatedRecords} dated people`;
    }
  }

  if (!data.decades.length || !data.keys.length) {
    showStreamFallback('No dated records match the current filters.');
    renderNameDrilldown();
    return;
  }

  if (fallbackEl) fallbackEl.hidden = true;
  svgEl.style.display = 'block';

  const width = Math.max(640, Math.round(stage.clientWidth - 8) || 960);
  const height = width < 760 ? 300 : 380;
  const margin = { top: 28, right: 20, bottom: 34, left: layout === 'share' ? 44 : 36 };
  const innerW = Math.max(120, width - margin.left - margin.right);
  const innerH = Math.max(120, height - margin.top - margin.bottom);

  const svg = d3.select(svgEl);
  svg.selectAll('*').remove();
  svg.attr('viewBox', `0 0 ${width} ${height}`);

  const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

  const stack = d3.stack().keys(data.keys);
  if (layout === 'stream') {
    stack.offset(d3.stackOffsetWiggle).order(d3.stackOrderInsideOut);
  } else if (layout === 'share') {
    stack.offset(d3.stackOffsetExpand).order(d3.stackOrderNone);
  } else {
    stack.offset(d3.stackOffsetNone).order(d3.stackOrderNone);
  }

  const series = stack(data.rows);
  const minDec = data.decades[0];
  const maxDec = data.decades[data.decades.length - 1];

  const x = d3.scaleLinear().domain([minDec, maxDec]).range([0, innerW]);
  const yMin = d3.min(series, (layer) => d3.min(layer, (d) => d[0])) ?? 0;
  const yMax = d3.max(series, (layer) => d3.max(layer, (d) => d[1])) ?? 1;
  const y = d3.scaleLinear().domain([yMin, yMax === yMin ? yMin + 1 : yMax]).nice(4).range([innerH, 0]);

  const area = d3
    .area()
    .x((d) => x(d.data.decade))
    .y0((d) => y(d[0]))
    .y1((d) => y(d[1]))
    .curve(d3.curveMonotoneX);

  // Era reference markers
  ERA_MARKERS.forEach((era) => {
    if (era.year < minDec || era.year > maxDec) return;
    const ex = x(era.year);
    g.append('line')
      .attr('class', 'occ-era-line')
      .attr('x1', ex)
      .attr('x2', ex)
      .attr('y1', 0)
      .attr('y2', innerH);
    g.append('text')
      .attr('class', 'occ-era-label')
      .attr('x', ex + 3)
      .attr('y', -8)
      .text(era.label);
  });

  // Stream layers
  const layersG = g.append('g');
  layersG
    .selectAll('path')
    .data(series)
    .join('path')
    .attr('class', 'occ-stream-layer')
    .attr('data-series-key', (d) => d.key)
    .attr('fill', (d) => currentColorByKey.get(d.key) || OTHER_COLOR)
    .attr('fill-opacity', 0.88)
    .attr('d', area)
    .on('mouseenter', function (_event, d) {
      hoveredSeriesKey = d.key;
      syncLayerHighlight();
    })
    .on('mousemove', function (event, d) {
      hoveredSeriesKey = d.key;
      showTooltip(event, d.key);
    })
    .on('mouseleave', () => {
      hoveredSeriesKey = '';
      syncLayerHighlight();
      crosshair.style('opacity', 0);
      if (tooltipEl) tooltipEl.hidden = true;
    })
    .on('click', (_event, d) => handleSeriesSelect(d.key));

  // Axes
  const xTickStep = data.decades.length > 18 ? 40 : 20;
  const xTicks = data.decades.filter((d) => d % xTickStep === 0);
  g.append('g')
    .attr('class', 'occ-axis')
    .attr('transform', `translate(0,${innerH})`)
    .call(d3.axisBottom(x).tickValues(xTicks).tickFormat((d) => `${d}s`));

  if (layout === 'share') {
    g.append('g')
      .attr('class', 'occ-axis')
      .call(d3.axisLeft(y).ticks(4).tickFormat(d3.format('.0%')));
  } else if (layout === 'stacked') {
    g.append('g').attr('class', 'occ-axis').call(d3.axisLeft(y).ticks(4));
  }

  const crosshair = g
    .append('line')
    .attr('class', 'occ-crosshair')
    .attr('y1', 0)
    .attr('y2', innerH)
    .style('opacity', 0);

  function showTooltip(event, key) {
    if (!tooltipEl) return;
    const [mx] = d3.pointer(event, g.node());
    const rawYear = x.invert(mx);
    const nearestDec = data.decades.reduce((best, dec) =>
      Math.abs(dec - rawYear) < Math.abs(best - rawYear) ? dec : best
    );
    const row = data.rows.find((r) => r.decade === nearestDec) || {};
    const decadeTotal = data.keys.reduce((sum, k) => sum + (row[k] || 0), 0);
    const val = row[key] || 0;
    const pct = decadeTotal > 0 ? Math.round((val / decadeTotal) * 100) : 0;
    const peak = data.peakDecadeByKey[key];
    const color = currentColorByKey.get(key) || OTHER_COLOR;

    const top3 = data.keys
      .map((k) => ({ k, v: row[k] || 0 }))
      .filter((e) => e.v > 0)
      .sort((a, b) => b.v - a.v)
      .slice(0, 3);

    crosshair.attr('x1', x(nearestDec)).attr('x2', x(nearestDec)).style('opacity', 1);

    tooltipEl.innerHTML =
      `<div class="occ-tt-head">${esc(nearestDec)}s · ${esc(decadeTotal)} total</div>` +
      `<div class="occ-tt-row mb-1"><span><span class="occ-tt-swatch" style="background:${esc(color)}"></span><strong>${esc(data.labels[key] || key)}</strong></span><span>${esc(val)} (${esc(pct)}%)</span></div>` +
      (peak ? `<div class="small text-muted mb-1">Peak decade: ${esc(peak)}s · Total: ${esc(data.totals[key] || 0)}</div>` : '') +
      (top3.length
        ? `<div class="small text-muted mt-1">Top in ${esc(nearestDec)}s:</div>` +
          top3
            .map(
              (e) =>
                `<div class="occ-tt-row small"><span><span class="occ-tt-swatch" style="background:${esc(currentColorByKey.get(e.k) || OTHER_COLOR)}"></span>${esc(data.labels[e.k] || e.k)}</span><span>${esc(e.v)}</span></div>`
            )
            .join('')
        : '');

    const stageRect = stage.getBoundingClientRect();
    const relX = event.clientX - stageRect.left;
    const relY = event.clientY - stageRect.top;
    const ttWidth = 230;
    const left = relX + ttWidth + 24 > stageRect.width ? Math.max(8, relX - ttWidth - 14) : Math.max(8, relX + 16);
    const top = Math.max(8, Math.min(stageRect.height - 140, relY - 12));
    tooltipEl.style.left = `${left}px`;
    tooltipEl.style.top = `${top}px`;
    tooltipEl.hidden = false;
  }

  renderStreamLegend(data);
  syncLayerHighlight();
  renderNameDrilldown();
}

function bindVizControls() {
  const econTab = document.getElementById('occVizTabEconomy');
  const namesTab = document.getElementById('occVizTabNames');
  const econCtrls = document.getElementById('occVizEconomyControls');
  const nameCtrls = document.getElementById('occVizNameControls');

  function setMode(nextMode) {
    vizMode = nextMode;
    hoveredSeriesKey = '';
    if (econTab) {
      econTab.classList.toggle('active', vizMode === 'economy');
      econTab.setAttribute('aria-selected', String(vizMode === 'economy'));
    }
    if (namesTab) {
      namesTab.classList.toggle('active', vizMode === 'names');
      namesTab.setAttribute('aria-selected', String(vizMode === 'names'));
    }
    if (econCtrls) econCtrls.hidden = vizMode !== 'economy';
    if (nameCtrls) nameCtrls.hidden = vizMode !== 'names';
    renderStreamgraph();
  }

  econTab?.addEventListener('click', () => setMode('economy'));
  namesTab?.addEventListener('click', () => setMode('names'));

  ['occVizLayout', 'occVizTopN', 'occVizIncludeFarmer', 'occVizIncludeOther', 'occVizGender'].forEach((id) => {
    document.getElementById(id)?.addEventListener('change', () => renderStreamgraph());
  });

  document.getElementById('occNameDrillClose')?.addEventListener('click', () => {
    activeNameKey = '';
    renderNameDrilldown();
    syncLayerHighlight();
  });

  const stage = document.getElementById('occStreamStage');
  if (stage && typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => renderStreamgraph(), 120);
    });
    ro.observe(stage);
  } else {
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => renderStreamgraph(), 150);
    });
  }
}

async function boot() {
  bindVizControls();
  const [summary, familyResult] = await Promise.all([
    getJson('/api/genealogy/occupations'),
    getJson('/api/genealogy/data').catch((err) => {
      familyDataError = err?.message || String(err);
      return null;
    }),
  ]);
  occupations = summary.occupations || [];
  if (!occupations.length) throw new Error('No occupation data returned');
  if (familyResult && familyResult.data && Array.isArray(familyResult.data.nodes)) {
    familyNodes = familyResult.data.nodes;
  }
  activeJobKey = occupations[0].jobKey;
  renderMeta(summary);
  renderJobList();
  renderDetail();
  renderStreamgraph();
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    await boot();
  } catch (error) {
    console.error(error);
    const err = document.getElementById('occError');
    if (err)
      err.textContent = `Occupations page failed to load: ${error.message}. Verify GET /api/genealogy/occupations.`;
  }
});
