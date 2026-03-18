const BASE_URL = "http://localhost:3000/products";

let editMode = false;
let deleteId = null;
let table = null;

// inicializar DataTable
function initDataTable() {
  table = $("#productTable").DataTable({
    language: {
      url: "https://cdn.datatables.net/plug-ins/2.0.8/i18n/es-ES.json"
    },
    columns: [
      { title: "Id", data: "id", render: val => parseInt(val), type: "num" },
      { title: "Title", data: "title" },
      { title: "Price", data: "price", render: val => "$" + val },
      {
        title: "Acciones",
        data: null,
        orderable: false,
        searchable: false,
        render: (data, type, row) =>
          `<button class="btn btn-warning btn-sm me-2 btn-edit"
              data-id="${row.id}" data-title="${escapeAttr(row.title)}" data-price="${row.price}">Editar</button>
           <button class="btn btn-danger btn-sm btn-delete"
              data-id="${row.id}">Eliminar</button>`
      }
    ],
    order: [[0, "asc"]],
    pageLength: 10
  });

  // eventos delegados para los botones de la tabla
  $("#productTable tbody").on("click", ".btn-edit", function () {
    const id    = $(this).data("id");
    const title = $(this).data("title");
    const price = $(this).data("price");
    openEditModal(id, title, price);
  });

  $("#productTable tbody").on("click", ".btn-delete", function () {
    const id = $(this).data("id");
    openDeleteModal(id);
  });
}

// obtener todos los productos
async function getAllProducts() {
  try {
    let response = await fetch(BASE_URL);
    let products = await response.json();
    table.clear().rows.add(products).draw();
  } catch (error) {
    alert("Error al obtener los productos: " + error.message);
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
  document.getElementById("productModalLabel").innerText = "Nuevo Producto";
  document.getElementById("idField").style.display = "none";
  document.getElementById("modalId").value = "";
  document.getElementById("modalTitle").value = "";
  document.getElementById("modalPrice").value = "";

  new bootstrap.Modal(document.getElementById("productModal")).show();
}

// abrir modal para editar
function openEditModal(id, title, price) {
  editMode = true;
  document.getElementById("productModalLabel").innerText = "Editar Producto";
  document.getElementById("idField").style.display = "block";
  document.getElementById("modalId").value = id;
  document.getElementById("modalTitle").value = title;
  document.getElementById("modalPrice").value = price;

  new bootstrap.Modal(document.getElementById("productModal")).show();
}

// guardar producto (crear o editar)
async function saveProduct() {
  const title = document.getElementById("modalTitle").value.trim();
  const price = document.getElementById("modalPrice").value;

  if (!title || price === "") {
    alert("Por favor completa todos los campos.");
    return;
  }

  try {
    let response;
    if (editMode) {
      const id = document.getElementById("modalId").value;
      const body = JSON.stringify({ title, price: parseFloat(price) });
      response = await fetch(`${BASE_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body
      });
    } else {
      const nextId = await getNextId();
      const body = JSON.stringify({ id: String(nextId), title, price: parseFloat(price) });
      response = await fetch(BASE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body
      });
    }

    if (!response.ok) {
      alert("Error al guardar el producto.");
      return;
    }

    bootstrap.Modal.getInstance(document.getElementById("productModal")).hide();
    getAllProducts();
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
      alert("Error al eliminar el producto.");
      return;
    }

    bootstrap.Modal.getInstance(document.getElementById("deleteModal")).hide();
    deleteId = null;
    getAllProducts();
  } catch (error) {
    alert("Error: " + error.message);
  }
}

// iniciar al cargar la página
$(document).ready(function () {
  initDataTable();
  getAllProducts();
});