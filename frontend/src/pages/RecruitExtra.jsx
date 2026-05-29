import { useEffect, useState } from "react";
import api from "../api";

const emptyDocumentForm = {
  id: null,
  recruit_id: "",
  document_type: "other",
  file_name: "",
  file_path: "",
  uploaded_by: 1
};

const emptyNoteForm = {
  id: null,
  recruit_id: "",
  user_id: 1,
  note_text: ""
};

function RecruitExtra() {
  const [activeTab, setActiveTab] = useState("documents");

  const [recruits, setRecruits] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [notes, setNotes] = useState([]);

  const [documentFilters, setDocumentFilters] = useState({
    search: "",
    document_type: "",
    recruit_id: ""
  });

  const [noteFilters, setNoteFilters] = useState({
    search: "",
    recruit_id: ""
  });

  const [documentForm, setDocumentForm] = useState(emptyDocumentForm);
  const [noteForm, setNoteForm] = useState(emptyNoteForm);

  const [showDocumentForm, setShowDocumentForm] = useState(false);
  const [showNoteForm, setShowNoteForm] = useState(false);

  useEffect(() => {
    loadRecruits();
    loadDocuments();
    loadNotes();
  }, []);

  const loadRecruits = async () => {
    try {
      const response = await api.get("/recruit-extra/recruits");
      setRecruits(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const loadDocuments = async () => {
    try {
      const response = await api.get("/recruit-extra/documents", {
        params: documentFilters
      });

      setDocuments(response.data);
    } catch (error) {
      console.error(error);
      alert("Помилка завантаження документів");
    }
  };

  const loadNotes = async () => {
    try {
      const response = await api.get("/recruit-extra/notes", {
        params: noteFilters
      });

      setNotes(response.data);
    } catch (error) {
      console.error(error);
      alert("Помилка завантаження нотаток");
    }
  };

  const handleDocumentFilterChange = (e) => {
    const { name, value } = e.target;

    setDocumentFilters((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleNoteFilterChange = (e) => {
    const { name, value } = e.target;

    setNoteFilters((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const openDocumentCreate = () => {
    setDocumentForm(emptyDocumentForm);
    setShowDocumentForm(true);
  };

  const openNoteCreate = () => {
    setNoteForm(emptyNoteForm);
    setShowNoteForm(true);
  };

  const openDocumentEdit = (item) => {
    setDocumentForm({
      id: item.id,
      recruit_id: item.recruit_id || "",
      document_type: item.document_type || "other",
      file_name: item.file_name || "",
      file_path: item.file_path || "",
      uploaded_by: 1
    });

    setShowDocumentForm(true);
  };

  const openNoteEdit = (item) => {
    setNoteForm({
      id: item.id,
      recruit_id: item.recruit_id || "",
      user_id: item.user_id || 1,
      note_text: item.note_text || ""
    });

    setShowNoteForm(true);
  };

  const handleDocumentFormChange = (e) => {
    const { name, value } = e.target;

    setDocumentForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleNoteFormChange = (e) => {
    const { name, value } = e.target;

    setNoteForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const submitDocumentForm = async (e) => {
    e.preventDefault();

    try {
      if (!documentForm.recruit_id) {
        alert("Оберіть рекрута");
        return;
      }

      if (!documentForm.file_name.trim()) {
        alert("Вкажіть назву файлу");
        return;
      }

      if (!documentForm.file_path.trim()) {
        alert("Вкажіть шлях до файлу");
        return;
      }

      if (documentForm.id) {
        await api.put(`/recruit-extra/documents/${documentForm.id}`, documentForm);
        alert("Документ оновлено");
      } else {
        await api.post("/recruit-extra/documents", documentForm);
        alert("Документ додано");
      }

      setShowDocumentForm(false);
      setDocumentForm(emptyDocumentForm);
      loadDocuments();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Помилка збереження документа");
    }
  };

  const submitNoteForm = async (e) => {
    e.preventDefault();

    try {
      if (!noteForm.recruit_id) {
        alert("Оберіть рекрута");
        return;
      }

      if (!noteForm.note_text.trim()) {
        alert("Вкажіть текст нотатки");
        return;
      }

      if (noteForm.id) {
        await api.put(`/recruit-extra/notes/${noteForm.id}`, noteForm);
        alert("Нотатку оновлено");
      } else {
        await api.post("/recruit-extra/notes", noteForm);
        alert("Нотатку додано");
      }

      setShowNoteForm(false);
      setNoteForm(emptyNoteForm);
      loadNotes();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Помилка збереження нотатки");
    }
  };

  const deleteDocument = async (id) => {
    if (!window.confirm("Видалити документ?")) return;

    try {
      await api.delete(`/recruit-extra/documents/${id}`);
      alert("Документ видалено");
      loadDocuments();
    } catch (error) {
      console.error(error);
      alert("Помилка видалення документа");
    }
  };

  const deleteNote = async (id) => {
    if (!window.confirm("Видалити нотатку?")) return;

    try {
      await api.delete(`/recruit-extra/notes/${id}`);
      alert("Нотатку видалено");
      loadNotes();
    } catch (error) {
      console.error(error);
      alert("Помилка видалення нотатки");
    }
  };

  const getDocumentTypeLabel = (type) => {
    switch (type) {
      case "passport":
        return "Паспорт";
      case "rnokpp":
        return "РНОКПП";
      case "military_document":
        return "Військовий документ";
      case "education_document":
        return "Освіта";
      case "medical_document":
        return "Медичний документ";
      case "recommendation_letter":
        return "Рекомендаційний лист";
      case "other":
        return "Інше";
      default:
        return type;
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Документи та нотатки</h2>
          <p>Файли рекрутів, службові записи та історія комунікації</p>
        </div>
      </div>

      <div className="tabs">
        <button
          className={activeTab === "documents" ? "tab active-tab" : "tab"}
          onClick={() => setActiveTab("documents")}
        >
          Документи
        </button>

        <button
          className={activeTab === "notes" ? "tab active-tab" : "tab"}
          onClick={() => setActiveTab("notes")}
        >
          Нотатки
        </button>
      </div>

      {activeTab === "documents" && (
        <>
          <div className="page-subheader">
            <h3>Документи рекрутів</h3>

            <button className="primary-btn" onClick={openDocumentCreate}>
              Додати документ
            </button>
          </div>

          <div className="filter-card">
            <div className="filter-grid recruit-extra-filter-grid">
              <input
                name="search"
                value={documentFilters.search}
                onChange={handleDocumentFilterChange}
                placeholder="Пошук: ПІБ, телефон, назва файлу"
              />

              <select
                name="document_type"
                value={documentFilters.document_type}
                onChange={handleDocumentFilterChange}
              >
                <option value="">Усі типи</option>
                <option value="passport">Паспорт</option>
                <option value="rnokpp">РНОКПП</option>
                <option value="military_document">Військовий документ</option>
                <option value="education_document">Освіта</option>
                <option value="medical_document">Медичний документ</option>
                <option value="recommendation_letter">Рекомендаційний лист</option>
                <option value="other">Інше</option>
              </select>

              <select
                name="recruit_id"
                value={documentFilters.recruit_id}
                onChange={handleDocumentFilterChange}
              >
                <option value="">Усі рекрути</option>
                {recruits.map((recruit) => (
                  <option key={recruit.id} value={recruit.id}>
                    {recruit.full_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-actions">
              <button className="secondary-btn" onClick={loadDocuments}>
                Застосувати
              </button>
            </div>
          </div>

          <div className="table-card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Рекрут</th>
                  <th>Тип документа</th>
                  <th>Назва файлу</th>
                  <th>Шлях</th>
                  <th>Завантажив</th>
                  <th>Дата</th>
                  <th>Дії</th>
                </tr>
              </thead>

              <tbody>
                {documents.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty-cell">
                      Документів не знайдено
                    </td>
                  </tr>
                ) : (
                  documents.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.recruit_name}</strong>
                        <br />
                        <span className="muted-text">
                          {item.recruit_phone || "—"}
                        </span>
                      </td>

                      <td>{getDocumentTypeLabel(item.document_type)}</td>
                      <td>{item.file_name}</td>
                      <td>
                        <span className="file-path">{item.file_path}</span>
                      </td>
                      <td>{item.uploaded_by_name}</td>
                      <td>{item.uploaded_at?.slice(0, 10)}</td>

                      <td>
                        <div className="table-actions">
                          <button onClick={() => openDocumentEdit(item)}>
                            Редагувати
                          </button>

                          <button
                            className="danger-btn"
                            onClick={() => deleteDocument(item.id)}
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

      {activeTab === "notes" && (
        <>
          <div className="page-subheader">
            <h3>Нотатки по рекрутах</h3>

            <button className="primary-btn" onClick={openNoteCreate}>
              Додати нотатку
            </button>
          </div>

          <div className="filter-card">
            <div className="filter-grid recruit-extra-filter-grid">
              <input
                name="search"
                value={noteFilters.search}
                onChange={handleNoteFilterChange}
                placeholder="Пошук: ПІБ, телефон, текст нотатки"
              />

              <select
                name="recruit_id"
                value={noteFilters.recruit_id}
                onChange={handleNoteFilterChange}
              >
                <option value="">Усі рекрути</option>
                {recruits.map((recruit) => (
                  <option key={recruit.id} value={recruit.id}>
                    {recruit.full_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-actions">
              <button className="secondary-btn" onClick={loadNotes}>
                Застосувати
              </button>
            </div>
          </div>

          <div className="table-card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Рекрут</th>
                  <th>Нотатка</th>
                  <th>Автор</th>
                  <th>Дата</th>
                  <th>Дії</th>
                </tr>
              </thead>

              <tbody>
                {notes.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="empty-cell">
                      Нотаток не знайдено
                    </td>
                  </tr>
                ) : (
                  notes.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.recruit_name}</strong>
                        <br />
                        <span className="muted-text">
                          {item.recruit_phone || "—"}
                        </span>
                      </td>

                      <td>{item.note_text}</td>
                      <td>{item.user_name}</td>
                      <td>{item.created_at?.slice(0, 10)}</td>

                      <td>
                        <div className="table-actions">
                          <button onClick={() => openNoteEdit(item)}>
                            Редагувати
                          </button>

                          <button
                            className="danger-btn"
                            onClick={() => deleteNote(item.id)}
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

      {showDocumentForm && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>{documentForm.id ? "Редагування документа" : "Новий документ"}</h3>

              <button
                className="close-btn"
                onClick={() => setShowDocumentForm(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={submitDocumentForm}>
              <div className="form-section">
                <h4>Дані документа</h4>

                <div className="form-grid">
                  <label>
                    Рекрут *
                    <select
                      name="recruit_id"
                      value={documentForm.recruit_id}
                      onChange={handleDocumentFormChange}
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
                    Тип документа
                    <select
                      name="document_type"
                      value={documentForm.document_type}
                      onChange={handleDocumentFormChange}
                    >
                      <option value="passport">Паспорт</option>
                      <option value="rnokpp">РНОКПП</option>
                      <option value="military_document">Військовий документ</option>
                      <option value="education_document">Освіта</option>
                      <option value="medical_document">Медичний документ</option>
                      <option value="recommendation_letter">Рекомендаційний лист</option>
                      <option value="other">Інше</option>
                    </select>
                  </label>

                  <label>
                    Назва файлу *
                    <input
                      name="file_name"
                      value={documentForm.file_name}
                      onChange={handleDocumentFormChange}
                      placeholder="passport_ivanenko.pdf"
                    />
                  </label>

                  <label>
                    Шлях до файлу *
                    <input
                      name="file_path"
                      value={documentForm.file_path}
                      onChange={handleDocumentFormChange}
                      placeholder="/uploads/recruits/passport_ivanenko.pdf"
                    />
                  </label>
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="light-btn"
                  onClick={() => setShowDocumentForm(false)}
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

      {showNoteForm && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>{noteForm.id ? "Редагування нотатки" : "Нова нотатка"}</h3>

              <button
                className="close-btn"
                onClick={() => setShowNoteForm(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={submitNoteForm}>
              <div className="form-section">
                <h4>Дані нотатки</h4>

                <div className="form-grid">
                  <label>
                    Рекрут *
                    <select
                      name="recruit_id"
                      value={noteForm.recruit_id}
                      onChange={handleNoteFormChange}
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
                </div>

                <label className="full-label">
                  Текст нотатки *
                  <textarea
                    name="note_text"
                    value={noteForm.note_text}
                    onChange={handleNoteFormChange}
                    placeholder="Наприклад: кандидат зацікавлений у посаді зв’язківця, має технічну освіту..."
                  />
                </label>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="light-btn"
                  onClick={() => setShowNoteForm(false)}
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

export default RecruitExtra;