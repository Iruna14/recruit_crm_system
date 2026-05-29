import { useEffect, useState } from "react";
import api from "../api";

const emptyForm = {
  full_name: "",
  birth_date: "",
  rnokpp: "",
  phone: "",
  email: "",
  region: "",
  district: "",
  city: "",
  address: "",
  education: "",
  specialty: "",
  work_experience: "",
  military_experience: "",
  desired_position: "",
  additional_info: "",
  source_type: "personal_visit",
  created_by: 1,
  assigned_recruiter_id: 2,
  created_organization_id: 1,
  profile_status: "new",
  skills: [],
  driver_categories: []
};

function Recruits() {
  const [recruits, setRecruits] = useState([]);
  const [skillsGrouped, setSkillsGrouped] = useState({});
  const [driverCategories, setDriverCategories] = useState([]);

  const [filters, setFilters] = useState({
    search: "",
    status: "",
    region: "",
    city: "",
    skill_id: ""
  });

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadRecruits();
    loadSkills();
    loadDriverCategories();
  }, []);

  const loadRecruits = async () => {
    try {
      const response = await api.get("/recruits", {
        params: filters
      });

      setRecruits(response.data);
    } catch (error) {
      console.error(error);
      alert("Помилка завантаження рекрутів");
    }
  };

  const loadSkills = async () => {
    try {
      const response = await api.get("/skills/grouped");
      setSkillsGrouped(response.data);
    } catch (error) {
      console.error(error);
      alert("Помилка завантаження навичок");
    }
  };

  const loadDriverCategories = async () => {
    try {
      const response = await api.get("/skills/driver-categories");
      setDriverCategories(response.data);
    } catch (error) {
      console.error(error);
      alert("Помилка завантаження категорій водія");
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
      region: "",
      city: "",
      skill_id: ""
    });

    setTimeout(() => {
      loadRecruits();
    }, 0);
  };

  const openCreateForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const openEditForm = async (id) => {
    try {
      const response = await api.get(`/recruits/${id}`);
      const recruit = response.data;

      setForm({
        full_name: recruit.full_name || "",
        birth_date: recruit.birth_date ? recruit.birth_date.slice(0, 10) : "",
        rnokpp: recruit.rnokpp || "",
        phone: recruit.phone || "",
        email: recruit.email || "",
        region: recruit.region || "",
        district: recruit.district || "",
        city: recruit.city || "",
        address: recruit.address || "",
        education: recruit.education || "",
        specialty: recruit.specialty || "",
        work_experience: recruit.work_experience || "",
        military_experience: recruit.military_experience || "",
        desired_position: recruit.desired_position || "",
        additional_info: recruit.additional_info || "",
        source_type: recruit.source_type || "personal_visit",
        created_by: recruit.created_by || 1,
        assigned_recruiter_id: recruit.assigned_recruiter_id || 2,
        created_organization_id: recruit.created_organization_id || 1,
        profile_status: recruit.profile_status || "new",
        skills: recruit.skills.map((skill) => ({
          skill_id: skill.id,
          level: skill.level || "medium"
        })),
        driver_categories: recruit.driver_categories.map((item) => item.id)
      });

      setEditingId(id);
      setShowForm(true);
    } catch (error) {
      console.error(error);
      alert("Помилка відкриття рекрута");
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const toggleSkill = (skillId) => {
    setForm((prev) => {
      const exists = prev.skills.some((item) => item.skill_id === skillId);

      if (exists) {
        return {
          ...prev,
          skills: prev.skills.filter((item) => item.skill_id !== skillId)
        };
      }

      return {
        ...prev,
        skills: [
          ...prev.skills,
          {
            skill_id: skillId,
            level: "medium"
          }
        ]
      };
    });
  };

  const changeSkillLevel = (skillId, level) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.map((item) =>
        item.skill_id === skillId ? { ...item, level } : item
      )
    }));
  };

  const isSkillChecked = (skillId) => {
    return form.skills.some((item) => item.skill_id === skillId);
  };

  const getSkillLevel = (skillId) => {
    const item = form.skills.find((skill) => skill.skill_id === skillId);
    return item?.level || "medium";
  };

  const toggleDriverCategory = (categoryId) => {
    setForm((prev) => {
      const exists = prev.driver_categories.includes(categoryId);

      if (exists) {
        return {
          ...prev,
          driver_categories: prev.driver_categories.filter(
            (id) => id !== categoryId
          )
        };
      }

      return {
        ...prev,
        driver_categories: [...prev.driver_categories, categoryId]
      };
    });
  };

  const submitForm = async (e) => {
    e.preventDefault();

    try {
      if (!form.full_name.trim()) {
        alert("Вкажіть ПІБ рекрута");
        return;
      }

      if (editingId) {
        await api.put(`/recruits/${editingId}`, {
          ...form,
          updated_by: 1
        });

        alert("Рекрута оновлено");
      } else {
        await api.post("/recruits", form);
        alert("Рекрута додано");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      loadRecruits();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Помилка збереження рекрута");
    }
  };

  const deleteRecruit = async (id) => {
    if (!window.confirm("Видалити рекрута?")) {
      return;
    }

    try {
      await api.delete(`/recruits/${id}`);
      alert("Рекрута видалено");
      loadRecruits();
    } catch (error) {
      console.error(error);
      alert("Помилка видалення рекрута");
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Рекрути</h2>
          <p>Пошук, фільтрація та керування кандидатами</p>
        </div>

        <button className="primary-btn" onClick={openCreateForm}>
          Додати рекрута
        </button>
      </div>

      <div className="filter-card">
        <div className="filter-grid">
          <input
            name="search"
            value={filters.search}
            onChange={handleFilterChange}
            placeholder="Пошук: ПІБ, телефон, email, РНОКПП"
          />

          <select
            name="status"
            value={filters.status}
            onChange={handleFilterChange}
          >
            <option value="">Усі статуси</option>
            <option value="new">Новий</option>
            <option value="in_progress">В роботі</option>
            <option value="completed">Завершений</option>
            <option value="archived">Архів</option>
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
            name="skill_id"
            value={filters.skill_id}
            onChange={handleFilterChange}
          >
            <option value="">Усі навички</option>
            {Object.entries(skillsGrouped).map(([category, skills]) => (
              <optgroup key={category} label={category}>
                {skills.map((skill) => (
                  <option key={skill.id} value={skill.id}>
                    {skill.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div className="filter-actions">
          <button className="secondary-btn" onClick={loadRecruits}>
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
              <th>ПІБ</th>
              <th>Телефон</th>
              <th>Місто</th>
              <th>Бажана посада</th>
              <th>Рекрутер</th>
              <th>Статус</th>
              <th>Дії</th>
            </tr>
          </thead>

          <tbody>
            {recruits.length === 0 ? (
              <tr>
                <td colSpan="7" className="empty-cell">
                  Рекрутів не знайдено
                </td>
              </tr>
            ) : (
              recruits.map((recruit) => (
                <tr key={recruit.id}>
                  <td>{recruit.full_name}</td>
                  <td>{recruit.phone || "—"}</td>
                  <td>{recruit.city || "—"}</td>
                  <td>{recruit.desired_position || "—"}</td>
                  <td>{recruit.recruiter_name || "—"}</td>
                  <td>
                    <span className={`status status-${recruit.profile_status}`}>
                      {recruit.profile_status}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button onClick={() => openEditForm(recruit.id)}>
                        Редагувати
                      </button>
                      <button
                        className="danger-btn"
                        onClick={() => deleteRecruit(recruit.id)}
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
              <h3>{editingId ? "Редагування рекрута" : "Новий рекрут"}</h3>
              <button className="close-btn" onClick={() => setShowForm(false)}>
                ×
              </button>
            </div>

            <form onSubmit={submitForm}>
              <div className="form-section">
                <h4>Основні дані</h4>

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
                    Дата народження
                    <input
                      type="date"
                      name="birth_date"
                      value={form.birth_date}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    РНОКПП
                    <input
                      name="rnokpp"
                      value={form.rnokpp}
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

                  <label>
                    Бажана посада
                    <input
                      name="desired_position"
                      value={form.desired_position}
                      onChange={handleFormChange}
                    />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h4>Адреса</h4>

                <div className="form-grid">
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
                    Адреса
                    <input
                      name="address"
                      value={form.address}
                      onChange={handleFormChange}
                    />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h4>Освіта та досвід</h4>

                <div className="form-grid">
                  <label>
                    Освіта
                    <textarea
                      name="education"
                      value={form.education}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Спеціальність
                    <input
                      name="specialty"
                      value={form.specialty}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Досвід роботи
                    <textarea
                      name="work_experience"
                      value={form.work_experience}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Військовий досвід
                    <textarea
                      name="military_experience"
                      value={form.military_experience}
                      onChange={handleFormChange}
                    />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h4>Навички</h4>

                <div className="skills-wrapper">
                  {Object.entries(skillsGrouped).map(([category, skills]) => (
                    <div className="skill-category" key={category}>
                      <h5>{category}</h5>

                      <div className="checkbox-grid">
                        {skills.map((skill) => (
                          <div className="checkbox-row" key={skill.id}>
                            <label>
                              <input
                                type="checkbox"
                                checked={isSkillChecked(skill.id)}
                                onChange={() => toggleSkill(skill.id)}
                              />
                              {skill.name}
                            </label>

                            {isSkillChecked(skill.id) && (
                              <select
                                value={getSkillLevel(skill.id)}
                                onChange={(e) =>
                                  changeSkillLevel(skill.id, e.target.value)
                                }
                              >
                                <option value="basic">Базовий</option>
                                <option value="medium">Середній</option>
                                <option value="advanced">Високий</option>
                              </select>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-section">
                <h4>Водійські категорії</h4>

                <div className="checkbox-grid compact">
                  {driverCategories.map((category) => (
                    <label key={category.id} className="checkbox-simple">
                      <input
                        type="checkbox"
                        checked={form.driver_categories.includes(category.id)}
                        onChange={() => toggleDriverCategory(category.id)}
                      />
                      {category.code} — {category.name}
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-section">
                <h4>Службова інформація</h4>

                <div className="form-grid">
                  <label>
                    Джерело
                    <select
                      name="source_type"
                      value={form.source_type}
                      onChange={handleFormChange}
                    >
                      <option value="personal_visit">Особистий візит</option>
                      <option value="phone">Телефон</option>
                      <option value="recruiting_center">
                        Рекрутинговий центр
                      </option>
                      <option value="tcc">ТЦК</option>
                      <option value="military_unit">Військова частина</option>
                      <option value="lobby_x">Lobby X</option>
                      <option value="work_ua">Work.ua</option>
                      <option value="robota_ua">Robota.ua</option>
                      <option value="olx_rabota">OLX Робота</option>
                      <option value="social_media">Соцмережі</option>
                      <option value="other">Інше</option>
                    </select>
                  </label>

                  <label>
                    Статус
                    <select
                      name="profile_status"
                      value={form.profile_status}
                      onChange={handleFormChange}
                    >
                      <option value="new">Новий</option>
                      <option value="in_progress">В роботі</option>
                      <option value="completed">Завершений</option>
                      <option value="archived">Архів</option>
                    </select>
                  </label>
                </div>

                <label className="full-label">
                  Додаткова інформація
                  <textarea
                    name="additional_info"
                    value={form.additional_info}
                    onChange={handleFormChange}
                  />
                </label>
              </div>

              <div className="modal-actions">
                <button type="button" className="light-btn" onClick={() => setShowForm(false)}>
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

export default Recruits;