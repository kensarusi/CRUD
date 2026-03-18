const BASE_URL = "http://localhost:3000/posts";

let editMode = false;
let deleteId = null;
let table = null;

// inicializar DataTable
function initDataTable() {
  table = $("#postTable").DataTable({
    language: {
      url: "https://cdn.datatables.net/plug-ins/2.0.8/i18n/es-ES.json"
    },
    columns: [
      { title: "Id",      data: "id", render: val => parseInt(val), type: "num" },
      { title: "Título",  data: "title" },
      { title: "Views",   data: "views" },
      { title: "Likes",   data: null, render: (data, type, row) => row.reactions?.likes ?? 0 },
      { title: "User ID", data: "userId" },
      {
        title: "Acciones",
        data: null,
        orderable: false,
        searchable: false,
        render: (data, type, row) =>
          `<button class="btn btn-warning btn-sm me-2 btn-edit"
              data-id="${row.id}"
              data-title="${escapeAttr(row.title)}"
              data-body="${escapeAttr(row.body)}"
              data-views="${row.views}"
              data-userid="${row.userId}">Editar</button>
           <button class="btn btn-danger btn-sm btn-delete"
              data-id="${row.id}">Eliminar</button>`
      }
    ],
    order: [[0, "asc"]],
    pageLength: 10
  });

  // eventos delegados para los botones de la tabla
  $("#postTable tbody").on("click", ".btn-edit", function () {
    const id     = $(this).data("id");
    const title  = $(this).data("title");
    const body   = $(this).data("body");
    const views  = $(this).data("views");
    const userId = $(this).data("userid");
    openEditModal(id, title, body, views, userId);
  });

  $("#postTable tbody").on("click", ".btn-delete", function () {
    const id = $(this).data("id");
    openDeleteModal(id);
  });
}

// obtener todos los posts
async function getAllPosts() {
  try {
    let response = await fetch(BASE_URL);
    let posts = await response.json();
    table.clear().rows.add(posts).draw();
  } catch (error) {
    alert("Error al obtener los posts: " + error.message);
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
  document.getElementById("postModalLabel").innerText = "Nuevo Post";
  document.getElementById("idField").style.display   = "none";
  document.getElementById("modalId").value           = "";
  document.getElementById("modalTitle").value        = "";
  document.getElementById("modalBody").value         = "";
  document.getElementById("modalViews").value        = "";
  document.getElementById("modalUserId").value       = "";

  new bootstrap.Modal(document.getElementById("postModal")).show();
}

// abrir modal para editar
function openEditModal(id, title, body, views, userId) {
  editMode = true;
  document.getElementById("postModalLabel").innerText = "Editar Post";
  document.getElementById("idField").style.display   = "block";
  document.getElementById("modalId").value           = id;
  document.getElementById("modalTitle").value        = title;
  document.getElementById("modalBody").value         = body;
  document.getElementById("modalViews").value        = views;
  document.getElementById("modalUserId").value       = userId;

  new bootstrap.Modal(document.getElementById("postModal")).show();
}

// guardar post (crear o editar)
async function savePost() {
  const title  = document.getElementById("modalTitle").value.trim();
  const body   = document.getElementById("modalBody").value.trim();
  const views  = document.getElementById("modalViews").value;
  const userId = document.getElementById("modalUserId").value;

  if (!title || !body || views === "" || !userId) {
    alert("Por favor completa todos los campos.");
    return;
  }

  try {
    let response;
    if (editMode) {
      const id = document.getElementById("modalId").value;
      const payload = JSON.stringify({ title, body, views: parseInt(views), userId: parseInt(userId) });
      response = await fetch(`${BASE_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: payload
      });
    } else {
      const nextId = await getNextId();
      const payload = JSON.stringify({
        id:      String(nextId),
        title,
        body,
        views:   parseInt(views),
        userId:  parseInt(userId),
        reactions: { likes: 0, dislikes: 0 },
        tags:    []
      });
      response = await fetch(BASE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload
      });
    }

    if (!response.ok) {
      alert("Error al guardar el post.");
      return;
    }

    bootstrap.Modal.getInstance(document.getElementById("postModal")).hide();
    getAllPosts();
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
      alert("Error al eliminar el post.");
      return;
    }

    bootstrap.Modal.getInstance(document.getElementById("deleteModal")).hide();
    deleteId = null;
    getAllPosts();
  } catch (error) {
    alert("Error: " + error.message);
  }
}

// iniciar al cargar la página
$(document).ready(function () {
  initDataTable();
  getAllPosts();
});
