import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

function Register() {
  const navigate = useNavigate();

  const [organizations, setOrganizations] = useState([]);

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    confirm_password: "",
    role: "front_office_recruiter",
    organization_id: "",
    position_name: "",
    phone: "",
    is_active: true,
    created_by: 1
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadOrganizations();
  }, []);

  const loadOrganizations = async () => {
    try {
      const response = await api.get("/auth/organizations");
      setOrganizations(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const submitRegister = async (e) => {
    e.preventDefault();

    if (!form.full_name.trim()) {
      alert("Вкажіть ПІБ");
      return;
    }

    if (!form.email.trim()) {
      alert("Вкажіть email");
      return;
    }

    if (!form.password.trim()) {
      alert("Вкажіть пароль");
      return;
    }

    if (form.password !== form.confirm_password) {
      alert("Паролі не співпадають");
      return;
    }

    try {
      setLoading(true);

      await api.post("/auth/register", {
        full_name: form.full_name,
        email: form.email,
        password: form.password,
        role: form.role,
        organization_id: form.organization_id || null,
        position_name: form.position_name,
        phone: form.phone,
        is_active: true,
        created_by: 1
      });

      alert("Користувача зареєстровано");
      navigate("/login");
    } catch (error) {
      alert(error.response?.data?.message || "Помилка реєстрації");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="register-card">
        <div className="login-logo">CRM</div>

        <h1>Реєстрація</h1>
        <p>Створення нового користувача CRM-системи</p>

        <form onSubmit={submitRegister}>
          <div className="register-grid">
            <label>
              ПІБ *
              <input
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                placeholder="Іваненко Іван Іванович"
              />
            </label>

            <label>
              Email *
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="user@example.com"
              />
            </label>

            <label>
              Пароль *
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
              />
            </label>

            <label>
              Повторіть пароль *
              <input
                type="password"
                name="confirm_password"
                value={form.confirm_password}
                onChange={handleChange}
              />
            </label>

            <label>
              Роль
              <select name="role" value={form.role} onChange={handleChange}>
                <option value="front_office_recruiter">Front-office рекрутер</option>
                <option value="back_office_manager">Back-office менеджер</option>
                <option value="psychologist">Психолог</option>
                <option value="tcc_worker">Працівник ТЦК</option>
                <option value="military_unit_worker">
                  Працівник військової частини
                </option>
                <option value="organization_manager">Керівник організації</option>
                <option value="admin">Адміністратор</option>
              </select>
            </label>

            <label>
              Організація
              <select
                name="organization_id"
                value={form.organization_id}
                onChange={handleChange}
              >
                <option value="">Без організації</option>
                {organizations.map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.code ? `${org.code} — ` : ""}
                    {org.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Посада
              <input
                name="position_name"
                value={form.position_name}
                onChange={handleChange}
                placeholder="Рекрутер"
              />
            </label>

            <label>
              Телефон
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="+380..."
              />
            </label>
          </div>

          <button type="submit" disabled={loading}>
            {loading ? "Реєстрація..." : "Зареєструватися"}
          </button>
        </form>

        <div className="login-footer">
          Уже є акаунт? <Link to="/login">Увійти</Link>
        </div>
      </div>
    </div>
  );
}

export default Register;