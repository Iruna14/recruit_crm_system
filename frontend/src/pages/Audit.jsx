import { useEffect, useState } from "react";
import api from "../api";

function Audit() {
  const [logs, setLogs] = useState([]);
  const [expandedId, setExpandedId] = useState(null);

  const [filters, setFilters] = useState({
    search: "",
    action: "",
    entity_type: "",
    date_from: "",
    date_to: ""
  });

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    try {
      const response = await api.get("/audit", {
        params: filters
      });

      setLogs(response.data);
    } catch (error) {
      console.error(error);
      alert("Помилка завантаження аудиту");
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
      action: "",
      entity_type: "",
      date_from: "",
      date_to: ""
    });

    setTimeout(() => {
      loadLogs();
    }, 0);
  };

  const deleteLog = async (id) => {
    if (!window.confirm("Видалити запис аудиту?")) {
      return;
    }

    try {
      await api.delete(`/audit/${id}`);
      alert("Запис аудиту видалено");
      loadLogs();
    } catch (error) {
      console.error(error);
      alert("Помилка видалення запису аудиту");
    }
  };

  const getActionLabel = (action) => {
    switch (action) {
      case "CREATE":
        return "Створення";
      case "UPDATE":
        return "Оновлення";
      case "DELETE":
        return "Видалення";
      case "SCREENING_RUN":
        return "Скринінг рекрута";
      case "SCREENING_RUN_ALL":
        return "Загальний скринінг";
      default:
        return action;
    }
  };

  const getEntityLabel = (entity) => {
    switch (entity) {
      case "recruit":
        return "Рекрут";
      case "position":
        return "Посада";
      case "application":
        return "Заявка";
      case "interview":
        return "Співбесіда";
      case "organization":
        return "Організація";
      case "user":
        return "Користувач";
      case "screening":
        return "Скринінг";
      case "recruit_health":
        return "Медичний профіль";
      case "psychological_profile":
        return "Психологічний профіль";
      case "military_accounting_data":
        return "Військовий облік";
      case "recruit_document":
        return "Документ рекрута";
      case "recruit_note":
        return "Нотатка рекрута";
      default:
        return entity;
    }
  };

  const renderJson = (data) => {
    if (!data) {
      return <span className="muted-text">Даних немає</span>;
    }

    return (
      <pre className="json-box">
        {JSON.stringify(data, null, 2)}
      </pre>
    );
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Аудит</h2>
          <p>Журнал дій користувачів у CRM-системі</p>
        </div>
      </div>

      <div className="filter-card">
        <div className="filter-grid audit-filter-grid">
          <input
            name="search"
            value={filters.search}
            onChange={handleFilterChange}
            placeholder="Пошук: користувач, email, організація, дія"
          />

          <select
            name="action"
            value={filters.action}
            onChange={handleFilterChange}
          >
            <option value="">Усі дії</option>
            <option value="CREATE">Створення</option>
            <option value="UPDATE">Оновлення</option>
            <option value="DELETE">Видалення</option>
            <option value="SCREENING_RUN">Скринінг рекрута</option>
            <option value="SCREENING_RUN_ALL">Загальний скринінг</option>
          </select>

          <select
            name="entity_type"
            value={filters.entity_type}
            onChange={handleFilterChange}
          >
            <option value="">Усі сутності</option>
            <option value="recruit">Рекрут</option>
            <option value="position">Посада</option>
            <option value="application">Заявка</option>
            <option value="interview">Співбесіда</option>
            <option value="organization">Організація</option>
            <option value="user">Користувач</option>
            <option value="screening">Скринінг</option>
            <option value="recruit_health">Медичний профіль</option>
            <option value="psychological_profile">Психологічний профіль</option>
            <option value="military_accounting_data">Військовий облік</option>
            <option value="recruit_document">Документ</option>
            <option value="recruit_note">Нотатка</option>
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
          <button className="secondary-btn" onClick={loadLogs}>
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
              <th>Дата</th>
              <th>Користувач</th>
              <th>Організація</th>
              <th>Дія</th>
              <th>Сутність</th>
              <th>ID запису</th>
              <th>IP</th>
              <th>Дії</th>
            </tr>
          </thead>

          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan="8" className="empty-cell">
                  Записів аудиту не знайдено
                </td>
              </tr>
            ) : (
              logs.map((item) => (
                <>
                  <tr key={item.id}>
                    <td>
                      {item.created_at
                        ? item.created_at.slice(0, 19).replace("T", " ")
                        : "—"}
                    </td>

                    <td>
                      {item.user_name || "—"}
                      <br />
                      <span className="muted-text">
                        {item.user_email || ""}
                      </span>
                    </td>

                    <td>
                      {item.organization_name
                        ? `${item.organization_code ? item.organization_code + " — " : ""}${item.organization_name}`
                        : "—"}
                    </td>

                    <td>
                      <span className={`audit-action audit-${item.action}`}>
                        {getActionLabel(item.action)}
                      </span>
                    </td>

                    <td>{getEntityLabel(item.entity_type)}</td>
                    <td>{item.entity_id || "—"}</td>
                    <td>{item.ip_address || "—"}</td>

                    <td>
                      <div className="table-actions">
                        <button
                          onClick={() =>
                            setExpandedId(expandedId === item.id ? null : item.id)
                          }
                        >
                          Деталі
                        </button>

                        <button
                          className="danger-btn"
                          onClick={() => deleteLog(item.id)}
                        >
                          Видалити
                        </button>
                      </div>
                    </td>
                  </tr>

                  {expandedId === item.id && (
                    <tr>
                      <td colSpan="8">
                        <div className="audit-details">
                          <div>
                            <h4>Старі дані</h4>
                            {renderJson(item.old_data)}
                          </div>

                          <div>
                            <h4>Нові дані</h4>
                            {renderJson(item.new_data)}
                          </div>

                          <div>
                            <h4>User Agent</h4>
                            <p className="muted-text">
                              {item.user_agent || "Дані відсутні"}
                            </p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Audit;