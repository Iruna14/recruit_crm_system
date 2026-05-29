import { useEffect, useState } from "react";
import api from "../api";

const emptyHealthForm = {
  id: null,
  recruit_id: "",
  general_health_status: "",
  chronic_diseases: "",
  injuries: "",
  surgeries: "",
  physical_limitations: "",
  vision_status: "",
  hearing_status: "",
  fitness_level: "medium",
  medical_notes: "",
  created_by: 1,
  updated_by: 1
};

const emptyPsychForm = {
  id: null,
  recruit_id: "",
  psychologist_id: 1,
  motivation_level: "medium",
  stress_resistance: "medium",
  discipline_level: "medium",
  team_work_level: "medium",
  expert_conclusion: "",
  created_by: 1
};

function Profiles() {
  const [activeTab, setActiveTab] = useState("health");

  const [recruits, setRecruits] = useState([]);
  const [healthProfiles, setHealthProfiles] = useState([]);
  const [psychProfiles, setPsychProfiles] = useState([]);

  const [healthFilters, setHealthFilters] = useState({
    search: "",
    fitness_level: "",
    general_health_status: ""
  });

  const [psychFilters, setPsychFilters] = useState({
    search: "",
    motivation_level: "",
    stress_resistance: ""
  });

  const [healthForm, setHealthForm] = useState(emptyHealthForm);
  const [psychForm, setPsychForm] = useState(emptyPsychForm);

  const [showHealthForm, setShowHealthForm] = useState(false);
  const [showPsychForm, setShowPsychForm] = useState(false);

  useEffect(() => {
    loadRecruits();
    loadHealthProfiles();
    loadPsychProfiles();
  }, []);

  const loadRecruits = async () => {
    try {
      const response = await api.get("/profiles/recruits");
      setRecruits(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const loadHealthProfiles = async () => {
    try {
      const response = await api.get("/profiles/health", {
        params: healthFilters
      });

      setHealthProfiles(response.data);
    } catch (error) {
      console.error(error);
      alert("Помилка завантаження медичних профілів");
    }
  };

  const loadPsychProfiles = async () => {
    try {
      const response = await api.get("/profiles/psychological", {
        params: psychFilters
      });

      setPsychProfiles(response.data);
    } catch (error) {
      console.error(error);
      alert("Помилка завантаження психологічних профілів");
    }
  };

  const handleHealthFilterChange = (e) => {
    const { name, value } = e.target;

    setHealthFilters((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePsychFilterChange = (e) => {
    const { name, value } = e.target;

    setPsychFilters((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const openHealthCreate = () => {
    setHealthForm(emptyHealthForm);
    setShowHealthForm(true);
  };

  const openPsychCreate = () => {
    setPsychForm(emptyPsychForm);
    setShowPsychForm(true);
  };

  const openHealthEdit = async (recruitId) => {
    try {
      const response = await api.get(`/profiles/health/${recruitId}`);
      const item = response.data;

      if (!item) {
        setHealthForm({
          ...emptyHealthForm,
          recruit_id: recruitId
        });
      } else {
        setHealthForm({
          id: item.id,
          recruit_id: item.recruit_id,
          general_health_status: item.general_health_status || "",
          chronic_diseases: item.chronic_diseases || "",
          injuries: item.injuries || "",
          surgeries: item.surgeries || "",
          physical_limitations: item.physical_limitations || "",
          vision_status: item.vision_status || "",
          hearing_status: item.hearing_status || "",
          fitness_level: item.fitness_level || "medium",
          medical_notes: item.medical_notes || "",
          created_by: item.created_by || 1,
          updated_by: 1
        });
      }

      setShowHealthForm(true);
    } catch (error) {
      console.error(error);
      alert("Помилка відкриття медичного профілю");
    }
  };

  const openPsychEdit = async (recruitId) => {
    try {
      const response = await api.get(`/profiles/psychological/${recruitId}`);
      const item = response.data;

      if (!item) {
        setPsychForm({
          ...emptyPsychForm,
          recruit_id: recruitId
        });
      } else {
        setPsychForm({
          id: item.id,
          recruit_id: item.recruit_id,
          psychologist_id: item.psychologist_id || 1,
          motivation_level: item.motivation_level || "medium",
          stress_resistance: item.stress_resistance || "medium",
          discipline_level: item.discipline_level || "medium",
          team_work_level: item.team_work_level || "medium",
          expert_conclusion: item.expert_conclusion || "",
          created_by: 1
        });
      }

      setShowPsychForm(true);
    } catch (error) {
      console.error(error);
      alert("Помилка відкриття психологічного профілю");
    }
  };

  const handleHealthFormChange = (e) => {
    const { name, value } = e.target;

    setHealthForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePsychFormChange = (e) => {
    const { name, value } = e.target;

    setPsychForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const submitHealthForm = async (e) => {
    e.preventDefault();

    try {
      if (!healthForm.recruit_id) {
        alert("Оберіть рекрута");
        return;
      }

      await api.post("/profiles/health", healthForm);

      alert("Медичний профіль збережено");
      setShowHealthForm(false);
      setHealthForm(emptyHealthForm);
      loadHealthProfiles();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Помилка збереження медичного профілю");
    }
  };

  const submitPsychForm = async (e) => {
    e.preventDefault();

    try {
      if (!psychForm.recruit_id) {
        alert("Оберіть рекрута");
        return;
      }

      if (!psychForm.expert_conclusion.trim()) {
        alert("Вкажіть висновок психолога");
        return;
      }

      await api.post("/profiles/psychological", psychForm);

      alert("Психологічний профіль збережено");
      setShowPsychForm(false);
      setPsychForm(emptyPsychForm);
      loadPsychProfiles();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Помилка збереження психологічного профілю");
    }
  };

  const deleteHealth = async (id) => {
    if (!window.confirm("Видалити медичний профіль?")) return;

    try {
      await api.delete(`/profiles/health/${id}`);
      alert("Медичний профіль видалено");
      loadHealthProfiles();
    } catch (error) {
      console.error(error);
      alert("Помилка видалення");
    }
  };

  const deletePsych = async (id) => {
    if (!window.confirm("Видалити психологічний профіль?")) return;

    try {
      await api.delete(`/profiles/psychological/${id}`);
      alert("Психологічний профіль видалено");
      loadPsychProfiles();
    } catch (error) {
      console.error(error);
      alert("Помилка видалення");
    }
  };

  const levelLabel = (value) => {
    switch (value) {
      case "low":
        return "Низький";
      case "medium":
        return "Середній";
      case "high":
        return "Високий";
      default:
        return value || "—";
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Профілі рекрутів</h2>
          <p>Медичні дані, фізична готовність та психологічна оцінка</p>
        </div>
      </div>

      <div className="tabs">
        <button
          className={activeTab === "health" ? "tab active-tab" : "tab"}
          onClick={() => setActiveTab("health")}
        >
          Медичні дані
        </button>

        <button
          className={activeTab === "psych" ? "tab active-tab" : "tab"}
          onClick={() => setActiveTab("psych")}
        >
          Психологічний профіль
        </button>
      </div>

      {activeTab === "health" && (
        <>
          <div className="page-subheader">
            <h3>Медичні профілі</h3>
            <button className="primary-btn" onClick={openHealthCreate}>
              Додати медичний профіль
            </button>
          </div>

          <div className="filter-card">
            <div className="filter-grid profiles-filter-grid">
              <input
                name="search"
                value={healthFilters.search}
                onChange={handleHealthFilterChange}
                placeholder="Пошук: ПІБ, телефон, місто, статус"
              />

              <select
                name="fitness_level"
                value={healthFilters.fitness_level}
                onChange={handleHealthFilterChange}
              >
                <option value="">Усі рівні підготовки</option>
                <option value="low">Низький</option>
                <option value="medium">Середній</option>
                <option value="high">Високий</option>
              </select>

              <input
                name="general_health_status"
                value={healthFilters.general_health_status}
                onChange={handleHealthFilterChange}
                placeholder="Стан здоров’я"
              />
            </div>

            <div className="filter-actions">
              <button className="secondary-btn" onClick={loadHealthProfiles}>
                Застосувати
              </button>
            </div>
          </div>

          <div className="table-card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Рекрут</th>
                  <th>Стан здоров’я</th>
                  <th>Фізична підготовка</th>
                  <th>Зір / слух</th>
                  <th>Нотатки</th>
                  <th>Оновлено</th>
                  <th>Дії</th>
                </tr>
              </thead>

              <tbody>
                {healthProfiles.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty-cell">
                      Медичних профілів не знайдено
                    </td>
                  </tr>
                ) : (
                  healthProfiles.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.recruit_name}</strong>
                        <br />
                        <span className="muted-text">{item.recruit_phone || "—"}</span>
                      </td>

                      <td>{item.general_health_status || "—"}</td>

                      <td>
                        <span className={`level-badge level-${item.fitness_level}`}>
                          {levelLabel(item.fitness_level)}
                        </span>
                      </td>

                      <td>
                        Зір: {item.vision_status || "—"}
                        <br />
                        Слух: {item.hearing_status || "—"}
                      </td>

                      <td>{item.medical_notes || "—"}</td>

                      <td>
                        {item.updated_at
                          ? item.updated_at.slice(0, 10)
                          : item.created_at?.slice(0, 10)}
                      </td>

                      <td>
                        <div className="table-actions">
                          <button onClick={() => openHealthEdit(item.recruit_id)}>
                            Редагувати
                          </button>

                          <button
                            className="danger-btn"
                            onClick={() => deleteHealth(item.id)}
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
        </>
      )}

      {activeTab === "psych" && (
        <>
          <div className="page-subheader">
            <h3>Психологічні профілі</h3>
            <button className="primary-btn" onClick={openPsychCreate}>
              Додати психологічний профіль
            </button>
          </div>

          <div className="filter-card">
            <div className="filter-grid profiles-filter-grid">
              <input
                name="search"
                value={psychFilters.search}
                onChange={handlePsychFilterChange}
                placeholder="Пошук: ПІБ, телефон, психолог"
              />

              <select
                name="motivation_level"
                value={psychFilters.motivation_level}
                onChange={handlePsychFilterChange}
              >
                <option value="">Усі рівні мотивації</option>
                <option value="low">Низький</option>
                <option value="medium">Середній</option>
                <option value="high">Високий</option>
              </select>

              <select
                name="stress_resistance"
                value={psychFilters.stress_resistance}
                onChange={handlePsychFilterChange}
              >
                <option value="">Усі рівні стресостійкості</option>
                <option value="low">Низька</option>
                <option value="medium">Середня</option>
                <option value="high">Висока</option>
              </select>
            </div>

            <div className="filter-actions">
              <button className="secondary-btn" onClick={loadPsychProfiles}>
                Застосувати
              </button>
            </div>
          </div>

          <div className="table-card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Рекрут</th>
                  <th>Психолог</th>
                  <th>Мотивація</th>
                  <th>Стресостійкість</th>
                  <th>Дисципліна</th>
                  <th>Висновок</th>
                  <th>Дата</th>
                  <th>Дії</th>
                </tr>
              </thead>

              <tbody>
                {psychProfiles.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="empty-cell">
                      Психологічних профілів не знайдено
                    </td>
                  </tr>
                ) : (
                  psychProfiles.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.recruit_name}</strong>
                        <br />
                        <span className="muted-text">{item.recruit_phone || "—"}</span>
                      </td>

                      <td>{item.psychologist_name}</td>

                      <td>
                        <span className={`level-badge level-${item.motivation_level}`}>
                          {levelLabel(item.motivation_level)}
                        </span>
                      </td>

                      <td>
                        <span className={`level-badge level-${item.stress_resistance}`}>
                          {levelLabel(item.stress_resistance)}
                        </span>
                      </td>

                      <td>{levelLabel(item.discipline_level)}</td>
                      <td>{item.expert_conclusion}</td>
                      <td>{item.assessed_at?.slice(0, 10)}</td>

                      <td>
                        <div className="table-actions">
                          <button onClick={() => openPsychEdit(item.recruit_id)}>
                            Редагувати
                          </button>

                          <button
                            className="danger-btn"
                            onClick={() => deletePsych(item.id)}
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
        </>
      )}

      {showHealthForm && (
        <div className="modal-backdrop">
          <div className="modal large-modal">
            <div className="modal-header">
              <h3>Медичний профіль</h3>
              <button className="close-btn" onClick={() => setShowHealthForm(false)}>
                ×
              </button>
            </div>

            <form onSubmit={submitHealthForm}>
              <div className="form-section">
                <h4>Основні медичні дані</h4>

                <div className="form-grid">
                  <label>
                    Рекрут *
                    <select
                      name="recruit_id"
                      value={healthForm.recruit_id}
                      onChange={handleHealthFormChange}
                    >
                      <option value="">Оберіть рекрута</option>
                      {recruits.map((recruit) => (
                        <option key={recruit.id} value={recruit.id}>
                          {recruit.full_name} {recruit.phone ? `— ${recruit.phone}` : ""}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Загальний стан здоров’я
                    <input
                      name="general_health_status"
                      value={healthForm.general_health_status}
                      onChange={handleHealthFormChange}
                    />
                  </label>

                  <label>
                    Рівень фізичної підготовки
                    <select
                      name="fitness_level"
                      value={healthForm.fitness_level}
                      onChange={handleHealthFormChange}
                    >
                      <option value="low">Низький</option>
                      <option value="medium">Середній</option>
                      <option value="high">Високий</option>
                    </select>
                  </label>

                  <label>
                    Стан зору
                    <input
                      name="vision_status"
                      value={healthForm.vision_status}
                      onChange={handleHealthFormChange}
                    />
                  </label>

                  <label>
                    Стан слуху
                    <input
                      name="hearing_status"
                      value={healthForm.hearing_status}
                      onChange={handleHealthFormChange}
                    />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h4>Обмеження та історія</h4>

                <div className="form-grid">
                  <label>
                    Хронічні захворювання
                    <textarea
                      name="chronic_diseases"
                      value={healthForm.chronic_diseases}
                      onChange={handleHealthFormChange}
                    />
                  </label>

                  <label>
                    Травми
                    <textarea
                      name="injuries"
                      value={healthForm.injuries}
                      onChange={handleHealthFormChange}
                    />
                  </label>

                  <label>
                    Операції
                    <textarea
                      name="surgeries"
                      value={healthForm.surgeries}
                      onChange={handleHealthFormChange}
                    />
                  </label>

                  <label>
                    Фізичні обмеження
                    <textarea
                      name="physical_limitations"
                      value={healthForm.physical_limitations}
                      onChange={handleHealthFormChange}
                    />
                  </label>
                </div>

                <label className="full-label">
                  Медичні нотатки
                  <textarea
                    name="medical_notes"
                    value={healthForm.medical_notes}
                    onChange={handleHealthFormChange}
                  />
                </label>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="light-btn"
                  onClick={() => setShowHealthForm(false)}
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

      {showPsychForm && (
        <div className="modal-backdrop">
          <div className="modal large-modal">
            <div className="modal-header">
              <h3>Психологічний профіль</h3>
              <button className="close-btn" onClick={() => setShowPsychForm(false)}>
                ×
              </button>
            </div>

            <form onSubmit={submitPsychForm}>
              <div className="form-section">
                <h4>Оцінка психолога</h4>

                <div className="form-grid">
                  <label>
                    Рекрут *
                    <select
                      name="recruit_id"
                      value={psychForm.recruit_id}
                      onChange={handlePsychFormChange}
                    >
                      <option value="">Оберіть рекрута</option>
                      {recruits.map((recruit) => (
                        <option key={recruit.id} value={recruit.id}>
                          {recruit.full_name} {recruit.phone ? `— ${recruit.phone}` : ""}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    ID психолога
                    <input
                      type="number"
                      name="psychologist_id"
                      value={psychForm.psychologist_id}
                      onChange={handlePsychFormChange}
                    />
                  </label>

                  <label>
                    Рівень мотивації
                    <select
                      name="motivation_level"
                      value={psychForm.motivation_level}
                      onChange={handlePsychFormChange}
                    >
                      <option value="low">Низький</option>
                      <option value="medium">Середній</option>
                      <option value="high">Високий</option>
                    </select>
                  </label>

                  <label>
                    Стресостійкість
                    <select
                      name="stress_resistance"
                      value={psychForm.stress_resistance}
                      onChange={handlePsychFormChange}
                    >
                      <option value="low">Низька</option>
                      <option value="medium">Середня</option>
                      <option value="high">Висока</option>
                    </select>
                  </label>

                  <label>
                    Дисципліна
                    <select
                      name="discipline_level"
                      value={psychForm.discipline_level}
                      onChange={handlePsychFormChange}
                    >
                      <option value="low">Низька</option>
                      <option value="medium">Середня</option>
                      <option value="high">Висока</option>
                    </select>
                  </label>

                  <label>
                    Командна робота
                    <select
                      name="team_work_level"
                      value={psychForm.team_work_level}
                      onChange={handlePsychFormChange}
                    >
                      <option value="low">Низька</option>
                      <option value="medium">Середня</option>
                      <option value="high">Висока</option>
                    </select>
                  </label>
                </div>

                <label className="full-label">
                  Висновок психолога *
                  <textarea
                    name="expert_conclusion"
                    value={psychForm.expert_conclusion}
                    onChange={handlePsychFormChange}
                  />
                </label>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="light-btn"
                  onClick={() => setShowPsychForm(false)}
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

export default Profiles;