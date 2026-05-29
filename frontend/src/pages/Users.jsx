import { useEffect, useState } from 'react';
import api from '../api/axios';

function Users() {
    const [users, setUsers] = useState([]);
    const [organizations, setOrganizations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [showForm, setShowForm] = useState(false);

    const [form, setForm] = useState({
        full_name: '',
        email: '',
        password: '',
        role: 'recruiting_center_worker',
        organization_id: '',
        position_name: '',
        phone: ''
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);

            const [usersRes, orgRes] = await Promise.all([
                api.get('/users'),
                api.get('/organizations')
            ]);

            setUsers(usersRes.data);
            setOrganizations(orgRes.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Помилка завантаження даних'
            );
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const resetForm = () => {
        setForm({
            full_name: '',
            email: '',
            password: '',
            role: 'recruiting_center_worker',
            organization_id: '',
            position_name: '',
            phone: ''
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setError('');

            await api.post('/users', {
                ...form,
                organization_id: form.organization_id
                    ? Number(form.organization_id)
                    : null
            });

            resetForm();
            setShowForm(false);
            loadData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Помилка створення користувача'
            );
        }
    };

    const changeStatus = async (userId, isActive) => {
        try {
            await api.patch(`/users/${userId}/status`, {
                is_active: !isActive
            });

            loadData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Помилка зміни статусу користувача'
            );
        }
    };

    if (loading) {
        return <p>Завантаження...</p>;
    }

    return (
        <div>
            <div className="page-header">
                <h1>Користувачі</h1>
                <p>Створення працівників системи виконує тільки адміністратор.</p>
            </div>

            {error && (
                <div className="alert-error">
                    {error}
                </div>
            )}

            <div className="actions">
                <button
                    className="btn btn-blue"
                    onClick={() => setShowForm(!showForm)}
                >
                    {showForm ? 'Сховати форму' : 'Додати користувача'}
                </button>
            </div>

            {showForm && (
                <div className="form-card">
                    <h2>Новий користувач</h2>

                    <form onSubmit={handleSubmit}>
                        <div className="form-grid">
                            <div className="form-group">
                                <label>ПІБ</label>
                                <input
                                    name="full_name"
                                    value={form.full_name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Пароль</label>
                                <input
                                    type="password"
                                    name="password"
                                    value={form.password}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Роль</label>
                                <select
                                    name="role"
                                    value={form.role}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="admin">Адміністратор</option>
                                    <option value="recruiting_center_worker">Працівник рекрутингового центру</option>
                                    <option value="tcc_worker">Працівник РТЦК та СП</option>
                                    <option value="military_unit_worker">Представник військової частини</option>
                                    <option value="organization_manager">Відповідальна особа організації</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Організація</label>
                                <select
                                    name="organization_id"
                                    value={form.organization_id}
                                    onChange={handleChange}
                                >
                                    <option value="">Без організації</option>
                                    {organizations.map(org => (
                                        <option key={org.id} value={org.id}>
                                            {org.name} — {org.organization_type}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Посада працівника</label>
                                <input
                                    name="position_name"
                                    value={form.position_name}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="form-group">
                                <label>Телефон</label>
                                <input
                                    name="phone"
                                    value={form.phone}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <br />

                        <button className="primary-btn" type="submit">
                            Створити користувача
                        </button>
                    </form>
                </div>
            )}

            <br />

            <div className="table-card">
                <table className="table">
                    <thead>
                        <tr>
                            <th>ПІБ</th>
                            <th>Email</th>
                            <th>Роль</th>
                            <th>Організація</th>
                            <th>Посада</th>
                            <th>Телефон</th>
                            <th>Статус</th>
                            <th>Дії</th>
                        </tr>
                    </thead>

                    <tbody>
                        {users.map(user => (
                            <tr key={user.id}>
                                <td>{user.full_name}</td>
                                <td>{user.email}</td>
                                <td>{user.role}</td>
                                <td>{user.organization_name || '—'}</td>
                                <td>{user.position_name || '—'}</td>
                                <td>{user.phone || '—'}</td>
                                <td>
                                    {user.is_active ? 'Активний' : 'Заблокований'}
                                </td>
                                <td>
                                    <button
                                        className={user.is_active ? 'btn btn-red' : 'btn btn-blue'}
                                        onClick={() => changeStatus(user.id, user.is_active)}
                                    >
                                        {user.is_active ? 'Заблокувати' : 'Активувати'}
                                    </button>
                                </td>
                            </tr>
                        ))}

                        {users.length === 0 && (
                            <tr>
                                <td colSpan="8">
                                    Користувачів поки немає
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default Users;