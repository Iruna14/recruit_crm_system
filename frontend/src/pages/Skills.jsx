import { useEffect, useState } from "react";
import api from "../api/axios";

function Skills() {
    const [skills, setSkills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("");

    const [form, setForm] = useState({
        skill_name: "",
        category: "general",
        description: "",
        is_active: true
    });

    useEffect(() => {
        loadSkills();
    }, []);

    const loadSkills = async () => {
        try {
            setLoading(true);
            const res = await api.get("/skills");
            setSkills(res.data);
        } catch (err) {
            setError(err.response?.data?.message || "Помилка завантаження навичок");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm({
            ...form,
            [name]: name === "is_active" ? value === "true" : value
        });
    };

    const resetForm = () => {
        setForm({
            skill_name: "",
            category: "general",
            description: "",
            is_active: true
        });

        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setError("");

            if (editingId) {
                await api.put(`/skills/${editingId}`, form);
            } else {
                await api.post("/skills", form);
            }

            resetForm();
            setShowForm(false);
            loadSkills();
        } catch (err) {
            setError(err.response?.data?.message || "Помилка збереження навички");
        }
    };

    const startEdit = (skill) => {
        setEditingId(skill.id);
        setShowForm(true);

        setForm({
            skill_name: skill.skill_name || "",
            category: skill.category || "general",
            description: skill.description || "",
            is_active: Boolean(skill.is_active)
        });
    };

    const changeStatus = async (skill) => {
        try {
            await api.patch(`/skills/${skill.id}/status`, {
                is_active: !skill.is_active
            });

            loadSkills();
        } catch (err) {
            setError(err.response?.data?.message || "Помилка зміни статусу навички");
        }
    };

    const getCategoryLabel = (category) => {
        if (category === "general") return "Загальні";
        if (category === "technical") return "Технічні";
        if (category === "military") return "Військові";
        if (category === "driver") return "Водійські";
        if (category === "medical") return "Медичні";
        if (category === "it") return "ІТ";
        if (category === "communication") return "Комунікація";
        if (category === "physical") return "Фізична підготовка";
        return category;
    };

    const filteredSkills = skills.filter((skill) => {
        const matchesSearch =
            skill.skill_name?.toLowerCase().includes(search.toLowerCase()) ||
            skill.description?.toLowerCase().includes(search.toLowerCase());

        const matchesCategory = categoryFilter
  ? String(skill.category_id) === String(categoryFilter)
  : true;

        return matchesSearch && matchesCategory;
    });

    if (loading) {
        return <p>Завантаження...</p>;
    }

    return (
        <div className="page">
            <div className="page-header">
                <div>
                    <h1>Навички</h1>
                    <p>Довідник навичок для рекрутів і посад</p>
                </div>

                <button
                    className="btn btn-blue"
                    onClick={() => {
                        resetForm();
                        setShowForm(!showForm);
                    }}
                >
                    {showForm ? "Сховати форму" : "Додати навичку"}
                </button>
            </div>

            {error && <div className="alert-error">{error}</div>}

            {showForm && (
                <div className="form-card">
                    <h2>{editingId ? "Редагування навички" : "Нова навичка"}</h2>

                    <form onSubmit={handleSubmit}>
                        <div className="form-grid">
                            <div className="form-group">
                                <label>Назва навички</label>
                                <input
                                    name="skill_name"
                                    value={form.skill_name}
                                    onChange={handleChange}
                                    placeholder="Наприклад: БПЛА, ПК, категорія C"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Категорія</label>
                                <select
                                    name="category"
                                    value={form.category}
                                    onChange={handleChange}
                                >
                                    <option value="general">Загальні</option>
                                    <option value="technical">Технічні</option>
                                    <option value="military">Військові</option>
                                    <option value="driver">Водійські</option>
                                    <option value="medical">Медичні</option>
                                    <option value="it">ІТ</option>
                                    <option value="communication">Комунікація</option>
                                    <option value="physical">Фізична підготовка</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Статус</label>
                                <select
                                    name="is_active"
                                    value={String(form.is_active)}
                                    onChange={handleChange}
                                >
                                    <option value="true">Активна</option>
                                    <option value="false">Неактивна</option>
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Опис</label>
                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Короткий опис навички"
                            />
                        </div>

                        <button className="primary-btn" type="submit">
                            {editingId ? "Зберегти зміни" : "Створити навичку"}
                        </button>
                    </form>
                </div>
            )}

            <br />

            <div className="form-card">
                <h2>Фільтри</h2>

                <div className="form-grid">
                    <div className="form-group">
                        <label>Пошук</label>
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Пошук за назвою або описом"
                        />
                    </div>

                    <div className="form-group">
                        <label>Категорія</label>
                        <select
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                        >
                        <option value="">Усі категорії</option>
<option value="1">Військові навички</option>
<option value="2">Технічні навички</option>
<option value="3">Водійські навички</option>
<option value="4">Комп’ютерні навички</option>
<option value="5">Медичні навички</option>
<option value="6">Комунікаційні навички</option>
<option value="7">БПЛА</option>
<option value="8">Фізична підготовка</option>
                        </select>
                    </div>
                </div>
            </div>

            <br />

            <div className="table-card">
                <table className="table">
                    <thead>
                        <tr>
                            <th>Назва</th>
                            <th>Категорія</th>
                            <th>Опис</th>
                            <th>Статус</th>
                            <th>Дії</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filteredSkills.map((skill) => (
                            <tr key={skill.id}>
                                <td>{skill.skill_name}</td>
                                <td>{skill.category_name}</td>
                                <td>{skill.description || "—"}</td>
                                <td>{skill.is_active ? "Активна" : "Неактивна"}</td>
                                <td>
                                    <div style={{ display: "flex", gap: "8px" }}>
                                        <button
                                            className="btn btn-blue"
                                            onClick={() => startEdit(skill)}
                                        >
                                            Редагувати
                                        </button>

                                        <button
                                            className={skill.is_active ? "btn btn-red" : "btn btn-blue"}
                                            onClick={() => changeStatus(skill)}
                                        >
                                            {skill.is_active ? "Деактивувати" : "Активувати"}
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}

                        {filteredSkills.length === 0 && (
                            <tr>
                                <td colSpan="5">Навичок не знайдено</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default Skills;