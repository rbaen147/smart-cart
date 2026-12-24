// "Scan my fridge": photo -> AI suggestions -> user confirms -> pantry
(() => {
  const box = document.createElement('div');
  box.className = 'mb-3 p-3 rounded-xl border-2 border-dashed border-emerald-300 bg-emerald-50';
  box.innerHTML = `<label class="font-bold text-sm text-emerald-900 block mb-1">📷 Scan my fridge with AI
      <input type="file" accept="image/*" class="block mt-2 text-xs font-normal"></label>
    <p class="text-xs text-slate-500">Your photo is sent to Google’s Gemini AI, which may use it to improve its products. Avoid photos with people or personal details.</p>
    <div class="mt-2 text-sm" aria-live="polite"></div>`;
  document.getElementById('pantry-quick').before(box);
  const input = box.querySelector('input');
  const out = box.querySelector('div');

  async function shrink(file) {
    const img = await createImageBitmap(file);
    const k = Math.min(1, 1024 / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = img.width * k;
    c.height = img.height * k;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.8).split(',')[1];
  }

  input.onchange = async () => {
    if (!input.files[0]) return;
    out.textContent = 'Looking in your fridge…';
    input.disabled = true;
    try {
      const names = [...new Set(RECIPES.flatMap(r => r.ingredients.map(i => i.name)))];
      const res = await fetch('/api/scan-fridge', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ image: await shrink(input.files[0]), names })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error);
      showResults(data.ingredients);
    } catch (e) {
      out.textContent = e.message || 'The scan failed. Please try again.';
    }
    input.disabled = false;
    input.value = '';
  };

  function showResults(found) {
    if (!found.length) {
      out.textContent = 'No matching ingredients found. Try a clearer photo.';
      return;
    }
    out.textContent = 'Untick anything that is wrong:';
    found.forEach(name => {
      const label = document.createElement('label');
      label.className = 'block';
      const tick = Object.assign(document.createElement('input'), { type: 'checkbox', checked: true, value: name });
      label.append(tick, ' ' + name);
      out.append(label);
    });
    const add = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Add to my pantry' });
    add.className = 'mt-2 px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold';
    add.onclick = () => {
      out.querySelectorAll('input:checked').forEach(t => {
        if (!state.pantry.some(p => p.toLowerCase() === t.value.toLowerCase())) state.pantry.push(t.value);
      });
      renderWizard();
      renderPlan();
      renderGroceryList();
      updateHeaderStatus();
      out.textContent = 'Added to your pantry.';
    };
    out.append(add);
  }
})();
