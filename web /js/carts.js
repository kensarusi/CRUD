const BASE_URL = "http://localhost:3000/carts";

let editMode = false;
let deleteId = null;
let table = null;

// inicializar DataTable
function initDataTable() {
  table = $("#cartTable").DataTable({
    language: {
      url: "https://cdn.datatables.net/plug-ins/2.0.8/i18n/es-ES.json"
    },
    columns: [
      { title: "Id",               data: "id" },
      { title: "User ID",          data: "userId" },
      { title: "Productos",        data: "totalProducts" },
      { title: "Cantidad Total",   data: "totalQuantity" },
      { title: "Total",            data: "total",           render: val => "$" + val.toFixed(2) },
      {
        title: "Acciones",
        data: null,
        orderable: false,
        searchable: false,
        render: (data, type, row) =>
          `<button class="btn btn-warning btn-sm me-2 btn-edit"
              data-id="${row.id}"
              data-userid="${row.userId}"
              data-totalproducts="${row.totalProducts}"
              data-totalquantity="${row.totalQuantity}"
              data-total="${row.total}"
              >Editar</button>
           <button class="btn btn-danger btn-sm btn-delete"
              data-id="${row.id}">Eliminar</button>`
      }
    ],
    order: [[0, "asc"]],
    pageLength: 10
  });

  // eventos delegados para los botones de la tabla
  $("#cartTable tbody").on("click", ".btn-edit", function () {
    const id              = $(this).data("id");
    const userId          = $(this).data("userid");
    const totalProducts   = $(this).data("totalproducts");
    const totalQuantity   = $(this).data("totalquantity");
    const total           = $(this).data("total");
    openEditModal(id, userId, totalProducts, totalQuantity, total);
  });

  $("#cartTable tbody").on("click", ".btn-delete", function () {
    const id = $(this).data("id");
    openDeleteModal(id);
  });
}

// obtener el siguiente ID disponible
async function getNextId() {
  const response = await fetch(BASE_URL);
  const items = await response.json();
  if (items.length === 0) return 1;
  const maxId = Math.max(...items.map(item => parseInt(item.id)));
  return maxId + 1;
}

// obtener todos los carritos
async function getAllCarts() {
  try {
    let response = await fetch(BASE_URL);
    let carts = await response.json();
    table.clear().rows.add(carts).draw();
  } catch (error) {
    alert("Error al obtener los carritos: " + error.message);
  }
}

// abrir modal para crear
function openCreateModal() {
  editMode = false;
  document.getElementById("cartModalLabel").innerText = "Nuevo Carrito";
  document.getElementById("idField").style.display          = "none";
  document.getElementById("modalId").value                  = "";
  document.getElementById("modalUserId").value              = "";
  document.getElementById("modalTotalProducts").value       = "";
  document.getElementById("modalTotalQuantity").value       = "";
  document.getElementById("modalTotal").value               = "";


  new bootstrap.Modal(document.getElementById("cartModal")).show();
}

// abrir modal para editar
function openEditModal(id, userId, totalProducts, totalQuantity, total) {
  editMode = true;
  document.getElementById("cartModalLabel").innerText = "Editar Carrito";
  document.getElementById("idField").style.display          = "block";
  document.getElementById("modalId").value                  = id;
  document.getElementById("modalUserId").value              = userId;
  document.getElementById("modalTotalProducts").value       = totalProducts;
  document.getElementById("modalTotalQuantity").value       = totalQuantity;
  document.getElementById("modalTotal").value               = total;


  new bootstrap.Modal(document.getElementById("cartModal")).show();
}

// guardar carrito (crear o editar)
async function saveCart() {
  const userId          = document.getElementById("modalUserId").value;
  const totalProducts   = document.getElementById("modalTotalProducts").value;
  const totalQuantity   = document.getElementById("modalTotalQuantity").value;
  const total           = document.getElementById("modalTotal").value;

  if (!userId || totalProducts === "" || totalQuantity === "" || total === "") {
    alert("Por favor completa todos los campos.");
    return;
  }

  try {
    let response;
    if (editMode) {
      const id = document.getElementById("modalId").value;
      const body = JSON.stringify({
        userId:          parseInt(userId),
        totalProducts:   parseInt(totalProducts),
        totalQuantity:   parseInt(totalQuantity),
        total:           parseFloat(total)
      });
      response = await fetch(`${BASE_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body
      });
    } else {
      const nextId = await getNextId();
      const body = JSON.stringify({
        id:              String(nextId),
        userId:          parseInt(userId),
        totalProducts:   parseInt(totalProducts),
        totalQuantity:   parseInt(totalQuantity),
        total:           parseFloat(total)
      });
      response = await fetch(BASE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body
      });
    }

    if (!response.ok) {
      alert("Error al guardar el carrito.");
      return;
    }

    bootstrap.Modal.getInstance(document.getElementById("cartModal")).hide();
    getAllCarts();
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
      alert("Error al eliminar el carrito.");
      return;
    }

    bootstrap.Modal.getInstance(document.getElementById("deleteModal")).hide();
    deleteId = null;
    getAllCarts();
  } catch (error) {
    alert("Error: " + error.message);
  }
}

// iniciar al cargar la página
$(document).ready(function () {
  initDataTable();
  getAllCarts();
});