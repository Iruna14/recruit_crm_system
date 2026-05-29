import { useEffect, useState } from "react";
import api from "../api";

const emptyForm = {
  id: null,
  recruit_id: "",
  accounting_category: "",
  tcc_name: "",
  rank_name: "",
  vos_code: "",
  oberig_number: "",
  military_specialty: "",
  removal_basis: "",
  police_request_reason: "",
  police_request_date: "",
  vlk_resolution: "",
  vlk_date: "",
  disability_group: "",
  disability_reason: "",
  disability_valid_until: "",
  data_updated_at: "",
  created_by: 1,
  updated_by: 1
};

function MilitaryData() {
  const [records, setRecords] = useState([]);
  const [recruits, setRecruits] = useState([]);

  const [filters, setFilters] = useState({
    search: "",
    tcc_name: "",
    rank_name: "",
    vos_code: "",
    vlk_date_from: "",
    vlk_date_to: ""
  });

  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadRecords();
    loadRecruits();
  }, []);

  const loadRecords = async () => {
    try {
      const response = await api.get("/military-data", {
        params: filters
      });

      setRecords(response.data);
    } catch (error) {
      console.error(error);
      alert("Помилка завантаження військово-облікових даних");
    }
  };

  const loadRecruits = async () => {
    try {
      const response = await api.get("/military-data/recruits");
      setRecruits(response.data);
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
      tcc_name: "",
      rank_name: "",
      vos_code: "",
      vlk_date_from: "",
      vlk_date_to: ""
    });

    setTimeout(() => {
      loadRecords();
    }, 0);
  };

  const openCreateForm = () => {
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditForm = async (recruitId) => {
    try {
      const response = await api.get(`/military-data/${recruitId}`);
      const item = response.data;

      if (!item) {
        setForm({
          ...emptyForm,
          recruit_id: recruitId
        });
      } else {
        setForm({
          id: item.id,
          recruit_id: item.recruit_id || "",
          accounting_category: item.accounting_category || "",
          tcc_name: item.tcc_name || "",
          rank_name: item.rank_name || "",
          vos_code: item.vos_code || "",
          oberig_number: item.oberig_number || "",
          military_specialty: item.military_specialty || "",
          removal_basis: item.removal_basis || "",
          police_request_reason: item.police_request_reason || "",
          police_request_date: item.police_request_date
            ? item.police_request_date.slice(0, 10)
            : "",
          vlk_resolution: item.vlk_resolution || "",
          vlk_date: item.vlk_date ? item.vlk_date.slice(0, 10) : "",
          disability_group: item.disability_group || "",
          disability_reason: item.disability_reason || "",
          disability_valid_until: item.disability_valid_until
            ? item.disability_valid_until.slice(0, 10)
            : "",
          data_updated_at: item.data_updated_at
            ? item.data_updated_at.slice(0, 10)
            : "",
          created_by: item.created_by || 1,
          updated_by: 1
        });
      }

      setShowForm(true);
    } catch (error) {
      console.error(error);
      alert("Помилка відкриття військово-облікової картки");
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

      await api.post("/military-data", form);

      alert("Військово-облікові дані збережено");
      setShowForm(false);
      setForm(emptyForm);
      loadRecords();
    } catch (error) {
      console.error(error);
      alert(
        error.response?.data?.message ||
          "Помилка збереження військово-облікових даних"
      );
    }
  };

  const deleteRecord = async (id) => {
    if (!window.confirm("Видалити військово-облікові дані?")) {
      return;
    }

    try {
      await api.delete(`/military-data/${id}`);
      alert("Дані видалено");
      loadRecords();
    } catch (error) {
      console.error(error);
      alert("Помилка видалення");
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Військовий облік</h2>
          <p>ВОС, звання, ВЛК, Оберіг, ТЦК та службові облікові дані</p>
        </div>

        <button className="primary-btn" onClick={openCreateForm}>
          Додати облікові дані
        </button>
      </div>

      <div className="filter-card">
        <div className="filter-grid military-filter-grid">
          <input
            name="search"
            value={filters.search}
            onChange={handleFilterChange}
            placeholder="Пошук: ПІБ, телефон, ВОС, Оберіг, ТЦК"
          />

          <input
            name="tcc_name"
            value={filters.tcc_name}
            onChange={handleFilterChange}
            placeholder="ТЦК"
          />

          <input
            name="rank_name"
            value={filters.rank_name}
            onChange={handleFilterChange}
            placeholder="Звання"
          />

          <input
            name="vos_code"
            value={filters.vos_code}
            onChange={handleFilterChange}
            placeholder="ВОС"
          />

          <input
            type="date"
            name="vlk_date_from"
            value={filters.vlk_date_from}
            onChange={handleFilterChange}
          />

          <input
            type="date"
            name="vlk_date_to"
            value={filters.vlk_date_to}
            onChange={handleFilterChange}
          />
        </div>

        <div className="filter-actions">
          <button className="secondary-btn" onClick={loadRecords}>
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
              <th>Категорія обліку</th>
              <th>ТЦК</th>
              <th>Звання / ВОС</th>
              <th>Оберіг</th>
              <th>ВЛК</th>
              <th>Інвалідність</th>
              <th>Оновлено</th>
              <th>Дії</th>
            </tr>
          </thead>

          <tbody>
            {records.length === 0 ? (
              <tr>
                <td colSpan="9" className="empty-cell">
                  Даних не знайдено
                </td>
              </tr>
            ) : (
              records.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.recruit_name}</strong>
                    <br />
                    <span className="muted-text">
                      {item.recruit_phone || "—"}
                    </span>
                  </td>

                  <td>{item.accounting_category || "—"}</td>
                  <td>{item.tcc_name || "—"}</td>

                  <td>
                    {item.rank_name || "—"}
                    <br />
                    <span className="muted-text">
                      ВОС: {item.vos_code || "—"}
                    </span>
                  </td>

                  <td>{item.oberig_number || "—"}</td>

                  <td>
                    {item.vlk_resolution || "—"}
                    <br />
                    <span className="muted-text">
                      {item.vlk_date ? item.vlk_date.slice(0, 10) : "дата не вказана"}
                    </span>
                  </td>

                  <td>
                    {item.disability_group || "—"}
                    <br />
                    <span className="muted-text">
                      до{" "}
                      {item.disability_valid_until
                        ? item.disability_valid_until.slice(0, 10)
                        : "—"}
                    </span>
                  </td>

                  <td>
                    {item.data_updated_at
                      ? item.data_updated_at.slice(0, 10)
                      : item.updated_at
                      ? item.updated_at.slice(0, 10)
                      : item.created_at?.slice(0, 10)}
                  </td>

                  <td>
                    <div className="table-actions">
                      <button onClick={() => openEditForm(item.recruit_id)}>
                        Редагувати
                      </button>

                      <button
                        className="danger-btn"
                        onClick={() => deleteRecord(item.id)}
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
              <h3>Військово-облікова картка</h3>

              <button className="close-btn" onClick={() => setShowForm(false)}>
                ×
              </button>
            </div>

            <form onSubmit={submitForm}>
              <div className="form-section">
                <h4>Основні дані</h4>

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
                    Категорія обліку
                    <input
                      name="accounting_category"
                      value={form.accounting_category}
                      onChange={handleFormChange}
                      placeholder="Наприклад: військовозобов’язаний"
                    />
                  </label>

                  <label>
                    ТЦК
                    <input
                      name="tcc_name"
                      value={form.tcc_name}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Звання
                    <input
                      name="rank_name"
                      value={form.rank_name}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    ВОС
                    <input
                      name="vos_code"
                      value={form.vos_code}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Номер в “Оберіг”
                    <input
                      name="oberig_number"
                      value={form.oberig_number}
                      onChange={handleFormChange}
                    />
                  </label>
                </div>

                <label className="full-label">
                  Військова спеціальність
                  <textarea
                    name="military_specialty"
                    value={form.military_specialty}
                    onChange={handleFormChange}
                  />
                </label>
              </div>

              <div className="form-section">
                <h4>ВЛК та медичні рішення</h4>

                <div className="form-grid">
                  <label>
                    Рішення ВЛК
                    <textarea
                      name="vlk_resolution"
                      value={form.vlk_resolution}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Дата ВЛК
                    <input
                      type="date"
                      name="vlk_date"
                      value={form.vlk_date}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Група інвалідності
                    <input
                      name="disability_group"
                      value={form.disability_group}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Причина інвалідності
                    <textarea
                      name="disability_reason"
                      value={form.disability_reason}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Інвалідність дійсна до
                    <input
                      type="date"
                      name="disability_valid_until"
                      value={form.disability_valid_until}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Дата актуалізації даних
                    <input
                      type="date"
                      name="data_updated_at"
                      value={form.data_updated_at}
                      onChange={handleFormChange}
                    />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h4>Службові підстави</h4>

                <div className="form-grid">
                  <label>
                    Підстава зняття / виключення з обліку
                    <textarea
                      name="removal_basis"
                      value={form.removal_basis}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Причина звернення до поліції
                    <textarea
                      name="police_request_reason"
                      value={form.police_request_reason}
                      onChange={handleFormChange}
                    />
                  </label>

                  <label>
                    Дата звернення до поліції
                    <input
                      type="date"
                      name="police_request_date"
                      value={form.police_request_date}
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

export default MilitaryData;