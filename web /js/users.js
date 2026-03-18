const BASE_URL = "http://localhost:3000/users";

let editMode = false;
let deleteId = null;
let table = null;

// inicializar DataTable
function initDataTable() {
  table = $("#userTable").DataTable({
    language: {
      url: "https://cdn.datatables.net/plug-ins/2.0.8/i18n/es-ES.json"
    },
    columns: [
      { title: "Id",       data: "id" },
      { title: "Nombre",   data: null, render: (data, type, row) => `${row.firstName} ${row.lastName}` },
      { title: "Email",    data: "email" },
      { title: "Username", data: "username" },
      { title: "Rol",      data: "role" },
      {
        title: "Acciones",
        data: null,
        orderable: false,
        searchable: false,
        render: (data, type, row) =>
          `<button class="btn btn-warning btn-sm me-2 btn-edit"
              data-id="${row.id}"
              data-firstname="${escapeAttr(row.firstName)}"
              data-lastname="${escapeAttr(row.lastName)}"
              data-email="${escapeAttr(row.email)}"
              data-username="${escapeAttr(row.username)}"
              data-role="${escapeAttr(row.role)}">Editar</button>
           <button class="btn btn-danger btn-sm btn-delete"
              data-id="${row.id}">Eliminar</button>`
      }
    ],
    order: [[0, "asc"]],
    pageLength: 10
  });

  // eventos delegados para los botones de la tabla
  $("#userTable tbody").on("click", ".btn-edit", function () {
    const id        = $(this).data("id");
    const firstName = $(this).data("firstname");
    const lastName  = $(this).data("lastname");
    const email     = $(this).data("email");
    const username  = $(this).data("username");
    const role      = $(this).data("role");
    openEditModal(id, firstName, lastName, email, username, role);
  });

  $("#userTable tbody").on("click", ".btn-delete", function () {
    const id = $(this).data("id");
    openDeleteModal(id);
  });
}

// obtener todos los usuarios
async function getAllUsers() {
  try {
    let response = await fetch(BASE_URL);
    let users = await response.json();
    table.clear().rows.add(users).draw();
  } catch (error) {
    alert("Error al obtener los usuarios: " + error.message);
  }
}

// escapar atributos HTML
function escapeAttr(str) {
  return String(str).replace(/"/g, "&quot;");
}

// obtener el siguiente ID disponible
async function getNextId() {
  const response = await fetch(BASE_URL);
  const items = await response.json();
  if (items.length === 0) return 1;
  const maxId = Math.max(...items.map(item => parseInt(item.id)));
  return maxId + 1;
}

// abrir modal para crear
function openCreateModal() {
  editMode = false;
  document.getElementById("userModalLabel").innerText = "Nuevo Usuario";
  document.getElementById("idField").style.display = "none";
  document.getElementById("modalId").value        = "";
  document.getElementById("modalFirstName").value = "";
  document.getElementById("modalLastName").value  = "";
  document.getElementById("modalEmail").value     = "";
  document.getElementById("modalUsername").value  = "";
  document.getElementById("modalRole").value      = "user";

  new bootstrap.Modal(document.getElementById("userModal")).show();
}

// abrir modal para editar
function openEditModal(id, firstName, lastName, email, username, role) {
  editMode = true;
  document.getElementById("userModalLabel").innerText = "Editar Usuario";
  document.getElementById("idField").style.display = "block";
  document.getElementById("modalId").value        = id;
  document.getElementById("modalFirstName").value = firstName;
  document.getElementById("modalLastName").value  = lastName;
  document.getElementById("modalEmail").value     = email;
  document.getElementById("modalUsername").value  = username;
  document.getElementById("modalRole").value      = role;

  new bootstrap.Modal(document.getElementById("userModal")).show();
}

// guardar usuario (crear o editar)
async function saveUser() {
  const firstName = document.getElementById("modalFirstName").value.trim();
  const lastName  = document.getElementById("modalLastName").value.trim();
  const email     = document.getElementById("modalEmail").value.trim();
  const username  = document.getElementById("modalUsername").value.trim();
  const role      = document.getElementById("modalRole").value;

  if (!firstName || !lastName || !email || !username) {
    alert("Por favor completa todos los campos.");
    return;
  }

  try {
    let response;
    if (editMode) {
      const id = document.getElementById("modalId").value;
      const body = JSON.stringify({ firstName, lastName, email, username, role });
      response = await fetch(`${BASE_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body
      });
    } else {
      const nextId = await getNextId();
      const body = JSON.stringify({ id: String(nextId), firstName, lastName, email, username, role });
      response = await fetch(BASE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body
      });
    }

    if (!response.ok) {
      alert("Error al guardar el usuario.");
      return;
    }

    bootstrap.Modal.getInstance(document.getElementById("userModal")).hide();
    getAllUsers();
  } catch (error) {
    alert("Error: " + error.message);
  }
}

// abrir modal de confirmación para eliminar
function openDeleteModal(id) {
  deleteId = id;
  document.getElementById("deleteIdLabel").innerText = id;

  new bootstrap.Modal(document.getElementById("deleteModal")).show();
}

// confirmar eliminación
async function confirmDelete() {
  if (!deleteId) return;

  try {
    let response = await fetch(`${BASE_URL}/${deleteId}`, {
      method: "DELETE"
    });

    if (!response.ok) {
      alert("Error al eliminar el usuario.");
      return;
    }

    bootstrap.Modal.getInstance(document.getElementById("deleteModal")).hide();
    deleteId = null;
    getAllUsers();
  } catch (error) {
    alert("Error: " + error.message);
  }
}

// iniciar al cargar la página
$(document).ready(function () {
  initDataTable();
  getAllUsers();
});