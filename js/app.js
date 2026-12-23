// --- App State ---
const state = {
  currency: 'MYR', // MYR or USD (rate: 1 USD ≈ 4.3 MYR)
  storeId: 'lotuss',
  adults: 2,
  kids: 0,
  kidFriendly: false,
  meals: ['Breakfast', 'Lunch', 'Dinner'],
  days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  appliances: ['Stove', 'Oven', 'Microwave', 'Air Fryer', 'Toaster', 'Blender', 'Rice Cooker'],
  diets: ['Balanced'],
  vibes: ['Quick & Easy', 'Budget Saver'],
  calorieEnabled: false,
  calorieTarget: 2000,
  allergies: [],
  dislikes: [],
  pantry: ['Rice', 'Garlic', 'Soy Sauce'],
  budget: 200, // in current currency
  plan: [], // [{ day, type, recipeId }]
  checkedItems: {} // { itemName: true }
};

// --- Currency Helper ---
function fmt(myrAmount) {
  if (state.currency === 'USD') {
    return '$' + (myrAmount / 4.3).toFixed(2);
  }
  return 'RM ' + myrAmount.toFixed(2);
}

function getBudgetInMYR() {
  return state.currency === 'USD' ? state.budget * 4.3 : state.budget;
}

function setCurrency(curr) {
  if (state.currency === curr) return;
  if (curr === 'USD') {
    state.budget = Math.round(state.budget / 4.3);
  } else {
    state.budget = Math.round(state.budget * 4.3);
  }
  state.currency = curr;

  // Update toggle buttons
  const activeCls = 'px-2.5 py-1 rounded-md bg-white shadow-sm text-emerald-700 transition';
  const inactiveCls = 'px-2.5 py-1 rounded-md text-slate-500 transition';
  document.getElementById('curr-myr-desk').className = curr === 'MYR' ? activeCls : inactiveCls;
  document.getElementById('curr-usd-desk').className = curr === 'USD' ? activeCls : inactiveCls;
  document.getElementById('curr-myr-mob').className = curr === 'MYR' ? activeCls : inactiveCls;
  document.getElementById('curr-usd-mob').className = curr === 'USD' ? activeCls : inactiveCls;

  // Update budget slider labels
  const sym = curr === 'USD' ? '$' : 'RM';
  document.getElementById('budget-symbol').textContent = sym;
  const slider = document.getElementById('budget-slider');
  slider.min = curr === 'USD' ? 20 : 50;
  slider.max = curr === 'USD' ? 250 : 600;
  slider.step = curr === 'USD' ? 5 : 10;
  slider.value = Math.min(slider.max, Math.max(slider.min, state.budget));
  document.getElementById('budget-input').value = state.budget;
  document.getElementById('budget-min-label').textContent = sym + ' ' + slider.min;
  document.getElementById('budget-mid-label').textContent = sym + ' ' + Math.round((+slider.min + +slider.max) / 2);
  document.getElementById('budget-max-label').textContent = sym + ' ' + slider.max;

  renderAll();
}

function getStore() {
  return SUPERMARKETS.find(s => s.id === state.storeId) || SUPERMARKETS[0];
}

function getMultiplier() {
  return (state.adults + state.kids * 0.6) * getStore().multiplier;
}

// --- UI Rendering: Wizard ---
function renderWizard() {
  // Drop planned meals that no longer match the restrictions
  const kept = state.plan.filter(s => getEligibleRecipes(s.type).some(r => r.id === s.recipeId));
  if (kept.length !== state.plan.length) {
    state.plan = kept;
    updateHeaderStatus();
    renderPlan();
    renderGroceryList();
  }

  // Stores
  const storeGrid = document.getElementById('store-grid');
  storeGrid.innerHTML = SUPERMARKETS.map(s => {
    const active = s.id === state.storeId;
    return `
      <button onclick="selectStore('${s.id}')" class="text-left p-3 rounded-xl border-2 transition ${active ? s.color + ' shadow-sm' : 'border-slate-200 bg-white hover:border-slate-300'}">
        <div class="flex items-center justify-between">
          <span class="font-bold text-sm">${s.name}</span>
          ${active ? '<i data-lucide="check-circle-2" class="w-4 h-4"></i>' : ''}
        </div>
        <p class="text-[11px] opacity-80 mt-0.5">${s.badge}</p>
        <p class="text-[10px] font-semibold mt-1 opacity-75">Index: ${Math.round(s.multiplier * 100)}%</p>
      </button>
    `;
  }).join('');

  // Counts
  document.getElementById('count-adults').textContent = state.adults;
  document.getElementById('count-kids').textContent = state.kids;

  // Chip groups
  renderChipGroup('meals-chips', MEAL_TYPES, 'meals');
  renderChipGroup('days-chips', DAYS, 'days');
  renderChipGroup('appliances-chips', APPLIANCES, 'appliances');
  renderChipGroup('diet-chips', DIETS, 'diets');
  renderChipGroup('vibe-chips', VIBES, 'vibes');
  renderChipGroup('allergy-chips', ALLERGIES, 'allergies');

  // Pantry quick add
  document.getElementById('pantry-quick').innerHTML = PANTRY_STAPLES.map(item => {
    const has = state.pantry.some(p => p.toLowerCase() === item.toLowerCase());
    return `<button onclick="togglePantryStaple('${item}')" class="px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${has ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-400'}">${has ? '✓ ' : '+ '}${item}</button>`;
  }).join('');

  // Custom tags
  renderTags('dislikes-tags', 'dislikes', 'bg-rose-50 text-rose-700 border-rose-200');
  renderTags('pantry-tags', 'pantry', 'bg-emerald-100 text-emerald-800 border-emerald-200');

  lucide.createIcons();
}

function renderChipGroup(elId, items, stateKey) {
  document.getElementById(elId).innerHTML = items.map(item => {
    const active = state[stateKey].includes(item);
    return `<button onclick="toggleArrayItem('${stateKey}', '${item}')" class="px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${active ? 'chip-active' : 'chip-inactive'}">${item}</button>`;
  }).join('');
}

function renderTags(elId, stateKey, colorCls) {
  const container = document.getElementById(elId);
  if (!state[stateKey].length) {
    container.innerHTML = `<span class="text-xs text-slate-400 italic">None added yet</span>`;
    return;
  }
  container.innerHTML = state[stateKey].map((tag, i) => `
    <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border ${colorCls}">
      ${escapeHtml(tag)}
      <button onclick="removeTag('${stateKey}', ${i})" class="hover:opacity-70">×</button>
    </span>
  `).join('');
}

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
}

// --- State Mutators ---
function selectStore(id) {
  state.storeId = id;
  renderAll();
}
function updateCount(key, delta) {
  const min = key === 'adults' ? 1 : 0;
  state[key] = Math.max(min, Math.min(12, state[key] + delta));
  renderAll();
}
function setBudget(val) {
  state.budget = Math.max(10, Number(val) || 0);
  document.getElementById('budget-input').value = state.budget;
  document.getElementById('budget-slider').value = state.budget;
  updateHeaderStatus();
  if (state.plan.length) renderPlan();
}
function toggleArrayItem(key, item) {
  const idx = state[key].indexOf(item);
  if (idx > -1) {
    if ((key === 'meals' || key === 'days') && state[key].length === 1) return; // keep at least 1
    state[key].splice(idx, 1);
  } else {
    state[key].push(item);
  }
  renderWizard();
}
function selectAllAppliances() {
  state.appliances = [...APPLIANCES];
  renderWizard();
}
function toggleCalories(on) {
  state.calorieEnabled = on;
  document.getElementById('calorie-slider-wrap').classList.toggle('hidden', !on);
}
function setCalorieTarget(val) {
  state.calorieTarget = Number(val);
  document.getElementById('calorie-val').textContent = state.calorieTarget.toLocaleString() + ' kcal / day';
}
function addTag(key, inputEl) {
  const val = inputEl.value.trim();
  if (!val) return;
  if (!state[key].some(x => x.toLowerCase() === val.toLowerCase())) {
    state[key].push(val);
  }
  inputEl.value = '';
  renderWizard();
}
function removeTag(key, idx) {
  state[key].splice(idx, 1);
  renderWizard();
}
function togglePantryStaple(item) {
  const idx = state.pantry.findIndex(p => p.toLowerCase() === item.toLowerCase());
  if (idx > -1) state.pantry.splice(idx, 1);
  else state.pantry.push(item);
  renderWizard();
  if (state.plan.length) renderGroceryList();
}

// --- Matching & Plan Generation ---
function isInPantry(ingName) {
  const lower = ingName.toLowerCase();
  return state.pantry.some(p => lower.includes(p.toLowerCase()) || p.toLowerCase().includes(lower));
}

function getRecipeCost(recipe) {
  const mult = getMultiplier();
  let buyCost = 0;
  let savedCost = 0;
  recipe.ingredients.forEach(ing => {
    const c = ing.cost * mult;
    if (isInPantry(ing.name)) savedCost += c;
    else buyCost += c;
  });
  return { buyCost, savedCost };
}

function getEligibleRecipes(type) {
  let pool = RECIPES.filter(r => r.type === type);

  // Filter appliances
  const byAppliance = pool.filter(r => state.appliances.includes(r.appliance));
  if (byAppliance.length) pool = byAppliance;

  // Allergies, dislikes and dietary restrictions are strict: never fall back
  const strict = ['Vegan', 'Vegetarian', 'Halal', 'Gluten-Free'];
  pool = pool.filter(r =>
    !r.allergies.some(a => state.allergies.includes(a)) &&
    !r.ingredients.some(i => state.dislikes.some(d => i.name.toLowerCase().includes(d.toLowerCase()))) &&
    state.diets.filter(d => strict.includes(d)).every(d => r.diets.includes(d))
  );

  // Score by diet, vibe, kid-friendly
  return pool.sort((a, b) => {
    let sa = 0, sb = 0;
    if (state.diets.some(d => a.diets.includes(d))) sa += 2;
    if (state.diets.some(d => b.diets.includes(d))) sb += 2;
    if (state.vibes.some(v => a.vibes.includes(v))) sa += 1;
    if (state.vibes.some(v => b.vibes.includes(v))) sb += 1;
    if (state.kidFriendly && a.kidFriendly) sa += 1;
    if (state.kidFriendly && b.kidFriendly) sb += 1;
    return sb - sa;
  });
}

function generatePlan() {
  switchView('loading');
  setTimeout(() => {
    state.plan = [];
    state.days.forEach((day, dIdx) => {
      state.meals.forEach((type, mIdx) => {
        const eligible = getEligibleRecipes(type);
        if (!eligible.length) return;
        const picked = eligible[(dIdx + mIdx) % eligible.length];
        state.plan.push({ day, type, recipeId: picked.id });
      });
    });
    state.checkedItems = {};
    renderAll();
    switchTab('plan');
    const missing = state.meals.filter(t => !getEligibleRecipes(t).length);
    showToast(missing.length
      ? 'No safe recipe for: ' + missing.join(', ') + '. Those meals were left out.'
      : 'Smart Meal Plan generated for ' + getStore().name + '!');
  }, 650);
}

function swapMeal(planIdx) {
  const slot = state.plan[planIdx];
  const eligible = getEligibleRecipes(slot.type);
  if (eligible.length <= 1) {
    showToast('Only 1 recipe matches your current filters.');
    return;
  }
  const curIdx = eligible.findIndex(r => r.id === slot.recipeId);
  const next = eligible[(curIdx + 1) % eligible.length];
  slot.recipeId = next.id;
  renderAll();
  showToast('Swapped to ' + next.name);
}

// --- Calculations ---
function getPlanTotals() {
  let totalCost = 0;
  let totalSavings = 0;
  let totalTime = 0;
  let totalCal = 0;
  state.plan.forEach(slot => {
    const r = RECIPES.find(x => x.id === slot.recipeId);
    if (!r) return;
    const { buyCost, savedCost } = getRecipeCost(r);
    totalCost += buyCost;
    totalSavings += savedCost;
    totalTime += r.time;
    totalCal += r.cal;
  });
  return {
    totalCost,
    totalSavings,
    avgTime: state.plan.length ? Math.round(totalTime / state.plan.length) : 0,
    avgDailyCal: state.days.length ? Math.round(totalCal / state.days.length) : 0
  };
}

function updateHeaderStatus() {
  const store = getStore();
  const { totalCost } = getPlanTotals();
  const budgetMYR = getBudgetInMYR();
  const pct = budgetMYR > 0 ? Math.min(100, Math.round((totalCost / budgetMYR) * 100)) : 0;

  document.getElementById('header-store').textContent = store.name;
  document.getElementById('header-budget-text').textContent = `${fmt(totalCost)} / ${fmt(budgetMYR)}`;
  const bar = document.getElementById('header-budget-bar');
  bar.style.width = pct + '%';
  bar.className = `h-full transition-all duration-300 ${pct > 100 ? 'bg-rose-500' : pct > 85 ? 'bg-amber-500' : 'bg-emerald-500'}`;

  document.getElementById('badge-meals').textContent = state.plan.length;
}

// --- Render Meal Plan View ---
function renderPlan() {
  const { totalCost, totalSavings, avgTime, avgDailyCal } = getPlanTotals();
  const budgetMYR = getBudgetInMYR();
  const pct = budgetMYR > 0 ? Math.min(100, Math.round((totalCost / budgetMYR) * 100)) : 0;

  document.getElementById('kpi-cost').textContent = fmt(totalCost);
  const kpiBar = document.getElementById('kpi-budget-bar');
  kpiBar.style.width = pct + '%';
  kpiBar.className = `h-full transition-all duration-300 ${totalCost > budgetMYR ? 'bg-rose-500' : pct > 85 ? 'bg-amber-500' : 'bg-emerald-500'}`;

  const sub = document.getElementById('kpi-budget-sub');
  if (totalCost > budgetMYR) {
    sub.textContent = `Over by ${fmt(totalCost - budgetMYR)} — try swapping meals`;
    sub.className = 'text-[11px] font-semibold text-rose-600 mt-1';
  } else {
    sub.textContent = `${fmt(budgetMYR - totalCost)} remaining in budget`;
    sub.className = 'text-[11px] font-semibold text-emerald-700 mt-1';
  }

  document.getElementById('kpi-savings').textContent = fmt(totalSavings);
  document.getElementById('kpi-meals').textContent = state.plan.length;
  document.getElementById('kpi-servings').textContent = `Scaled for ${state.adults} adult${state.adults>1?'s':''}${state.kids ? ` + ${state.kids} kid${state.kids>1?'s':''}` : ''}`;
  document.getElementById('kpi-time').textContent = avgTime + ' min';
  document.getElementById('kpi-calories').textContent = state.calorieEnabled
    ? `Avg ${avgDailyCal} / ${state.calorieTarget} kcal/day`
    : `Avg ${avgDailyCal} kcal/day (adult)`;

  const container = document.getElementById('plan-container');
  if (!state.plan.length) {
    container.innerHTML = `<div class="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">Click <strong>Generate Smart Plan</strong> in the Preferences Wizard to build your schedule.</div>`;
    return;
  }

  const grouped = {};
  state.plan.forEach((slot, idx) => {
    if (!grouped[slot.day]) grouped[slot.day] = [];
    grouped[slot.day].push({ ...slot, idx });
  });

  container.innerHTML = Object.entries(grouped).map(([day, slots]) => `
    <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
      <div class="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
        <h3 class="font-extrabold text-slate-900 text-base">${day}</h3>
        <span class="text-xs font-semibold text-slate-400">${slots.length} meal${slots.length>1?'s':''}</span>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        ${slots.map(s => {
          const r = RECIPES.find(x => x.id === s.recipeId);
          const { buyCost } = getRecipeCost(r);
          return `
            <div class="group border border-slate-200 hover:border-emerald-400 rounded-xl p-3.5 bg-cream/40 hover:bg-white transition flex flex-col justify-between gap-3">
              <div class="cursor-pointer" onclick="openModal('${r.id}')">
                <div class="flex items-start justify-between gap-2 mb-2">
                  <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-200/80 text-slate-700">${s.type}</span>
                  <span class="text-xs font-extrabold text-emerald-700">${fmt(buyCost)}</span>
                </div>
                <div class="flex items-center gap-2.5">
                  <span class="text-2xl bg-white w-10 h-10 rounded-lg border border-slate-100 flex items-center justify-center shrink-0">${r.emoji}</span>
                  <div>
                    <h4 class="font-bold text-sm text-slate-900 leading-snug group-hover:text-emerald-700 transition">${r.name}</h4>
                    <p class="text-[11px] text-slate-500 mt-0.5">${r.time} min • ${r.appliance} • ${r.cal} kcal</p>
                  </div>
                </div>
              </div>
              <div class="flex items-center justify-between pt-2 border-t border-slate-100">
                <div class="flex gap-1 flex-wrap">
                  ${r.vibes.slice(0,1).map(v => `<span class="text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-medium">${v}</span>`).join('')}
                </div>
                <button onclick="swapMeal(${s.idx})" class="text-[11px] font-bold text-slate-600 hover:text-emerald-700 flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-emerald-50 transition">
                  <i data-lucide="refresh-cw" class="w-3 h-3"></i> Swap
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `).join('');

  lucide.createIcons();
}

// --- Render Grocery List View ---
function getAggregatedGrocery() {
  const mult = getMultiplier();
  const map = {};
  state.plan.forEach(slot => {
    const r = RECIPES.find(x => x.id === slot.recipeId);
    if (!r) return;
    r.ingredients.forEach(ing => {
      if (!map[ing.name]) {
        map[ing.name] = {
          name: ing.name,
          aisle: ing.aisle,
          cost: 0,
          count: 0,
          inPantry: isInPantry(ing.name)
        };
      }
      map[ing.name].cost += ing.cost * mult;
      map[ing.name].count += 1;
    });
  });
  return Object.values(map);
}

function renderGroceryList() {
  const items = getAggregatedGrocery();
  const toBuy = items.filter(i => !i.inPantry);
  const inPantry = items.filter(i => i.inPantry);

  document.getElementById('grocery-store-pill').textContent = getStore().name;
  document.getElementById('badge-items').textContent = toBuy.length;

  let remaining = 0;
  toBuy.forEach(i => { if (!state.checkedItems[i.name]) remaining += i.cost; });
  document.getElementById('grocery-remaining').textContent = fmt(remaining);

  const byAisle = {};
  toBuy.forEach(i => {
    if (!byAisle[i.aisle]) byAisle[i.aisle] = [];
    byAisle[i.aisle].push(i);
  });

  const container = document.getElementById('grocery-container');
  if (!toBuy.length) {
    container.innerHTML = `<div class="md:col-span-2 bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500">No items to buy yet — generate a meal plan first!</div>`;
  } else {
    container.innerHTML = Object.entries(byAisle).map(([aisle, list]) => `
      <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
        <h3 class="font-extrabold text-sm text-slate-900 mb-3 pb-2 border-b border-slate-100 flex items-center justify-between">
          <span>${aisle}</span>
          <span class="text-xs font-semibold text-slate-400">${list.length} item${list.length>1?'s':''}</span>
        </h3>
        <ul class="space-y-2">
          ${list.map(item => {
            const checked = !!state.checkedItems[item.name];
            return `
              <li onclick="toggleCheckItem('${item.name.replace(/'/g, "\\'")}')" class="flex items-center justify-between p-2 rounded-xl cursor-pointer transition ${checked ? 'bg-slate-50 opacity-60' : 'hover:bg-emerald-50/60'}">
                <div class="flex items-center gap-2.5">
                  <input type="checkbox" ${checked ? 'checked' : ''} class="w-4 h-4 accent-emerald-600 rounded pointer-events-none">
                  <span class="text-sm font-medium ${checked ? 'line-through text-slate-400' : 'text-slate-800'}">${item.name}</span>
                  <span class="text-[11px] text-slate-400">×${item.count}</span>
                </div>
                <span class="text-xs font-bold ${checked ? 'text-slate-400 line-through' : 'text-slate-700'}">${fmt(item.cost)}</span>
              </li>
            `;
          }).join('')}
        </ul>
      </div>
    `).join('');
  }

  const pantrySec = document.getElementById('grocery-pantry-section');
  if (inPantry.length) {
    pantrySec.classList.remove('hidden');
    const saved = inPantry.reduce((acc, i) => acc + i.cost, 0);
    document.getElementById('grocery-pantry-savings').textContent = `Saved ${fmt(saved)}`;
    document.getElementById('grocery-pantry-list').innerHTML = inPantry.map(i => `
      <span class="px-3 py-1 rounded-full bg-white border border-emerald-200 text-xs font-semibold text-emerald-800">
        ✓ ${i.name} <span class="text-emerald-500 ml-1">(${fmt(0)})</span>
      </span>
    `).join('');
  } else {
    pantrySec.classList.add('hidden');
  }
}

function toggleCheckItem(name) {
  state.checkedItems[name] = !state.checkedItems[name];
  renderGroceryList();
}

// --- Modal ---
function openModal(recipeId) {
  const r = RECIPES.find(x => x.id === recipeId);
  if (!r) return;
  const mult = getMultiplier();
  document.getElementById('modal-emoji').textContent = r.emoji;
  document.getElementById('modal-title').textContent = r.name;
  document.getElementById('modal-meta').textContent = `${r.time} min • ${r.cal} kcal • ${r.appliance}`;
  document.getElementById('modal-tags').innerHTML = [...r.diets, ...r.vibes].map(t => `<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100">${t}</span>`).join('');
  document.getElementById('modal-ingredients').innerHTML = r.ingredients.map(i => {
    const own = isInPantry(i.name);
    return `<li class="flex justify-between py-1 border-b border-slate-50">
      <span class="${own ? 'text-emerald-700 font-medium' : 'text-slate-700'}">${i.name} <span class="text-xs text-slate-400">(${i.qty})</span> ${own ? '✓ In Pantry' : ''}</span>
      <span class="font-semibold text-slate-600">${own ? fmt(0) : fmt(i.cost * mult)}</span>
    </li>`;
  }).join('');
  document.getElementById('modal-steps').innerHTML = r.steps.map(s => `<li>${s}</li>`).join('');
  document.getElementById('recipe-modal').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('recipe-modal').classList.add('hidden');
}

// --- Navigation ---
function switchView(view) {
  ['wizard', 'loading', 'plan', 'grocery'].forEach(v => {
    document.getElementById('view-' + v).classList.toggle('hidden', v !== view);
  });
}

function switchTab(tab) {
  switchView(tab);
  const active = 'tab-active flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition';
  const inactive = 'bg-slate-100 text-slate-600 hover:bg-slate-200 flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition';
  ['wizard', 'plan', 'grocery'].forEach(t => {
    document.getElementById('tab-' + t).className = (t === tab) ? active : inactive;
  });
  if (tab === 'plan') renderPlan();
  if (tab === 'grocery') renderGroceryList();
  lucide.createIcons();
}

// --- Utilities ---
function copyGroceryList() {
  const items = getAggregatedGrocery().filter(i => !i.inPantry);
  const text = `Smart Cart Grocery List (${getStore().name})\n` +
    items.map(i => `- ${i.name} (x${i.count}) — ${fmt(i.cost)}`).join('\n');
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
  showToast('Grocery list copied to clipboard!');
}

function exportPlanJSON() {
  const payload = {
    app: 'Smart Cart',
    supermarket: getStore().name,
    currency: state.currency,
    household: { adults: state.adults, kids: state.kids },
    plan: state.plan,
    groceryList: getAggregatedGrocery()
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'smart-cart-plan.json';
  a.click();
  URL.revokeObjectURL(url);
  showToast('Exported smart-cart-plan.json');
}

let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  t.classList.remove('hidden');
  t.classList.add('flex');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    t.classList.add('hidden');
    t.classList.remove('flex');
  }, 2500);
}

function renderAll() {
  renderWizard();
  updateHeaderStatus();
  if (state.plan.length) {
    renderPlan();
    renderGroceryList();
  }
}

// Initialize
window.addEventListener('DOMContentLoaded', () => {
  renderAll();
});
