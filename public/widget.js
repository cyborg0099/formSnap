(function() {
  const script = document.currentScript;
  const formId = script.getAttribute('data-form-id');
  if (!formId) return console.error('FormSnap: data-form-id is required');

  const API_BASE = window.location.origin;

  async function init() {
    try {
      const res = await fetch(`${API_BASE}/api/public/forms/${formId}`);
      if (!res.ok) throw new Error('Form not found');
      const config = await res.json();
      renderWidget(config);
    } catch (err) {
      console.error('FormSnap load error:', err);
    }
  }

  function renderWidget(config) {
    const host = document.createElement('div');
    host.id = 'formsnap-widget-root';
    document.body.appendChild(host);

    const shadow = host.attachShadow({ mode: 'closed' });

    const isInline = config.appearance.position === 'inline';

    // Styles
    const style = document.createElement('style');
    style.textContent = `
      :host {
        --primary: ${config.appearance.primaryColor};
        --bg: #ffffff;
        --text: #0f172a;
        --font: ${config.appearance.fontFamily};
        font-family: var(--font);
        display: ${isInline ? 'block' : 'contents'};
      }
      
      .trigger {
        position: fixed;
        bottom: 32px;
        ${config.appearance.position === 'bottom-right' ? 'right: 32px;' : 'left: 32px;'}
        width: 64px;
        height: 64px;
        border-radius: 20px;
        background: var(--primary);
        color: white;
        border: none;
        box-shadow: 0 12px 24px rgba(0,0,0,0.15);
        cursor: pointer;
        display: ${isInline ? 'none' : 'flex'};
        align-items: center;
        justify-content: center;
        z-index: 999999;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      }
      .trigger:hover { transform: translateY(-4px) scale(1.05); }
      .trigger svg { width: 32px; height: 32px; fill: currentColor; }

      .modal {
        position: ${isInline ? 'relative' : 'fixed'};
        ${!isInline ? `
        bottom: 110px;
        ${config.appearance.position === 'bottom-right' ? 'right: 32px;' : 'left: 32px;'}
        ` : 'margin: 20px auto;'}
        width: ${isInline ? '100%' : '380px'};
        max-width: ${isInline ? '100%' : 'calc(100vw - 64px)'};
        background: var(--bg);
        color: var(--text);
        border-radius: 24px;
        box-shadow: ${isInline ? '0 1px 3px rgba(0,0,0,0.05)' : '0 20px 50px rgba(0,0,0,0.15)'};
        display: ${isInline ? 'flex' : 'none'};
        flex-direction: column;
        z-index: 999999;
        overflow: hidden;
        border: 1px solid rgba(0,0,0,0.08);
        animation: ${isInline ? 'none' : 'slideUp 0.4s cubic-bezier(0.4, 0, 0.2, 1)'};
      }
      .modal.active { display: flex; }
      
      @keyframes slideUp {
        from { transform: translateY(30px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
      }

      .header { padding: 32px 32px 24px; position: relative; }
      .header::before {
        content: '';
        position: absolute;
        top: 0; left: 0; right: 0; height: 4px;
        background: var(--primary);
      }
      .header h3 { margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.02em; }
      .header p { margin: 8px 0 0; font-size: 14px; opacity: 0.6; line-height: 1.5; font-weight: 500; }

      form { padding: 0 32px 32px; display: flex; flex-direction: column; gap: 20px; }
      .field { display: flex; flex-direction: column; gap: 8px; }
      .field label { font-size: 11px; font-weight: 900; opacity: 0.5; text-transform: uppercase; letter-spacing: 0.05em; }
      
      input, textarea, select {
        padding: 12px 16px;
        border: 1.5px solid rgba(0,0,0,0.08);
        border-radius: 12px;
        font-size: 15px;
        outline: none;
        background: #f8fafc;
        transition: border-color 0.2s;
        font-family: inherit;
      }
      input:focus, textarea:focus { border-color: var(--primary); background: white; }
      
      .rating-group { display: flex; gap: 10px; flex-wrap: wrap; }
      .rating-btn {
        width: 44px; height: 44px; border-radius: 12px; border: 1.5px solid rgba(0,0,0,0.08);
        background: #f8fafc; cursor: pointer; display: flex; align-items: center; justify-content: center;
        font-weight: 700; transition: all 0.2s; color: rgba(0,0,0,0.4);
      }
      .rating-btn:hover { border-color: var(--primary); color: var(--primary); }
      .rating-btn.active { background: var(--primary); color: white; border-color: var(--primary); box-shadow: 0 4px 12px var(--primary); }

      .submit-btn {
        background: var(--primary);
        color: white;
        border: none;
        padding: 16px;
        border-radius: 16px;
        font-weight: 800;
        font-size: 14px;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        cursor: pointer;
        margin-top: 8px;
        box-shadow: 0 8px 20px rgba(0,0,0,0.1);
        transition: all 0.2s;
      }
      .submit-btn:hover { transform: translateY(-2px); box-shadow: 0 12px 24px rgba(0,0,0,0.15); }
      .submit-btn:active { transform: translateY(0); }
      .submit-btn:disabled { opacity: 0.5; transform: none; }

      .thanks { padding: 64px 32px; text-align: center; }
      .thanks h4 { font-size: 48px; margin: 0 0 16px; color: var(--primary); }
      
      .hp { display: none; }
    `;
    shadow.appendChild(style);

    const container = document.createElement('div');
    container.innerHTML = `
      <button class="trigger" title="Send Feedback">
        <svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l4-4V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v10z"></path></svg>
      </button>
      <div class="modal ${isInline ? 'active' : ''}">
        <div class="header">
          <h3>${config.title}</h3>
          <p>${config.description || ''}</p>
        </div>
        <div class="content">
          <form id="fs-form">
            <input type="text" name="hp_field" class="hp" tabindex="-1" autocomplete="off">
            ${config.fields.map(field => `
              <div class="field">
                <label>${field.label}${field.required ? '*' : ''}</label>
                ${renderField(field)}
              </div>
            `).join('')}
            <button type="submit" class="submit-btn">${config.appearance.buttonLabel}</button>
          </form>
        </div>
      </div>
    `;
    shadow.appendChild(container);

    function renderField(f) {
      if (f.type === 'text') return `<input type="text" name="${f.id}" placeholder="${f.placeholder || ''}" ${f.required ? 'required' : ''}>`;
      if (f.type === 'textarea') return `<textarea name="${f.id}" placeholder="${f.placeholder || ''}" rows="3" ${f.required ? 'required' : ''}></textarea>`;
      if (f.type === 'dropdown') return `<select name="${f.id}" ${f.required ? 'required' : ''}>${(f.options || []).map(o => `<option value="${o}">${o}</option>`).join('')}</select>`;
      if (f.type === 'rating') return `
        <div class="rating-group" data-id="${f.id}">
          ${[1,2,3,4,5].map(i => `<button type="button" class="rating-btn" data-val="${i}">${i}</button>`).join('')}
          <input type="hidden" name="${f.id}" ${f.required ? 'required' : ''}>
        </div>
      `;
      if (f.type === 'nps') return `
        <div class="rating-group" data-id="${f.id}">
          ${[0,1,2,3,4,5,6,7,8,9,10].map(i => `<button type="button" class="rating-btn" data-val="${i}" style="width:30px;height:30px;font-size:10px">${i}</button>`).join('')}
          <input type="hidden" name="${f.id}" ${f.required ? 'required' : ''}>
        </div>
      `;
      if (f.type === 'checkbox') return `<label style="display:flex;flex-direction:row;align-items:center;opacity:1;cursor:pointer;font-size:14px;font-weight:600"><input type="checkbox" name="${f.id}" style="width:auto;margin-right:12px;cursor:pointer"> ${f.label}</label>`;
      return '';
    }

    // Modal Interaction
    const trigger = shadow.querySelector('.trigger');
    const modal = shadow.querySelector('.modal');
    if (!isInline) {
      trigger.onclick = () => modal.classList.toggle('active');
    }

    // Rating logic
    shadow.querySelectorAll('.rating-group').forEach(group => {
      const input = group.querySelector('input');
      group.querySelectorAll('.rating-btn').forEach(btn => {
        btn.onclick = () => {
          group.querySelectorAll('.rating-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          input.value = btn.getAttribute('data-val');
        };
      });
    });

    // Form Submission
    const form = shadow.querySelector('#fs-form');
    form.onsubmit = async (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      
      // Honeypot check (Improvement 1)
      if (formData.get('hp_field')) return console.warn('Bot detected');

      const data = {};
      formData.forEach((val, key) => {
        if (key !== 'hp_field') data[key] = val;
      });

      const btn = shadow.querySelector('.submit-btn');
      btn.disabled = true;
      btn.textContent = 'Sending...';

      try {
        await fetch(`${API_BASE}/api/submissions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ formId: config.id, data })
        });
        
        shadow.querySelector('.content').innerHTML = `
          <div class="thanks">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="width: 64px; height: 64px; margin: 0 auto 24px; display: block;"><polyline points="20 6 9 17 4 12"></polyline></svg>
            <p>${config.appearance.thankYouMessage}</p>
          </div>
        `;
        setTimeout(() => {
          modal.classList.remove('active');
        }, 3000);
      } catch (err) {
        btn.disabled = false;
        btn.textContent = 'Error! Try again';
      }
    };
  }

  if (document.readyState === 'complete') init();
  else window.addEventListener('load', init);
})();
