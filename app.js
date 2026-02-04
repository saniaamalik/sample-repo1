/* Contact Manager - vanilla JS + Bootstrap + localStorage */
(() => {
  const STORAGE_KEY = 'contacts_v1';
  let contacts = [];

  // DOM
  const tbody = document.getElementById('contactsTableBody');
  const form = document.getElementById('contactForm');
  const modalEl = document.getElementById('contactModal');
  const modal = new bootstrap.Modal(modalEl);
  const modalTitle = document.getElementById('modalTitle');
  const toastEl = document.getElementById('appToast');
  const toast = new bootstrap.Toast(toastEl, { delay: 1500 });
  const emptyState = document.getElementById('emptyState');
  const searchInput = document.getElementById('searchInput');

  // helpers
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,8);
  const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
  const load = () => JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  const showToast = (msg = 'Saved') => { toastEl.querySelector('.toast-body').textContent = msg; toast.show(); };

  // initial sample data
  const SAMPLE = [
    { id: uid(), name: 'Alex Johnson', email: 'alex.j@example.com', phone: '+1 555-1234', notes: 'Friend from work' },
    { id: uid(), name: 'Maria Gomez', email: 'maria.g@example.com', phone: '+44 7700 900123', notes: '' }
  ];

  // render
  function render(filter = ''){
    const q = filter.trim().toLowerCase();
    const list = contacts.filter(c => {
      if (!q) return true;
      return (c.name + ' ' + c.email + ' ' + c.phone).toLowerCase().includes(q);
    });

    tbody.innerHTML = '';
    if (list.length === 0){
      emptyState.classList.remove('d-none');
      const tr = document.createElement('tr');
      tr.innerHTML = '<td colspan="4" class="text-center text-muted py-4">No contacts match your search.</td>';
      tbody.appendChild(tr);
      return;
    }

    emptyState.classList.add('d-none');

    for (const c of list){
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>
          <div class="fw-semibold">${escapeHtml(c.name)}</div>
          <div class="text-muted small">${escapeHtml(c.notes || '')}</div>
        </td>
        <td><a href="mailto:${escapeHtml(c.email)}">${escapeHtml(c.email)}</a></td>
        <td><a href="tel:${escapeHtml(c.phone)}">${escapeHtml(c.phone)}</a></td>
        <td class="text-end">
          <div class="btn-group" role="group" aria-label="Actions">
            <button class="btn btn-sm btn-outline-primary btn-edit" data-id="${c.id}">Edit</button>
            <button class="btn btn-sm btn-outline-danger btn-delete" data-id="${c.id}">Delete</button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    }
  }

  // escape to avoid HTML injection
  function escapeHtml(str){
    return String(str || '').replace(/[&<>"]/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[s]));
  }

  // CRUD
  function addContact(data){
    contacts.unshift({ id: uid(), ...data });
    save();
    render(searchInput.value);
    showToast('Contact added');
  }

  function updateContact(id, data){
    const i = contacts.findIndex(c => c.id === id);
    if (i === -1) return;
    contacts[i] = { ...contacts[i], ...data };
    save();
    render(searchInput.value);
    showToast('Contact updated');
  }

  function removeContact(id){
    const i = contacts.findIndex(c => c.id === id);
    if (i === -1) return;
    contacts.splice(i, 1);
    save();
    render(searchInput.value);
    showToast('Contact removed');
  }

  // form handling
  function openAdd(){
    modalTitle.textContent = 'Add contact';
    form.reset();
    document.getElementById('contactId').value = '';
    form.classList.remove('was-validated');
    modal.show();
  }

  function openEdit(id){
    const c = contacts.find(x => x.id === id);
    if (!c) return alert('Contact not found');
    modalTitle.textContent = 'Edit contact';
    document.getElementById('contactId').value = c.id;
    document.getElementById('name').value = c.name;
    document.getElementById('email').value = c.email;
    document.getElementById('phone').value = c.phone;
    document.getElementById('notes').value = c.notes || '';
    form.classList.remove('was-validated');
    modal.show();
  }

  // events
  document.getElementById('addContactBtn').addEventListener('click', openAdd);

  tbody.addEventListener('click', (e) => {
    const editBtn = e.target.closest('.btn-edit');
    const delBtn = e.target.closest('.btn-delete');
    if (editBtn) openEdit(editBtn.dataset.id);
    if (delBtn){
      const id = delBtn.dataset.id;
      if (confirm('Delete this contact?')) removeContact(id);
    }
  });

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    form.classList.add('was-validated');
    if (!form.checkValidity()) return;

    const data = {
      name: document.getElementById('name').value.trim(),
      email: document.getElementById('email').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      notes: document.getElementById('notes').value.trim()
    };

    const id = document.getElementById('contactId').value;
    if (id) updateContact(id, data);
    else addContact(data);

    modal.hide();
  });

  searchInput.addEventListener('input', () => render(searchInput.value));

  // init
  function init(){
    const saved = load();
    if (Array.isArray(saved) && saved.length) contacts = saved;
    else { contacts = SAMPLE; save(); }
    render();
  }

  // small utility: clear storage (for dev)
  window.__contactApp = { init, getAll: () => contacts, clear: () => { contacts = []; save(); render(); } };

  init();
})();
