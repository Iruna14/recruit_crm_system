import { useEffect, useState } from "react";
import api from "../api";

const emptyForm = {
  recruit_id: "",
  target_organization_id: "",
  position_id: "",
  application_type: "to_military_unit",
  status: "pending",
  recommendation_letter_number: "",
  recommendation_letter_issue_date: "",
  recommendation_letter_file_path: "",
  recruiter_comment: "",
  tcc_comment: "",
  unit_comment: ""
};

function Applications() {
  const [applications, setApplications] = useState([]);
  const [recruits, setRecruits] = useState([]);
  const [positions, setPositions] = useState([]);
  const [organizations, setOrganizations] = useState([]);

  const [filters, setFilters] = useState({
    search: "",
    status: "",
    application_type: "",
    target_organization_id: ""
  });

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [selectedRecruit, setSelectedRecruit] = useState(null);
  const [showRecruitInfo, setShowRecruitInfo] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const role = user?.role;

  const canCreateApplication = [
    "admin",
    "organization_manager",
    "front_office_recruiter",
    "back_office_manager",
    "military_unit_worker"
  ].includes(role);

  const canEditApplication = [
    "admin",
    "organization_manager",
    "back_office_manager",
    "tcc_worker",
    "military_unit_worker"
  ].includes(role);

  const canDeleteApplication = role === "admin";

  useEffect(() => {
    loadApplications();
    loadRecruits();
    loadPositions();
    loadOrganizations();
  }, []);

  const loadApplications = async () => {
    try {
      const response = await api.get("/applications", {
        params: filters
      });

      setApplications(response.data);
    } catch (error) {
      console.error(error);
      alert("Помилка завантаження заявок");
    }
  };

  const loadRecruits = async () => {
    try {
      const response = await api.get("/recruits");
      setRecruits(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const loadPositions = async () => {
    try {
      const response = await api.get("/positions");
      setPositions(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const loadOrganizations = async () => {
    try {
      const response = await api.get("/applications/organizations");
      setOrganizations(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const openRecruitInfo = async (recruitId) => {
    try {
      const response = await api.get(`/recruits/${recruitId}`);
      setSelectedRecruit(response.data);
      setShowRecruitInfo(true);
    } catch (error) {
      console.error(error);
      alert("Помилка завантаження інформації про рекрута");
    }
  };

  const closeRecruitInfo = () => {
    setSelectedRecruit(null);
    setShowRecruitInfo(false);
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
      status: "",
      application_type: "",
      target_organization_id: ""
    });

    setTimeout(() => {
      loadApplications();
    }, 0);
  };

  const openCreateForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const openEditForm = async (id) => {
    try {
      const response = await api.get(`/applications/${id}`);
      const item = response.data;

      setForm({
        recruit_id: item.recruit_id || "",
        target_organization_id: item.target_organization_id || "",
        position_id: item.position_id || "",
        application_type: item.application_type || "to_military_unit",
        status: item.status || "pending",
        recommendation_letter_number: item.recommendation_letter_number || "",
        recommendation_letter_issue_date: item.recommendation_letter_issue_date
          ? item.recommendation_letter_issue_date.slice(0, 10)
          : "",
        recommendation_letter_file_path:
          item.recommendation_letter_file_path || "",
        recruiter_comment: item.recruiter_comment || "",
        tcc_comment: item.tcc_comment || "",
        unit_comment: item.unit_comment || ""
      });

      setEditingId(id);
      setShowForm(true);
    } catch (error) {
      console.error(error);
      alert("Помилка відкриття заявки");
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const submitForm = async (e) => {
    e.preventDefault();

    try {
      if (!form.recruit_id) {
        alert("Оберіть рекрута");
        return;
      }

      if (!form.target_organization_id) {
        alert("Оберіть організацію-отримувача");
        return;
      }

      if (editingId) {
        await api.put(`/applications/${editingId}`, form);
        alert("Заявку оновлено");
      } else {
        await api.post("/applications", form);
        alert("Заявку створено");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      loadApplications();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Помилка збереження заявки");
    }
  };

  const deleteApplication = async (id) => {
    if (!window.confirm("Видалити заявку?")) {
      return;
    }

    try {
      await api.delete(`/applications/${id}`);
      alert("Заявку видалено");
      loadApplications();
    } catch (error) {
      console.error(error);
      alert("Помилка видалення заявки");
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "pending":
        return "Очікує";
      case "in_review":
        return "На розгляді";
      case "approved":
        return "Схвалено";
      case "rejected":
        return "Відхилено";
      case "redirected":
        return "Переадресовано";
      case "closed":
        return "Закрито";
      default:
        return status || "—";
    }
  };

  const getApplicationTypeLabel = (type) => {
    switch (type) {
      case "to_recruiting_center":
        return "До рекрутингового центру";
      case "to_tcc":
        return "До ТЦК";
      case "to_military_unit":
        return "До військової частини";
      default:
        return type || "—";
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";
    return String(date).slice(0, 10);
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Заявки</h2>
          <p>Передача рекрутів між організаціями, ТЦК та військовими частинами</p>
        </div>

        {canCreateApplication && (
          <button className="primary-btn" onClick={openCreateForm}>
            Створити заявку
          </button>
        )}
      </div>

      <div className="filter-card">
        <div className="filter-grid applications-filter-grid">
          <input
            name="search"
            value={filters.search}
            onChange={handleFilterChange}
            placeholder="Пошук: рекрут, телефон, посада, частина"
          />

          <select name="status" value={filters.status} onChange={handleFilterChange}>
            <option value="">Усі статуси</option>
            <option value="pending">Очікує</option>
            <option value="in_review">На розгляді</option>
            <option value="approved">Схвалено</option>
            <option value="rejected">Відхилено</option>
            <option value="redirected">Переадресовано</option>
            <option value="closed">Закрито</option>
          </select>

          <select
            name="application_type"
            value={filters.application_type}
            onChange={handleFilterChange}
          >
            <option value="">Усі типи</option>
            <option value="to_recruiting_center">До рекрут. центру</option>
            <option value="to_tcc">До ТЦК</option>
            <option value="to_military_unit">До військової частини</option>
          </select>

          <select
            name="target_organization_id"
            value={filters.target_organization_id}
            onChange={handleFilterChange}
          >
            <option value="">Усі отримувачі</option>
            {organizations.map((org) => (
              <option key={org.id} value={org.id}>
                {org.code ? `${org.code} — ` : ""}
                {org.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-actions">
          <button className="secondary-btn" onClick={loadApplications}>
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
              <th>Рекрут</th>
              <th>Посада</th>
              <th>Звідки</th>
              <th>Куди</th>
              <th>Тип</th>
              <th>Статус</th>
              <th>Дата</th>
              <th>Дії</th>
            </tr>
          </thead>

          <tbody>
            {applications.length === 0 ? (
              <tr>
                <td colSpan="8" className="empty-cell">
                  Заявок не знайдено
                </td>
              </tr>
            ) : (
              applications.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.recruit_name}</strong>
                    <br />
                    <span className="muted-text">{item.recruit_phone || "—"}</span>
                  </td>

                  <td>{item.position_title || "—"}</td>

                  <td>
                    {item.from_organization_code
                      ? `${item.from_organization_code} — ${item.from_organization_name}`
                      : item.from_organization_name || "—"}
                  </td>

                  <td>
                    {item.target_organization_code
                      ? `${item.target_organization_code} — ${item.target_organization_name}`
                      : item.target_organization_name || "—"}
                  </td>

                  <td>{getApplicationTypeLabel(item.application_type)}</td>

                  <td>
                    <span className={`application-status app-${item.status}`}>
                      {getStatusLabel(item.status)}
                    </span>
                  </td>

                  <td>{formatDate(item.created_at)}</td>

                  <td>
                    <div className="table-actions">
                      <button
                        className="info-btn"
                        onClick={() => openRecruitInfo(item.recruit_id)}
                      >
                        Інформація
                      </button>

                      {canEditApplication && (
                        <button onClick={() => openEditForm(item.id)}>
                          Редагувати
                        </button>
                      )}

                      {canDeleteApplication && (
                        <button
                          className="danger-btn"
                          onClick={() => deleteApplication(item.id)}
                        >
                          Видалити
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showRecruitInfo && selectedRecruit && (
        <div className="modal-backdrop">
          <div className="modal large-modal">
            <div className="modal-header">
              <h3>Повна інформація про рекрута</h3>

              <button className="close-btn" onClick={closeRecruitInfo}>
                ×
              </button>
            </div>

            <div className="modal-body">
              <div className="form-section">
                <h4>Основні дані</h4>

                <div className="form-grid">
                  <label>
                    ПІБ
                    <input value={selectedRecruit.full_name || "—"} readOnly />
                  </label>

                  <label>
                    Дата народження
                    <input value={formatDate(selectedRecruit.birth_date)} readOnly />
                  </label>

                  <label>
                    РНОКПП
                    <input value={selectedRecruit.rnokpp || "—"} readOnly />
                  </label>

                  <label>
                    Телефон
                    <input value={selectedRecruit.phone || "—"} readOnly />
                  </label>

                  <label>
                    Email
                    <input value={selectedRecruit.email || "—"} readOnly />
                  </label>

                  <label>
                    Статус профілю
                    <input value={selectedRecruit.profile_status || "—"} readOnly />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h4>Адреса</h4>

                <div className="form-grid">
                  <label>
                    Область
                    <input value={selectedRecruit.region || "—"} readOnly />
                  </label>

                  <label>
                    Район
                    <input value={selectedRecruit.district || "—"} readOnly />
                  </label>

                  <label>
                    Місто
                    <input value={selectedRecruit.city || "—"} readOnly />
                  </label>

                  <label>
                    Адреса
                    <input value={selectedRecruit.address || "—"} readOnly />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h4>Освіта та досвід</h4>

                <div className="form-grid">
                  <label>
                    Освіта
                    <input value={selectedRecruit.education || "—"} readOnly />
                  </label>

                  <label>
                    Спеціальність
                    <input value={selectedRecruit.specialty || "—"} readOnly />
                  </label>

                  <label>
                    Бажана посада
                    <input value={selectedRecruit.desired_position || "—"} readOnly />
                  </label>

                  <label>
                    Джерело
                    <input value={selectedRecruit.source_type || "—"} readOnly />
                  </label>
                </div>

                <label>
                  Досвід роботи
                  <textarea value={selectedRecruit.work_experience || "—"} readOnly />
                </label>

                <label>
                  Військовий досвід
                  <textarea value={selectedRecruit.military_experience || "—"} readOnly />
                </label>

                <label>
                  Додаткова інформація
                  <textarea value={selectedRecruit.additional_info || "—"} readOnly />
                </label>
              </div>

              <div className="form-section">
                <h4>Службова інформація</h4>

                <div className="form-grid">
                  <label>
                    Рекрутер
                    <input value={selectedRecruit.recruiter_name || "—"} readOnly />
                  </label>

                  <label>
                    Організація
                    <input value={selectedRecruit.organization_name || "—"} readOnly />
                  </label>

                  <label>
                    Дата створення
                    <input value={formatDate(selectedRecruit.created_at)} readOnly />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h4>Навички</h4>

                {selectedRecruit.skills?.length > 0 ? (
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Категорія</th>
                        <th>Навичка</th>
                        <th>Рівень</th>
                      </tr>
                    </thead>

                    <tbody>
                      {selectedRecruit.skills.map((skill) => (
                        <tr key={`${skill.id}-${skill.level}`}>
                          <td>{skill.category_name || "—"}</td>
                          <td>{skill.name || "—"}</td>
                          <td>{skill.level || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="muted-text">Навички не вказані</p>
                )}
              </div>

              <div className="form-section">
                <h4>Водійські категорії</h4>

                {selectedRecruit.driver_categories?.length > 0 ? (
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Код</th>
                        <th>Назва</th>
                      </tr>
                    </thead>

                    <tbody>
                      {selectedRecruit.driver_categories.map((category) => (
                        <tr key={category.id}>
                          <td>{category.code || "—"}</td>
                          <td>{category.name || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="muted-text">Водійські категорії не вказані</p>
                )}
              </div>

              <div className="modal-actions">
                <button className="light-btn" onClick={closeRecruitInfo}>
                  Закрити
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showForm && (
        <div className="modal-backdrop">
          <div className="modal large-modal">
            <div className="modal-header">
              <h3>{editingId ? "Редагування заявки" : "Нова заявка"}</h3>

              <button className="close-btn" onClick={() => setShowForm(false)}>
                ×
              </button>
            </div>

            <form onSubmit={submitForm}>
              <div className="form-section">
                <h4>Основні дані заявки</h4>

                <div className="form-grid">
                  <label>
                    Рекрут *
                    <select
                      name="recruit_id"
                      value={form.recruit_id}
                      onChange={handleFormChange}
                    >
                      <option value="">Оберіть рекрута</option>
                      {recruits.map((recruit) => (
                        <option key={recruit.id} value={recruit.id}>
                          {recruit.full_name}
                          {recruit.phone ? ` — ${recruit.phone}` : ""}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Посада
                    <select
                      name="position_id"
                      value={form.position_id}
                      onChange={handleFormChange}
                    >
                      <option value="">Без посади</option>
                      {positions.map((position) => (
                        <option key={position.id} value={position.id}>
                          {position.title}
                          {position.organization_code
                            ? ` — ${position.organization_code}`
                            : ""}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Організація-отримувач *
                    <select
                      name="target_organization_id"
                      value={form.target_organization_id}
                      onChange={handleFormChange}
                    >
                      <option value="">Оберіть організацію</option>
                      {organizations.map((org) => (
                        <option key={org.id} value={org.id}>
                          {org.code ? `${org.code} — ` : ""}
                          {org.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Тип заявки
                    <select
                      name="application_type"
                      value={form.application_type}
                      onChange={handleFormChange}
                    >
                      <option value="to_recruiting_center">
                        До рекрутингового центру
                      </option>
                      <option value="to_tcc">До ТЦК</option>
                      <option value="to_military_unit">
                        До військової частини
                      </option>
                    </select>
                  </label>

                  <label>
                    Статус
                    <select
                      name="status"
                      value={form.status}
                      onChange={handleFormChange}
                    >
                      <option value="pending">Очікує</option>
                      <option value="in_review">На розгляді</option>
                      <option value="approved">Схвалено</option>
                      <option value="rejected">Відхилено</option>
                      <option value="redirected">Переадресовано</option>
                      <option value="closed">Закрито</option>
                    </select>
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h4>Рекомендаційний лист</h4>

                <div className="form-grid">
                  <label>
                    Номер листа
                    <input
                      name="recommendation_letter_number"
                      value={form.recommendation_letter_number}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Дата видачі
                    <input
                      type="date"
                      name="recommendation_letter_issue_date"
                      value={form.recommendation_letter_issue_date}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Шлях до файлу
                    <input
                      name="recommendation_letter_file_path"
                      value={form.recommendation_letter_file_path}
                      onChange={handleFormChange}
                      placeholder="/uploads/recommendations/file.pdf"
                    />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h4>Коментарі</h4>

                <div className="form-grid">
                  <label>
                    Коментар рекрутера
                    <textarea
                      name="recruiter_comment"
                      value={form.recruiter_comment}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Коментар ТЦК
                    <textarea
                      name="tcc_comment"
                      value={form.tcc_comment}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Коментар військової частини
                    <textarea
                      name="unit_comment"
                      value={form.unit_comment}
                      onChange={handleFormChange}
                    />
                  </label>
                </div>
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

export default Applications;