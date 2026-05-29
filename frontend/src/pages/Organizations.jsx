import { useEffect, useState } from "react";
import api from "../api";

const emptyForm = {
  organization_type: "military_unit",
  name: "",
  code: "",
  region: "",
  district: "",
  city: "",
  address: "",
  phone: "",
  email: "",
  description: "",
  is_active: true,
  responsibles: [],
  created_by: 1,
  updated_by: 1
};

function Organizations() {
  const [organizations, setOrganizations] = useState([]);
  const [users, setUsers] = useState([]);

  const [filters, setFilters] = useState({
    search: "",
    organization_type: "",
    region: "",
    city: "",
    is_active: ""
  });

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadOrganizations();
    loadUsers();
  }, []);

  const loadOrganizations = async () => {
    try {
      const response = await api.get("/organizations", {
        params: filters
      });

      setOrganizations(response.data);
    } catch (error) {
      console.error(error);
      alert("Помилка завантаження організацій");
    }
  };

  const loadUsers = async () => {
    try {
      const response = await api.get("/organizations/users");
      setUsers(response.data);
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
      organization_type: "",
      region: "",
      city: "",
      is_active: ""
    });

    setTimeout(() => {
      loadOrganizations();
    }, 0);
  };

  const openCreateForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const openEditForm = async (id) => {
    try {
      const response = await api.get(`/organizations/${id}`);
      const item = response.data;

      setForm({
        organization_type: item.organization_type || "military_unit",
        name: item.name || "",
        code: item.code || "",
        region: item.region || "",
        district: item.district || "",
        city: item.city || "",
        address: item.address || "",
        phone: item.phone || "",
        email: item.email || "",
        description: item.description || "",
        is_active: Boolean(item.is_active),
        responsibles: item.responsibles.map((resp) => ({
          user_id: resp.user_id,
          responsibility_type: resp.responsibility_type
        })),
        created_by: 1,
        updated_by: 1
      });

      setEditingId(id);
      setShowForm(true);
    } catch (error) {
      console.error(error);
      alert("Помилка відкриття організації");
    }
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const addResponsible = () => {
    setForm((prev) => ({
      ...prev,
      responsibles: [
        ...prev.responsibles,
        {
          user_id: "",
          responsibility_type: "main_responsible"
        }
      ]
    }));
  };

  const updateResponsible = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      responsibles: prev.responsibles.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const removeResponsible = (index) => {
    setForm((prev) => ({
      ...prev,
      responsibles: prev.responsibles.filter((_, i) => i !== index)
    }));
  };

  const submitForm = async (e) => {
    e.preventDefault();

    try {
      if (!form.name.trim()) {
        alert("Вкажіть назву організації");
        return;
      }

      const cleanForm = {
        ...form,
        responsibles: form.responsibles.filter((item) => item.user_id)
      };

      if (editingId) {
        await api.put(`/organizations/${editingId}`, cleanForm);
        alert("Організацію оновлено");
      } else {
        await api.post("/organizations", cleanForm);
        alert("Організацію створено");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      loadOrganizations();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Помилка збереження організації");
    }
  };

  const deleteOrganization = async (id) => {
    if (!window.confirm("Видалити організацію?")) {
      return;
    }

    try {
      await api.delete(`/organizations/${id}`);
      alert("Організацію видалено");
      loadOrganizations();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Помилка видалення організації");
    }
  };

  const getOrganizationTypeLabel = (type) => {
    switch (type) {
      case "recruiting_center":
        return "Рекрутинговий центр";
      case "tcc":
        return "ТЦК";
      case "military_unit":
        return "Військова частина";
      default:
        return type;
    }
  };

  const getResponsibilityLabel = (type) => {
    switch (type) {
      case "main_responsible":
        return "Основний відповідальний";
      case "deputy":
        return "Заступник";
      case "contact_person":
        return "Контактна особа";
      default:
        return type;
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Організації</h2>
          <p>Рекрутингові центри, ТЦК, військові частини та відповідальні особи</p>
        </div>

        <button className="primary-btn" onClick={openCreateForm}>
          Додати організацію
        </button>
      </div>

      <div className="filter-card">
        <div className="filter-grid organizations-filter-grid">
          <input
            name="search"
            value={filters.search}
            onChange={handleFilterChange}
            placeholder="Пошук: назва, код, телефон, email"
          />

          <select
            name="organization_type"
            value={filters.organization_type}
            onChange={handleFilterChange}
          >
            <option value="">Усі типи</option>
            <option value="recruiting_center">Рекрутинговий центр</option>
            <option value="tcc">ТЦК</option>
            <option value="military_unit">Військова частина</option>
          </select>

          <input
            name="region"
            value={filters.region}
            onChange={handleFilterChange}
            placeholder="Область"
          />

          <input
            name="city"
            value={filters.city}
            onChange={handleFilterChange}
            placeholder="Місто"
          />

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
          <button className="secondary-btn" onClick={loadOrganizations}>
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
              <th>Назва</th>
              <th>Тип</th>
              <th>Код</th>
              <th>Місто</th>
              <th>Контакти</th>
              <th>Відповідальні</th>
              <th>Статус</th>
              <th>Дії</th>
            </tr>
          </thead>

          <tbody>
            {organizations.length === 0 ? (
              <tr>
                <td colSpan="8" className="empty-cell">
                  Організацій не знайдено
                </td>
              </tr>
            ) : (
              organizations.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.name}</strong>
                    <br />
                    <span className="muted-text">{item.address || "адресу не вказано"}</span>
                  </td>

                  <td>{getOrganizationTypeLabel(item.organization_type)}</td>
                  <td>{item.code || "—"}</td>
                  <td>{item.city || "—"}</td>

                  <td>
                    {item.phone || "—"}
                    <br />
                    <span className="muted-text">{item.email || "—"}</span>
                  </td>

                  <td>{item.responsible_names || "—"}</td>

                  <td>
                    {item.is_active ? (
                      <span className="status status-completed">Активна</span>
                    ) : (
                      <span className="status status-archived">Неактивна</span>
                    )}
                  </td>

                  <td>
                    <div className="table-actions">
                      <button onClick={() => openEditForm(item.id)}>
                        Редагувати
                      </button>

                      <button
                        className="danger-btn"
                        onClick={() => deleteOrganization(item.id)}
                      >
                        Видалити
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
          <div className="modal large-modal">
            <div className="modal-header">
              <h3>{editingId ? "Редагування організації" : "Нова організація"}</h3>

              <button className="close-btn" onClick={() => setShowForm(false)}>
                ×
              </button>
            </div>

            <form onSubmit={submitForm}>
              <div className="form-section">
                <h4>Основна інформація</h4>

                <div className="form-grid">
                  <label>
                    Тип організації
                    <select
                      name="organization_type"
                      value={form.organization_type}
                      onChange={handleFormChange}
                    >
                      <option value="recruiting_center">Рекрутинговий центр</option>
                      <option value="tcc">ТЦК</option>
                      <option value="military_unit">Військова частина</option>
                    </select>
                  </label>

                  <label>
                    Назва *
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Код
                    <input
                      name="code"
                      value={form.code}
                      onChange={handleFormChange}
                      placeholder="Наприклад: А0001"
                    />
                  </label>

                  <label>
                    Область
                    <input
                      name="region"
                      value={form.region}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Район
                    <input
                      name="district"
                      value={form.district}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Місто
                    <input
                      name="city"
                      value={form.city}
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

                  <label>
                    Email
                    <input
                      name="email"
                      value={form.email}
                      onChange={handleFormChange}
                    />
                  </label>
                </div>

                <label className="full-label">
                  Адреса
                  <input
                    name="address"
                    value={form.address}
                    onChange={handleFormChange}
                  />
                </label>

                <label className="full-label">
                  Опис
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleFormChange}
                  />
                </label>

                <label className="checkbox-simple form-checkbox">
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={form.is_active}
                    onChange={handleFormChange}
                  />
                  Організація активна
                </label>
              </div>

              <div className="form-section">
                <div className="section-title-row">
                  <h4>Відповідальні особи</h4>

                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={addResponsible}
                  >
                    Додати відповідального
                  </button>
                </div>

                {form.responsibles.length === 0 ? (
                  <p className="muted-text">
                    Відповідальні особи ще не додані
                  </p>
                ) : (
                  <div className="responsibles-list">
                    {form.responsibles.map((item, index) => (
                      <div className="responsible-row" key={index}>
                        <select
                          value={item.user_id}
                          onChange={(e) =>
                            updateResponsible(index, "user_id", e.target.value)
                          }
                        >
                          <option value="">Оберіть користувача</option>
                          {users.map((user) => (
                            <option key={user.id} value={user.id}>
                              {user.full_name} — {user.email}
                            </option>
                          ))}
                        </select>

                        <select
                          value={item.responsibility_type}
                          onChange={(e) =>
                            updateResponsible(
                              index,
                              "responsibility_type",
                              e.target.value
                            )
                          }
                        >
                          <option value="main_responsible">
                            {getResponsibilityLabel("main_responsible")}
                          </option>
                          <option value="deputy">
                            {getResponsibilityLabel("deputy")}
                          </option>
                          <option value="contact_person">
                            {getResponsibilityLabel("contact_person")}
                          </option>
                        </select>

                        <button
                          type="button"
                          className="danger-btn small-btn"
                          onClick={() => removeResponsible(index)}
                        >
                          Видалити
                        </button>
                      </div>
                    ))}
                  </div>
                )}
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

export default Organizations;