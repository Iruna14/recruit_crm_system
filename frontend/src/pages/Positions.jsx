import { useEffect, useState } from "react";
import api from "../api";

const emptyForm = {
  organization_id: "",
  catalog_position_id: "",
  title: "",
  description: "",
  requirements: "",
  priority: "medium",
  needed_count: 1,
  current_count: 0,
  is_active: true,
  created_by: 1,
  skills: [],
  driver_categories: []
};

function Positions() {
  const [positions, setPositions] = useState([]);
  const [militaryUnits, setMilitaryUnits] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [skillsGrouped, setSkillsGrouped] = useState({});
  const [driverCategories, setDriverCategories] = useState([]);

  const [filters, setFilters] = useState({
    search: "",
    organization_id: "",
    priority: "",
    position_type: "",
    skill_id: "",
    is_active: ""
  });

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadPositions();
    loadMilitaryUnits();
    loadCatalog();
    loadSkills();
    loadDriverCategories();
  }, []);

  const loadPositions = async () => {
    try {
      const response = await api.get("/positions", {
        params: filters
      });

      setPositions(response.data);
    } catch (error) {
      console.error(error);
      alert("Помилка завантаження посад");
    }
  };

  const loadMilitaryUnits = async () => {
    try {
      const response = await api.get("/positions/organizations");
      setMilitaryUnits(response.data);
    } catch (error) {
      console.error(error);
      alert("Помилка завантаження військових частин");
    }
  };

  const loadCatalog = async () => {
    try {
      const response = await api.get("/positions/catalog");
      setCatalog(response.data);
    } catch (error) {
      console.error(error);
      alert("Помилка завантаження каталогу посад");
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
      organization_id: "",
      priority: "",
      position_type: "",
      skill_id: "",
      is_active: ""
    });

    setTimeout(() => {
      loadPositions();
    }, 0);
  };

  const openCreateForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const openEditForm = async (id) => {
    try {
      const response = await api.get(`/positions/${id}`);
      const position = response.data;

      setForm({
        organization_id: position.organization_id || "",
        catalog_position_id: position.catalog_position_id || "",
        title: position.title || "",
        description: position.description || "",
        requirements: position.requirements || "",
        priority: position.priority || "medium",
        needed_count: position.needed_count || 1,
        current_count: position.current_count || 0,
        is_active: Boolean(position.is_active),
        created_by: position.created_by || 1,
        skills: position.skills.map((skill) => ({
          skill_id: skill.id,
          importance: skill.importance || "required",
          weight: skill.weight || 1
        })),
        driver_categories: position.driver_categories.map((item) => ({
          driver_category_id: item.id,
          is_required: Boolean(item.is_required)
        }))
      });

      setEditingId(id);
      setShowForm(true);
    } catch (error) {
      console.error(error);
      alert("Помилка відкриття посади");
    }
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));

    if (name === "catalog_position_id") {
      const selected = catalog.find((item) => String(item.id) === String(value));

      if (selected) {
        setForm((prev) => ({
          ...prev,
          catalog_position_id: value,
          title: selected.position_name
        }));
      }
    }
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
            importance: "required",
            weight: 1
          }
        ]
      };
    });
  };

  const isSkillChecked = (skillId) => {
    return form.skills.some((item) => item.skill_id === skillId);
  };

  const getSkillData = (skillId) => {
    return (
      form.skills.find((item) => item.skill_id === skillId) || {
        importance: "required",
        weight: 1
      }
    );
  };

  const changeSkillImportance = (skillId, importance) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.map((item) =>
        item.skill_id === skillId ? { ...item, importance } : item
      )
    }));
  };

  const changeSkillWeight = (skillId, weight) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.map((item) =>
        item.skill_id === skillId ? { ...item, weight: Number(weight) } : item
      )
    }));
  };

  const toggleDriverCategory = (categoryId) => {
    setForm((prev) => {
      const exists = prev.driver_categories.some(
        (item) => item.driver_category_id === categoryId
      );

      if (exists) {
        return {
          ...prev,
          driver_categories: prev.driver_categories.filter(
            (item) => item.driver_category_id !== categoryId
          )
        };
      }

      return {
        ...prev,
        driver_categories: [
          ...prev.driver_categories,
          {
            driver_category_id: categoryId,
            is_required: true
          }
        ]
      };
    });
  };

  const isDriverCategoryChecked = (categoryId) => {
    return form.driver_categories.some(
      (item) => item.driver_category_id === categoryId
    );
  };

  const submitForm = async (e) => {
    e.preventDefault();

    try {
      if (!form.organization_id) {
        alert("Оберіть військову частину");
        return;
      }

      if (!form.title.trim()) {
        alert("Вкажіть назву посади");
        return;
      }

      if (editingId) {
        await api.put(`/positions/${editingId}`, {
          ...form,
          updated_by: 1
        });

        alert("Посаду оновлено");
      } else {
        await api.post("/positions", form);
        alert("Посаду створено");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      loadPositions();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Помилка збереження посади");
    }
  };

  const deletePosition = async (id) => {
    if (!window.confirm("Видалити посаду?")) {
      return;
    }

    try {
      await api.delete(`/positions/${id}`);
      alert("Посаду видалено");
      loadPositions();
    } catch (error) {
      console.error(error);
      alert("Помилка видалення посади");
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Посади</h2>
          <p>Потреби військових частин та вимоги до кандидатів</p>
        </div>

        <button className="primary-btn" onClick={openCreateForm}>
          Додати посаду
        </button>
      </div>

      <div className="filter-card">
        <div className="filter-grid">
          <input
            name="search"
            value={filters.search}
            onChange={handleFilterChange}
            placeholder="Пошук: назва, частина, ВОС"
          />

          <select
            name="organization_id"
            value={filters.organization_id}
            onChange={handleFilterChange}
          >
            <option value="">Усі частини</option>
            {militaryUnits.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.code} — {unit.name}
              </option>
            ))}
          </select>

          <select
            name="priority"
            value={filters.priority}
            onChange={handleFilterChange}
          >
            <option value="">Усі пріоритети</option>
            <option value="low">Низький</option>
            <option value="medium">Середній</option>
            <option value="high">Високий</option>
          </select>

          <select
            name="position_type"
            value={filters.position_type}
            onChange={handleFilterChange}
          >
            <option value="">Усі типи</option>
            <option value="бойова">Бойова</option>
            <option value="технічна">Технічна</option>
            <option value="медична">Медична</option>
            <option value="штабна">Штабна</option>
            <option value="логістична">Логістична</option>
            <option value="зв’язок">Зв’язок</option>
            <option value="водійська">Водійська</option>
            <option value="бпла">БПЛА</option>
            <option value="інше">Інше</option>
          </select>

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
          <button className="secondary-btn" onClick={loadPositions}>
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
              <th>Посада</th>
              <th>Частина</th>
              <th>Тип</th>
              <th>ВОС</th>
              <th>Пріоритет</th>
              <th>Потреба</th>
              <th>Статус</th>
              <th>Дії</th>
            </tr>
          </thead>

          <tbody>
            {positions.length === 0 ? (
              <tr>
                <td colSpan="8" className="empty-cell">
                  Посад не знайдено
                </td>
              </tr>
            ) : (
              positions.map((position) => (
                <tr key={position.id}>
                  <td>{position.title}</td>
                  <td>
                    {position.organization_code
                      ? `${position.organization_code} — ${position.organization_name}`
                      : position.organization_name}
                  </td>
                  <td>{position.position_type || "—"}</td>
                  <td>{position.vos_code || "—"}</td>
                  <td>
                    <span className={`priority priority-${position.priority}`}>
                      {position.priority}
                    </span>
                  </td>
                  <td>
                      {position.approved_count || 0} / {position.needed_count || 1}
                  </td>
                  <td>
                    {position.is_active ? (
                      <span className="status status-completed">Активна</span>
                    ) : (
                      <span className="status status-archived">Закрита</span>
                    )}
                  </td>
                  <td>
                    <div className="table-actions">
                      <button onClick={() => openEditForm(position.id)}>
                        Редагувати
                      </button>
                      <button
                        className="danger-btn"
                        onClick={() => deletePosition(position.id)}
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
              <h3>{editingId ? "Редагування посади" : "Нова посада"}</h3>
              <button className="close-btn" onClick={() => setShowForm(false)}>
                ×
              </button>
            </div>

            <form onSubmit={submitForm}>
              <div className="form-section">
                <h4>Основні дані</h4>

                <div className="form-grid">
                  <label>
                    Військова частина *
                    <select
                      name="organization_id"
                      value={form.organization_id}
                      onChange={handleFormChange}
                    >
                      <option value="">Оберіть частину</option>
                      {militaryUnits.map((unit) => (
                        <option key={unit.id} value={unit.id}>
                          {unit.code} — {unit.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Посада з каталогу
                    <select
                      name="catalog_position_id"
                      value={form.catalog_position_id}
                      onChange={handleFormChange}
                    >
                      <option value="">Без каталогу</option>
                      {catalog.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.position_name}
                          {item.vos_code ? ` — ВОС ${item.vos_code}` : ""}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Назва посади *
                    <input
                      name="title"
                      value={form.title}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Пріоритет
                    <select
                      name="priority"
                      value={form.priority}
                      onChange={handleFormChange}
                    >
                      <option value="low">Низький</option>
                      <option value="medium">Середній</option>
                      <option value="high">Високий</option>
                    </select>
                  </label>

                  <label>
                    Потрібно людей
                    <input
                      type="number"
                      min="1"
                      name="needed_count"
                      value={form.needed_count}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Уже підібрано
                    <input
                      type="number"
                      min="0"
                      name="current_count"
                      value={form.current_count}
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
                  Посада активна
                </label>
              </div>

              <div className="form-section">
                <h4>Опис та вимоги</h4>

                <div className="form-grid">
                  <label>
                    Опис посади
                    <textarea
                      name="description"
                      value={form.description}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Текстові вимоги
                    <textarea
                      name="requirements"
                      value={form.requirements}
                      onChange={handleFormChange}
                    />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h4>Потрібні навички</h4>

                <div className="skills-wrapper">
                  {Object.entries(skillsGrouped).map(([category, skills]) => (
                    <div className="skill-category" key={category}>
                      <h5>{category}</h5>

                      <div className="checkbox-grid">
                        {skills.map((skill) => {
                          const checked = isSkillChecked(skill.id);
                          const data = getSkillData(skill.id);

                          return (
                            <div className="checkbox-row position-skill-row" key={skill.id}>
                              <label>
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleSkill(skill.id)}
                                />
                                {skill.name}
                              </label>

                              {checked && (
                                <>
                                  <select
                                    value={data.importance}
                                    onChange={(e) =>
                                      changeSkillImportance(skill.id, e.target.value)
                                    }
                                  >
                                    <option value="required">Обов’язкова</option>
                                    <option value="preferred">Бажана</option>
                                  </select>

                                  <select
                                    value={data.weight}
                                    onChange={(e) =>
                                      changeSkillWeight(skill.id, e.target.value)
                                    }
                                  >
                                    <option value="1">Вага 1</option>
                                    <option value="2">Вага 2</option>
                                    <option value="3">Вага 3</option>
                                  </select>
                                </>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-section">
                <h4>Водійські категорії для посади</h4>

                <div className="checkbox-grid compact">
                  {driverCategories.map((category) => (
                    <label key={category.id} className="checkbox-simple">
                      <input
                        type="checkbox"
                        checked={isDriverCategoryChecked(category.id)}
                        onChange={() => toggleDriverCategory(category.id)}
                      />
                      {category.code} — {category.name}
                    </label>
                  ))}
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

export default Positions;