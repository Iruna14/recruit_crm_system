import { useEffect, useState } from "react";
import api from "../api";

function Screening() {
  const [results, setResults] = useState([]);
  const [recruits, setRecruits] = useState([]);
  const [positions, setPositions] = useState([]);
  const [organizations, setOrganizations] = useState([]);

  const [filters, setFilters] = useState({
    search: "",
    recruit_id: "",
    position_id: "",
    organization_id: "",
    recommendation: "",
    min_percent: ""
  });

  const [selectedRecruitId, setSelectedRecruitId] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    loadResults();
    loadRecruits();
    loadPositions();
    loadOrganizations();
  }, []);

  const loadResults = async () => {
    try {
      const response = await api.get("/screening", {
        params: filters
      });

      setResults(response.data);
    } catch (error) {
      console.error(error);
      alert("Помилка завантаження результатів скринінгу");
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
      const response = await api.get("/positions/organizations");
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
      recruit_id: "",
      position_id: "",
      organization_id: "",
      recommendation: "",
      min_percent: ""
    });

    setTimeout(() => {
      loadResults();
    }, 0);
  };

  const runForRecruit = async () => {
    if (!selectedRecruitId) {
      alert("Оберіть рекрута");
      return;
    }

    try {
      await api.post(`/screening/run/${selectedRecruitId}`, {
        created_by: 1
      });

      alert("Скринінг рекрута виконано");
      loadResults();
    } catch (error) {
      console.error(error);
      alert("Помилка запуску скринінгу");
    }
  };

  const runForAll = async () => {
    if (!window.confirm("Запустити скринінг для всіх рекрутів і посад?")) {
      return;
    }

    try {
      await api.post("/screening/run-all", {
        created_by: 1
      });

      alert("Загальний скринінг виконано");
      loadResults();
    } catch (error) {
      console.error(error);
      alert("Помилка запуску загального скринінгу");
    }
  };

  const deleteResult = async (id) => {
    if (!window.confirm("Видалити результат скринінгу?")) {
      return;
    }

    try {
      await api.delete(`/screening/${id}`);
      alert("Результат видалено");
      loadResults();
    } catch (error) {
      console.error(error);
      alert("Помилка видалення результату");
    }
  };

  const getRecommendationLabel = (value) => {
    switch (value) {
      case "high_match":
        return "Висока";
      case "medium_match":
        return "Середня";
      case "low_match":
        return "Низька";
      case "not_recommended":
        return "Не рекомендовано";
      default:
        return value;
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Скринінг</h2>
          <p>Автоматичне порівняння рекрутів із посадами</p>
        </div>
      </div>

      <div className="screening-actions-card">
        <div>
          <h3>Запуск скринінгу</h3>
          <p>
            Оберіть конкретного рекрута або запустіть перевірку для всіх
            рекрутів і всіх активних посад.
          </p>
        </div>

        <div className="screening-run-row">
          <select
            value={selectedRecruitId}
            onChange={(e) => setSelectedRecruitId(e.target.value)}
          >
            <option value="">Оберіть рекрута</option>
            {recruits.map((recruit) => (
              <option key={recruit.id} value={recruit.id}>
                {recruit.full_name} {recruit.phone ? `— ${recruit.phone}` : ""}
              </option>
            ))}
          </select>

          <button className="primary-btn" onClick={runForRecruit}>
            Запустити для рекрута
          </button>

          <button className="secondary-btn" onClick={runForAll}>
            Запустити для всіх
          </button>
        </div>
      </div>

      <div className="filter-card">
        <div className="filter-grid screening-filter-grid">
          <input
            name="search"
            value={filters.search}
            onChange={handleFilterChange}
            placeholder="Пошук: рекрут, телефон, посада, частина"
          />

          <select
            name="recruit_id"
            value={filters.recruit_id}
            onChange={handleFilterChange}
          >
            <option value="">Усі рекрути</option>
            {recruits.map((recruit) => (
              <option key={recruit.id} value={recruit.id}>
                {recruit.full_name}
              </option>
            ))}
          </select>

          <select
            name="position_id"
            value={filters.position_id}
            onChange={handleFilterChange}
          >
            <option value="">Усі посади</option>
            {positions.map((position) => (
              <option key={position.id} value={position.id}>
                {position.title}
              </option>
            ))}
          </select>

          <select
            name="organization_id"
            value={filters.organization_id}
            onChange={handleFilterChange}
          >
            <option value="">Усі частини</option>
            {organizations.map((org) => (
              <option key={org.id} value={org.id}>
                {org.code} — {org.name}
              </option>
            ))}
          </select>

          <select
            name="recommendation"
            value={filters.recommendation}
            onChange={handleFilterChange}
          >
            <option value="">Усі рекомендації</option>
            <option value="high_match">Висока</option>
            <option value="medium_match">Середня</option>
            <option value="low_match">Низька</option>
            <option value="not_recommended">Не рекомендовано</option>
          </select>

          <select
            name="min_percent"
            value={filters.min_percent}
            onChange={handleFilterChange}
          >
            <option value="">Будь-який %</option>
            <option value="80">Від 80%</option>
            <option value="60">Від 60%</option>
            <option value="40">Від 40%</option>
          </select>
        </div>

        <div className="filter-actions">
          <button className="secondary-btn" onClick={loadResults}>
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
              <th>Частина</th>
              <th>Відповідність</th>
              <th>Рекомендація</th>
              <th>Навички</th>
              <th>Дії</th>
            </tr>
          </thead>

          <tbody>
            {results.length === 0 ? (
              <tr>
                <td colSpan="7" className="empty-cell">
                  Результатів скринінгу немає
                </td>
              </tr>
            ) : (
              results.map((item) => (
                <>
                  <tr key={item.id}>
                    <td>
                      <strong>{item.recruit_name}</strong>
                      <br />
                      <span className="muted-text">
                        {item.recruit_phone || "телефон не вказано"}
                      </span>
                    </td>

                    <td>
                      <strong>{item.position_title}</strong>
                      <br />
                      <span className="muted-text">
                        Бажана: {item.desired_position || "—"}
                      </span>
                    </td>

                    <td>
                      {item.organization_code
                        ? `${item.organization_code} — ${item.organization_name}`
                        : item.organization_name}
                    </td>

                    <td>
                      <div className="match-box">
                        <strong>{item.match_percent}%</strong>
                        <div className="match-bar">
                          <div
                            className="match-bar-fill"
                            style={{ width: `${item.match_percent}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td>
                      <span
                        className={`recommendation recommendation-${item.recommendation}`}
                      >
                        {getRecommendationLabel(item.recommendation)}
                      </span>
                    </td>

                    <td>
                      {item.required_matched_count}/{item.required_total_count}{" "}
                      обов’язкових
                      <br />
                      {item.preferred_matched_count}/{item.preferred_total_count}{" "}
                      бажаних
                    </td>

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
                          onClick={() => deleteResult(item.id)}
                        >
                          Видалити
                        </button>
                      </div>
                    </td>
                  </tr>

                  {expandedId === item.id && (
                    <tr>
                      <td colSpan="7">
                        <div className="screening-details">
                          <div>
                            <h4>Збіги</h4>

                            {item.matched_skills.length === 0 ? (
                              <p className="muted-text">Збігів немає</p>
                            ) : (
                              <ul>
                                {item.matched_skills.map((skill) => (
                                  <li key={`${skill.skill_id}-${skill.importance}`}>
                                    {skill.name} — {skill.importance}, рівень:{" "}
                                    {skill.level}, вага: {skill.weight}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>

                          <div>
                            <h4>Відсутні обов’язкові</h4>

                            {item.missing_required_skills.length === 0 ? (
                              <p className="muted-text">
                                Усі обов’язкові навички є
                              </p>
                            ) : (
                              <ul>
                                {item.missing_required_skills.map((skill) => (
                                  <li key={skill.skill_id}>
                                    {skill.name}, вага: {skill.weight}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>

                          <div>
                            <h4>Відсутні бажані</h4>

                            {item.missing_preferred_skills.length === 0 ? (
                              <p className="muted-text">
                                Усі бажані навички є
                              </p>
                            ) : (
                              <ul>
                                {item.missing_preferred_skills.map((skill) => (
                                  <li key={skill.skill_id}>
                                    {skill.name}, вага: {skill.weight}
                                  </li>
                                ))}
                              </ul>
                            )}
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

export default Screening;