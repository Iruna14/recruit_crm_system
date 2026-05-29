import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';

function RecruitDetails() {
    const { id } = useParams();

    const [recruit, setRecruit] = useState(null);
    const [militaryData, setMilitaryData] = useState(null);
    const [health, setHealth] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [recruitForm, setRecruitForm] = useState({});
    const [militaryForm, setMilitaryForm] = useState({});
    const [healthForm, setHealthForm] = useState({});

    useEffect(() => {
        loadData();
    }, [id]);

    const loadData = async () => {
        try {
            setLoading(true);
            setError('');

            const [recruitRes, militaryRes, healthRes] = await Promise.all([
                api.get(`/recruits/${id}`),
                api.get(`/military-data/${id}`),
                api.get(`/health/${id}`)
            ]);

            setRecruit(recruitRes.data);
            setMilitaryData(militaryRes.data);
            setHealth(healthRes.data);

            setRecruitForm({
                full_name: recruitRes.data.full_name || '',
                birth_date: recruitRes.data.birth_date
                    ? recruitRes.data.birth_date.substring(0, 10)
                    : '',
                rnokpp: recruitRes.data.rnokpp || '',
                phone: recruitRes.data.phone || '',
                email: recruitRes.data.email || '',
                region: recruitRes.data.region || '',
                district: recruitRes.data.district || '',
                city: recruitRes.data.city || '',
                address: recruitRes.data.address || '',
                education: recruitRes.data.education || '',
                specialty: recruitRes.data.specialty || '',
                work_experience: recruitRes.data.work_experience || '',
                military_experience: recruitRes.data.military_experience || '',
                driver_categories: recruitRes.data.driver_categories || '',
                transport_experience: recruitRes.data.transport_experience || '',
                skills: recruitRes.data.skills || '',
                computer_skills: recruitRes.data.computer_skills || '',
                languages: recruitRes.data.languages || '',
                desired_position: recruitRes.data.desired_position || '',
                additional_info: recruitRes.data.additional_info || '',
                source_type: recruitRes.data.source_type || 'personal_visit',
                profile_status: recruitRes.data.profile_status || 'new'
            });

            setMilitaryForm({
                accounting_category: militaryRes.data?.accounting_category || '',
                tcc_name: militaryRes.data?.tcc_name || '',
                rank_name: militaryRes.data?.rank_name || '',
                vos_code: militaryRes.data?.vos_code || '',
                oberig_number: militaryRes.data?.oberig_number || '',
                military_specialty: militaryRes.data?.military_specialty || '',
                removal_basis: militaryRes.data?.removal_basis || '',
                police_request_reason: militaryRes.data?.police_request_reason || '',
                police_request_date: militaryRes.data?.police_request_date
                    ? militaryRes.data.police_request_date.substring(0, 10)
                    : '',
                vlk_resolution: militaryRes.data?.vlk_resolution || '',
                vlk_date: militaryRes.data?.vlk_date
                    ? militaryRes.data.vlk_date.substring(0, 10)
                    : '',
                disability_group: militaryRes.data?.disability_group || '',
                disability_reason: militaryRes.data?.disability_reason || '',
                disability_valid_until: militaryRes.data?.disability_valid_until
                    ? militaryRes.data.disability_valid_until.substring(0, 10)
                    : '',
                data_updated_at: militaryRes.data?.data_updated_at
                    ? militaryRes.data.data_updated_at.substring(0, 10)
                    : ''
            });

            setHealthForm({
                general_health_status: healthRes.data?.general_health_status || '',
                chronic_diseases: healthRes.data?.chronic_diseases || '',
                injuries: healthRes.data?.injuries || '',
                surgeries: healthRes.data?.surgeries || '',
                physical_limitations: healthRes.data?.physical_limitations || '',
                vision_status: healthRes.data?.vision_status || '',
                hearing_status: healthRes.data?.hearing_status || '',
                psychological_notes: healthRes.data?.psychological_notes || '',
                fitness_level: healthRes.data?.fitness_level || 'medium',
                medical_notes: healthRes.data?.medical_notes || ''
            });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Помилка завантаження картки рекрута'
            );
        } finally {
            setLoading(false);
        }
    };

    const handleRecruitChange = (e) => {
        setRecruitForm({
            ...recruitForm,
            [e.target.name]: e.target.value
        });
    };

    const handleMilitaryChange = (e) => {
        setMilitaryForm({
            ...militaryForm,
            [e.target.name]: e.target.value
        });
    };

    const handleHealthChange = (e) => {
        setHealthForm({
            ...healthForm,
            [e.target.name]: e.target.value
        });
    };

    const saveRecruit = async (e) => {
        e.preventDefault();

        try {
            setError('');

            await api.put(`/recruits/${id}`, {
                ...recruitForm,
                birth_date: recruitForm.birth_date || null
            });

            await loadData();

            alert('Основні дані рекрута збережено');
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Помилка збереження основних даних'
            );
        }
    };

    const saveMilitaryData = async (e) => {
        e.preventDefault();

        try {
            setError('');

            await api.post(`/military-data/${id}`, {
                ...militaryForm,
                police_request_date: militaryForm.police_request_date || null,
                vlk_date: militaryForm.vlk_date || null,
                disability_valid_until: militaryForm.disability_valid_until || null,
                data_updated_at: militaryForm.data_updated_at || null
            });

            await loadData();

            alert('Військово-облікові дані збережено');
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Помилка збереження військово-облікових даних'
            );
        }
    };

    const saveHealth = async (e) => {
        e.preventDefault();

        try {
            setError('');

            await api.post(`/health/${id}`, healthForm);

            await loadData();

            alert('Дані про стан здоров’я збережено');
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Помилка збереження стану здоров’я'
            );
        }
    };

    if (loading) {
        return <p>Завантаження...</p>;
    }

    if (!recruit) {
        return <p>Рекрута не знайдено</p>;
    }

    return (
        <div>
            <div className="page-header">
                <h1>{recruit.full_name}</h1>
                <p>
                    Картка рекрута · Організація: {recruit.organization_name || '—'} ·
                    Статус: {recruit.profile_status}
                </p>
            </div>

            {error && (
                <div className="alert-error">
                    {error}
                </div>
            )}

            <div className="actions">
                <Link className="btn btn-gray" to="/recruits">
                    Назад до списку
                </Link>
            </div>

            <div className="form-card">
                <h2>Основні дані рекрута</h2>

                <form onSubmit={saveRecruit}>
                    <div className="form-grid">
                        <div className="form-group">
                            <label>ПІБ</label>
                            <input
                                name="full_name"
                                value={recruitForm.full_name}
                                onChange={handleRecruitChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Дата народження</label>
                            <input
                                type="date"
                                name="birth_date"
                                value={recruitForm.birth_date}
                                onChange={handleRecruitChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>РНОКПП</label>
                            <input
                                name="rnokpp"
                                value={recruitForm.rnokpp}
                                onChange={handleRecruitChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Телефон</label>
                            <input
                                name="phone"
                                value={recruitForm.phone}
                                onChange={handleRecruitChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Email</label>
                            <input
                                type="email"
                                name="email"
                                value={recruitForm.email}
                                onChange={handleRecruitChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Область</label>
                            <input
                                name="region"
                                value={recruitForm.region}
                                onChange={handleRecruitChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Район</label>
                            <input
                                name="district"
                                value={recruitForm.district}
                                onChange={handleRecruitChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Місто</label>
                            <input
                                name="city"
                                value={recruitForm.city}
                                onChange={handleRecruitChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Адреса</label>
                            <input
                                name="address"
                                value={recruitForm.address}
                                onChange={handleRecruitChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Статус картки</label>
                            <select
                                name="profile_status"
                                value={recruitForm.profile_status}
                                onChange={handleRecruitChange}
                            >
                                <option value="new">Новий</option>
                                <option value="in_progress">В роботі</option>
                                <option value="completed">Заповнено</option>
                                <option value="archived">Архів</option>
                            </select>
                        </div>
                    </div>

                    <h3>Освіта, досвід та навички</h3>

                    <div className="form-grid">
                        <div className="form-group">
                            <label>Освіта</label>
                            <textarea
                                name="education"
                                value={recruitForm.education}
                                onChange={handleRecruitChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Спеціальність</label>
                            <input
                                name="specialty"
                                value={recruitForm.specialty}
                                onChange={handleRecruitChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Досвід роботи</label>
                            <textarea
                                name="work_experience"
                                value={recruitForm.work_experience}
                                onChange={handleRecruitChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Військовий досвід</label>
                            <textarea
                                name="military_experience"
                                value={recruitForm.military_experience}
                                onChange={handleRecruitChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Водійські категорії</label>
                            <input
                                name="driver_categories"
                                value={recruitForm.driver_categories}
                                onChange={handleRecruitChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Досвід керування транспортом</label>
                            <textarea
                                name="transport_experience"
                                value={recruitForm.transport_experience}
                                onChange={handleRecruitChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Навички</label>
                            <textarea
                                name="skills"
                                value={recruitForm.skills}
                                onChange={handleRecruitChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Комп’ютерні навички</label>
                            <textarea
                                name="computer_skills"
                                value={recruitForm.computer_skills}
                                onChange={handleRecruitChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Мови</label>
                            <input
                                name="languages"
                                value={recruitForm.languages}
                                onChange={handleRecruitChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Бажана посада</label>
                            <input
                                name="desired_position"
                                value={recruitForm.desired_position}
                                onChange={handleRecruitChange}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Додаткова інформація</label>
                        <textarea
                            name="additional_info"
                            value={recruitForm.additional_info}
                            onChange={handleRecruitChange}
                        />
                    </div>

                    <div className="form-group">
                        <label>Джерело звернення</label>
                        <select
                            name="source_type"
                            value={recruitForm.source_type}
                            onChange={handleRecruitChange}
                        >
                            <option value="personal_visit">Особисте звернення</option>
                            <option value="phone">Телефонне звернення</option>
                            <option value="recruiting_center">Рекрутинговий центр</option>
                            <option value="tcc">РТЦК та СП</option>
                            <option value="military_unit">Військова частина</option>
                            <option value="other">Інше</option>
                        </select>
                    </div>

                    <button className="primary-btn" type="submit">
                        Зберегти основні дані
                    </button>
                </form>
            </div>

            <br />

            <div className="form-card">
                <h2>Військово-облікові дані</h2>
                <p>
                    Поля “Тип відстрочки” та “Дійсний до” не зберігаються в системі.
                </p>

                <form onSubmit={saveMilitaryData}>
                    <div className="form-grid">
                        <div className="form-group">
                            <label>Категорія обліку</label>
                            <input
                                name="accounting_category"
                                value={militaryForm.accounting_category}
                                onChange={handleMilitaryChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>ТЦК та СП</label>
                            <input
                                name="tcc_name"
                                value={militaryForm.tcc_name}
                                onChange={handleMilitaryChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Звання</label>
                            <input
                                name="rank_name"
                                value={militaryForm.rank_name}
                                onChange={handleMilitaryChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>ВОС</label>
                            <input
                                name="vos_code"
                                value={militaryForm.vos_code}
                                onChange={handleMilitaryChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Номер у реєстрі Оберіг</label>
                            <input
                                name="oberig_number"
                                value={militaryForm.oberig_number}
                                onChange={handleMilitaryChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Дата уточнення даних</label>
                            <input
                                type="date"
                                name="data_updated_at"
                                value={militaryForm.data_updated_at}
                                onChange={handleMilitaryChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Постанова ВЛК</label>
                            <input
                                name="vlk_resolution"
                                value={militaryForm.vlk_resolution}
                                onChange={handleMilitaryChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Дата ВЛК</label>
                            <input
                                type="date"
                                name="vlk_date"
                                value={militaryForm.vlk_date}
                                onChange={handleMilitaryChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Група інвалідності</label>
                            <input
                                name="disability_group"
                                value={militaryForm.disability_group}
                                onChange={handleMilitaryChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Строк дії інвалідності</label>
                            <input
                                type="date"
                                name="disability_valid_until"
                                value={militaryForm.disability_valid_until}
                                onChange={handleMilitaryChange}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Військово-облікова спеціальність</label>
                        <textarea
                            name="military_specialty"
                            value={militaryForm.military_specialty}
                            onChange={handleMilitaryChange}
                        />
                    </div>

                    <div className="form-group">
                        <label>Підстава зняття / виключення з обліку</label>
                        <textarea
                            name="removal_basis"
                            value={militaryForm.removal_basis}
                            onChange={handleMilitaryChange}
                        />
                    </div>

                    <div className="form-group">
                        <label>Причина перебування в розшуку / примітка</label>
                        <textarea
                            name="police_request_reason"
                            value={militaryForm.police_request_reason}
                            onChange={handleMilitaryChange}
                        />
                    </div>

                    <div className="form-group">
                        <label>Дата внесення інформації про розшук</label>
                        <input
                            type="date"
                            name="police_request_date"
                            value={militaryForm.police_request_date}
                            onChange={handleMilitaryChange}
                        />
                    </div>

                    <div className="form-group">
                        <label>Причина інвалідності</label>
                        <textarea
                            name="disability_reason"
                            value={militaryForm.disability_reason}
                            onChange={handleMilitaryChange}
                        />
                    </div>

                    <button className="primary-btn" type="submit">
                        Зберегти військово-облікові дані
                    </button>
                </form>
            </div>

            <br />

            <div className="form-card">
                <h2>Стан здоров’я</h2>

                <form onSubmit={saveHealth}>
                    <div className="form-grid">
                        <div className="form-group">
                            <label>Загальний стан здоров’я</label>
                            <input
                                name="general_health_status"
                                value={healthForm.general_health_status}
                                onChange={handleHealthChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Рівень фізичної підготовки</label>
                            <select
                                name="fitness_level"
                                value={healthForm.fitness_level}
                                onChange={handleHealthChange}
                            >
                                <option value="low">Низький</option>
                                <option value="medium">Середній</option>
                                <option value="high">Високий</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Стан зору</label>
                            <input
                                name="vision_status"
                                value={healthForm.vision_status}
                                onChange={handleHealthChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Стан слуху</label>
                            <input
                                name="hearing_status"
                                value={healthForm.hearing_status}
                                onChange={handleHealthChange}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Хронічні захворювання</label>
                        <textarea
                            name="chronic_diseases"
                            value={healthForm.chronic_diseases}
                            onChange={handleHealthChange}
                        />
                    </div>

                    <div className="form-group">
                        <label>Травми</label>
                        <textarea
                            name="injuries"
                            value={healthForm.injuries}
                            onChange={handleHealthChange}
                        />
                    </div>

                    <div className="form-group">
                        <label>Операції</label>
                        <textarea
                            name="surgeries"
                            value={healthForm.surgeries}
                            onChange={handleHealthChange}
                        />
                    </div>

                    <div className="form-group">
                        <label>Фізичні обмеження</label>
                        <textarea
                            name="physical_limitations"
                            value={healthForm.physical_limitations}
                            onChange={handleHealthChange}
                        />
                    </div>

                    <div className="form-group">
                        <label>Психологічні примітки</label>
                        <textarea
                            name="psychological_notes"
                            value={healthForm.psychological_notes}
                            onChange={handleHealthChange}
                        />
                    </div>

                    <div className="form-group">
                        <label>Медичні примітки</label>
                        <textarea
                            name="medical_notes"
                            value={healthForm.medical_notes}
                            onChange={handleHealthChange}
                        />
                    </div>

                    <button className="primary-btn" type="submit">
                        Зберегти стан здоров’я
                    </button>
                </form>
            </div>
        </div>
    );
}

export default RecruitDetails;