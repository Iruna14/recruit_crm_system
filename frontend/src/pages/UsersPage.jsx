import { useEffect, useState } from "react";
import api from "../api";

const emptyForm = {
  full_name: "",
  email: "",
  password: "",
  role: "front_office_recruiter",
  organization_id: "",
  position_name: "",
  phone: "",
  is_active: true,
  created_by: 1,
  updated_by: 1
};

function UsersPage() {
  const [users, setUsers] = useState([]);
  const [organizations, setOrganizations] = useState([]);

  const [filters, setFilters] = useState({
    search: "",
    role: "",
    organization_id: "",
    is_active: ""
  });

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadUsers();
    loadOrganizations();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await api.get("/users", {
        params: filters
      });

      setUsers(response.data);
    } catch (error) {
      console.error(error);
      alert("Помилка завантаження користувачів");
    }
  };

  const loadOrganizations = async () => {
    try {
      const response = await api.get("/users/organizations");
      setOrganizations(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;

    setFilters((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      role: "",
      organization_id: "",
      is_active: ""
    });

    setTimeout(() => {
      loadUsers();
    }, 0);
  };

  const openCreateForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const openEditForm = async (id) => {
    try {
      const response = await api.get(`/users/${id}`);
      const item = response.data;

      setForm({
        full_name: item.full_name || "",
        email: item.email || "",
        password: "",
        role: item.role || "front_office_recruiter",
        organization_id: item.organization_id || "",
        position_name: item.position_name || "",
        phone: item.phone || "",
        is_active: Boolean(item.is_active),
        created_by: 1,
        updated_by: 1
      });

      setEditingId(id);
      setShowForm(true);
    } catch (error) {
      console.error(error);
      alert("Помилка відкриття користувача");
    }
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const submitForm = async (e) => {
    e.preventDefault();

    try {
      if (!form.full_name.trim()) {
        alert("Вкажіть ПІБ користувача");
        return;
      }

      if (!form.email.trim()) {
        alert("Вкажіть email");
        return;
      }

      if (!editingId && !form.password.trim()) {
        alert("Вкажіть пароль");
        return;
      }

      if (editingId) {
        await api.put(`/users/${editingId}`, form);
        alert("Користувача оновлено");
      } else {
        await api.post("/users", form);
        alert("Користувача створено");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      loadUsers();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Помилка збереження користувача");
    }
  };

  const deactivateUser = async (id) => {
    if (!window.confirm("Деактивувати користувача?")) {
      return;
    }

    try {
      await api.delete(`/users/${id}`);
      alert("Користувача деактивовано");
      loadUsers();
    } catch (error) {
      console.error(error);
      alert("Помилка деактивації користувача");
    }
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case "admin":
        return "Адміністратор";
      case "front_office_recruiter":
        return "Front-office рекрутер";
      case "back_office_manager":
        return "Back-office менеджер";
      case "psychologist":
        return "Психолог";
      case "tcc_worker":
        return "Працівник ТЦК";
      case "military_unit_worker":
        return "Працівник військової частини";
      case "organization_manager":
        return "Керівник організації";
      default:
        return role;
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Користувачі</h2>
          <p>Керування працівниками, ролями та доступом до системи</p>
        </div>

        <button className="primary-btn" onClick={openCreateForm}>
          Додати користувача
        </button>
      </div>

      <div className="filter-card">
        <div className="filter-grid users-filter-grid">
          <input
            name="search"
            value={filters.search}
            onChange={handleFilterChange}
            placeholder="Пошук: ПІБ, email, телефон, посада"
          />

          <select name="role" value={filters.role} onChange={handleFilterChange}>
            <option value="">Усі ролі</option>
            <option value="admin">Адміністратор</option>
            <option value="front_office_recruiter">Front-office рекрутер</option>
            <option value="back_office_manager">Back-office менеджер</option>
            <option value="psychologist">Психолог</option>
            <option value="tcc_worker">Працівник ТЦК</option>
            <option value="military_unit_worker">Працівник військової частини</option>
            <option value="organization_manager">Керівник організації</option>
          </select>

          <select
            name="organization_id"
            value={filters.organization_id}
            onChange={handleFilterChange}
          >
            <option value="">Усі організації</option>
            {organizations.map((org) => (
              <option key={org.id} value={org.id}>
                {org.code ? `${org.code} — ` : ""}
                {org.name}
              </option>
            ))}
          </select>

          <select
            name="is_active"
            value={filters.is_active}
            onChange={handleFilterChange}
          >
            <option value="">Усі</option>
            <option value="1">Активні</option>
            <option value="0">Неактивні</option>
          </select>
        </div>

        <div className="filter-actions">
          <button className="secondary-btn" onClick={loadUsers}>
            Застосувати
          </button>

          <button className="light-btn" onClick={clearFilters}>
            Очистити
          </button>
        </div>
      </div>

      <div className="table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Користувач</th>
              <th>Роль</th>
              <th>Організація</th>
              <th>Посада</th>
              <th>Телефон</th>
              <th>Статус</th>
              <th>Дії</th>
            </tr>
          </thead>

          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan="7" className="empty-cell">
                  Користувачів не знайдено
                </td>
              </tr>
            ) : (
              users.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.full_name}</strong>
                    <br />
                    <span className="muted-text">{item.email}</span>
                  </td>

                  <td>{getRoleLabel(item.role)}</td>

                  <td>
                    {item.organization_name
                      ? `${item.organization_code ? item.organization_code + " — " : ""}${item.organization_name}`
                      : "—"}
                  </td>

                  <td>{item.position_name || "—"}</td>
                  <td>{item.phone || "—"}</td>

                  <td>
                    {item.is_active ? (
                      <span className="status status-completed">Активний</span>
                    ) : (
                      <span className="status status-archived">Неактивний</span>
                    )}
                  </td>

                  <td>
                    <div className="table-actions">
                      <button onClick={() => openEditForm(item.id)}>
                        Редагувати
                      </button>

                      <button
                        className="danger-btn"
                        onClick={() => deactivateUser(item.id)}
                      >
                        Деактивувати
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>{editingId ? "Редагування користувача" : "Новий користувач"}</h3>

              <button className="close-btn" onClick={() => setShowForm(false)}>
                ×
              </button>
            </div>

            <form onSubmit={submitForm}>
              <div className="form-section">
                <h4>Дані користувача</h4>

                <div className="form-grid">
                  <label>
                    ПІБ *
                    <input
                      name="full_name"
                      value={form.full_name}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Email *
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Пароль {editingId ? "(залиште порожнім, якщо не змінювати)" : "*"}
                    <input
                      type="password"
                      name="password"
                      value={form.password}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Роль
                    <select
                      name="role"
                      value={form.role}
                      onChange={handleFormChange}
                    >
                      <option value="admin">Адміністратор</option>
                      <option value="front_office_recruiter">Front-office рекрутер</option>
                      <option value="back_office_manager">Back-office менеджер</option>
                      <option value="psychologist">Психолог</option>
                      <option value="tcc_worker">Працівник ТЦК</option>
                      <option value="military_unit_worker">
                        Працівник військової частини
                      </option>
                      <option value="organization_manager">Керівник організації</option>
                    </select>
                  </label>

                  <label>
                    Організація
                    <select
                      name="organization_id"
                      value={form.organization_id}
                      onChange={handleFormChange}
                    >
                      <option value="">Без організації</option>
                      {organizations.map((org) => (
                        <option key={org.id} value={org.id}>
                          {org.code ? `${org.code} — ` : ""}
                          {org.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Посада
                    <input
                      name="position_name"
                      value={form.position_name}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Телефон
                    <input
                      name="phone"
                      value={form.phone}
                      onChange={handleFormChange}
                    />
                  </label>
                </div>

                <label className="checkbox-simple form-checkbox">
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={form.is_active}
                    onChange={handleFormChange}
                  />
                  Користувач активний
                </label>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="light-btn"
                  onClick={() => setShowForm(false)}
                >
                  Скасувати
                </button>

                <button type="submit" className="primary-btn">
                  Зберегти
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default UsersPage;