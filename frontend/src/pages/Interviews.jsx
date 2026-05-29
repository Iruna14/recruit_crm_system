import { useEffect, useState } from "react";
import api from "../api";

const emptyForm = {
  application_id: "",
  interviewer_id: "",
  interview_type: "hr_screening",
  format: "offline",
  scheduled_at: "",
  status: "scheduled",
  feedback_notes: "",
  is_successful: "",
  created_by: 1,
  updated_by: 1
};

function Interviews() {
  const [interviews, setInterviews] = useState([]);
  const [applications, setApplications] = useState([]);
  const [interviewers, setInterviewers] = useState([]);

  const [filters, setFilters] = useState({
    search: "",
    status: "",
    interview_type: "",
    format: "",
    interviewer_id: "",
    date_from: "",
    date_to: ""
  });

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadInterviews();
    loadApplications();
    loadInterviewers();
  }, []);

  const loadInterviews = async () => {
    try {
      const response = await api.get("/interviews", {
        params: filters
      });

      setInterviews(response.data);
    } catch (error) {
      console.error(error);
      alert("Помилка завантаження співбесід");
    }
  };

  const loadApplications = async () => {
    try {
      const response = await api.get("/interviews/applications");
      setApplications(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const loadInterviewers = async () => {
    try {
      const response = await api.get("/interviews/interviewers");
      setInterviewers(response.data);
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
      status: "",
      interview_type: "",
      format: "",
      interviewer_id: "",
      date_from: "",
      date_to: ""
    });

    setTimeout(() => {
      loadInterviews();
    }, 0);
  };

  const openCreateForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const toDateTimeLocal = (value) => {
    if (!value) return "";
    return value.slice(0, 16);
  };

  const openEditForm = async (id) => {
    try {
      const response = await api.get(`/interviews/${id}`);
      const item = response.data;

      setForm({
        application_id: item.application_id || "",
        interviewer_id: item.interviewer_id || "",
        interview_type: item.interview_type || "hr_screening",
        format: item.format || "offline",
        scheduled_at: toDateTimeLocal(item.scheduled_at),
        status: item.status || "scheduled",
        feedback_notes: item.feedback_notes || "",
        is_successful:
          item.is_successful === null || item.is_successful === undefined
            ? ""
            : String(item.is_successful),
        created_by: 1,
        updated_by: 1
      });

      setEditingId(id);
      setShowForm(true);
    } catch (error) {
      console.error(error);
      alert("Помилка відкриття співбесіди");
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
      if (!form.application_id) {
        alert("Оберіть заявку");
        return;
      }

      if (!form.interviewer_id) {
        alert("Оберіть відповідального");
        return;
      }

      if (!form.scheduled_at) {
        alert("Вкажіть дату та час співбесіди");
        return;
      }

      if (editingId) {
        await api.put(`/interviews/${editingId}`, form);
        alert("Співбесіду оновлено");
      } else {
        await api.post("/interviews", form);
        alert("Співбесіду створено");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      loadInterviews();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Помилка збереження співбесіди");
    }
  };

  const deleteInterview = async (id) => {
    if (!window.confirm("Видалити співбесіду?")) {
      return;
    }

    try {
      await api.delete(`/interviews/${id}`);
      alert("Співбесіду видалено");
      loadInterviews();
    } catch (error) {
      console.error(error);
      alert("Помилка видалення співбесіди");
    }
  };

  const getInterviewTypeLabel = (type) => {
    switch (type) {
      case "hr_screening":
        return "HR-скринінг";
      case "psychological_assessment":
        return "Психологічна оцінка";
      case "commander_interview":
        return "Співбесіда з командиром";
      default:
        return type;
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "scheduled":
        return "Запланована";
      case "completed":
        return "Проведена";
      case "cancelled":
        return "Скасована";
      case "rescheduled":
        return "Перенесена";
      default:
        return status;
    }
  };

  const getApplicationText = (item) => {
    const position = item.position_title || "без посади";
    const org = item.organization_code
      ? `${item.organization_code} — ${item.organization_name}`
      : item.organization_name;

    return `${item.recruit_name} / ${position} / ${org}`;
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Співбесіди</h2>
          <p>Планування HR-скринінгу, психологічної оцінки та співбесіди з командиром</p>
        </div>

        <button className="primary-btn" onClick={openCreateForm}>
          Запланувати співбесіду
        </button>
      </div>

      <div className="filter-card">
        <div className="filter-grid interviews-filter-grid">
          <input
            name="search"
            value={filters.search}
            onChange={handleFilterChange}
            placeholder="Пошук: рекрут, телефон, посада, частина"
          />

          <select name="status" value={filters.status} onChange={handleFilterChange}>
            <option value="">Усі статуси</option>
            <option value="scheduled">Запланована</option>
            <option value="completed">Проведена</option>
            <option value="cancelled">Скасована</option>
            <option value="rescheduled">Перенесена</option>
          </select>

          <select
            name="interview_type"
            value={filters.interview_type}
            onChange={handleFilterChange}
          >
            <option value="">Усі типи</option>
            <option value="hr_screening">HR-скринінг</option>
            <option value="psychological_assessment">Психологічна оцінка</option>
            <option value="commander_interview">Співбесіда з командиром</option>
          </select>

          <select name="format" value={filters.format} onChange={handleFilterChange}>
            <option value="">Усі формати</option>
            <option value="online">Онлайн</option>
            <option value="offline">Офлайн</option>
          </select>

          <input
            type="date"
            name="date_from"
            value={filters.date_from}
            onChange={handleFilterChange}
          />

          <input
            type="date"
            name="date_to"
            value={filters.date_to}
            onChange={handleFilterChange}
          />
        </div>

        <div className="filter-actions">
          <button className="secondary-btn" onClick={loadInterviews}>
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
              <th>Посада / частина</th>
              <th>Тип</th>
              <th>Формат</th>
              <th>Дата і час</th>
              <th>Відповідальний</th>
              <th>Статус</th>
              <th>Результат</th>
              <th>Дії</th>
            </tr>
          </thead>

          <tbody>
            {interviews.length === 0 ? (
              <tr>
                <td colSpan="9" className="empty-cell">
                  Співбесід не знайдено
                </td>
              </tr>
            ) : (
              interviews.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.recruit_name}</strong>
                    <br />
                    <span className="muted-text">{item.recruit_phone || "—"}</span>
                  </td>

                  <td>
                    {item.position_title || "—"}
                    <br />
                    <span className="muted-text">
                      {item.target_organization_code
                        ? `${item.target_organization_code} — ${item.target_organization_name}`
                        : item.target_organization_name}
                    </span>
                  </td>

                  <td>{getInterviewTypeLabel(item.interview_type)}</td>
                  <td>{item.format === "online" ? "Онлайн" : "Офлайн"}</td>
                  <td>{item.scheduled_at ? item.scheduled_at.slice(0, 16).replace("T", " ") : "—"}</td>
                  <td>{item.interviewer_name}</td>

                  <td>
                    <span className={`interview-status interview-${item.status}`}>
                      {getStatusLabel(item.status)}
                    </span>
                  </td>

                  <td>
                    {item.is_successful === null ? (
                      <span className="muted-text">—</span>
                    ) : item.is_successful ? (
                      <span className="status status-completed">Успішно</span>
                    ) : (
                      <span className="status status-archived">Неуспішно</span>
                    )}
                  </td>

                  <td>
                    <div className="table-actions">
                      <button onClick={() => openEditForm(item.id)}>
                        Редагувати
                      </button>

                      <button
                        className="danger-btn"
                        onClick={() => deleteInterview(item.id)}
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
              <h3>{editingId ? "Редагування співбесіди" : "Нова співбесіда"}</h3>

              <button className="close-btn" onClick={() => setShowForm(false)}>
                ×
              </button>
            </div>

            <form onSubmit={submitForm}>
              <div className="form-section">
                <h4>Основні дані</h4>

                <div className="form-grid">
                  <label>
                    Заявка *
                    <select
                      name="application_id"
                      value={form.application_id}
                      onChange={handleFormChange}
                    >
                      <option value="">Оберіть заявку</option>
                      {applications.map((item) => (
                        <option key={item.id} value={item.id}>
                          {getApplicationText(item)}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Відповідальний *
                    <select
                      name="interviewer_id"
                      value={form.interviewer_id}
                      onChange={handleFormChange}
                    >
                      <option value="">Оберіть користувача</option>
                      {interviewers.map((user) => (
                        <option key={user.id} value={user.id}>
                          {user.full_name} — {user.role}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Тип співбесіди
                    <select
                      name="interview_type"
                      value={form.interview_type}
                      onChange={handleFormChange}
                    >
                      <option value="hr_screening">HR-скринінг</option>
                      <option value="psychological_assessment">
                        Психологічна оцінка
                      </option>
                      <option value="commander_interview">
                        Співбесіда з командиром
                      </option>
                    </select>
                  </label>

                  <label>
                    Формат
                    <select
                      name="format"
                      value={form.format}
                      onChange={handleFormChange}
                    >
                      <option value="offline">Офлайн</option>
                      <option value="online">Онлайн</option>
                    </select>
                  </label>

                  <label>
                    Дата і час *
                    <input
                      type="datetime-local"
                      name="scheduled_at"
                      value={form.scheduled_at}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Статус
                    <select
                      name="status"
                      value={form.status}
                      onChange={handleFormChange}
                    >
                      <option value="scheduled">Запланована</option>
                      <option value="completed">Проведена</option>
                      <option value="cancelled">Скасована</option>
                      <option value="rescheduled">Перенесена</option>
                    </select>
                  </label>

                  <label>
                    Результат
                    <select
                      name="is_successful"
                      value={form.is_successful}
                      onChange={handleFormChange}
                    >
                      <option value="">Не визначено</option>
                      <option value="1">Успішно</option>
                      <option value="0">Неуспішно</option>
                    </select>
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h4>Коментар / висновок</h4>

                <label className="full-label">
                  Нотатки за результатом співбесіди
                  <textarea
                    name="feedback_notes"
                    value={form.feedback_notes}
                    onChange={handleFormChange}
                    placeholder="Коротко опишіть результат, зауваження, рекомендації..."
                  />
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

export default Interviews;