import { useEffect, useState } from 'react';
import api from '../api/axios';

function MilitaryPositionCatalog() {
  const [positions, setPositions] = useState([]);
  const [search, setSearch] = useState('');
  const [positionType, setPositionType] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(false);

  const loadPositions = async () => {
    try {
      setLoading(true);

      const params = {};
      if (search) params.search = search;
      if (positionType) params.position_type = positionType;
      if (category) params.category = category;

      const res = await api.get('/military-position-catalog', { params });
      setPositions(res.data);
    } catch (error) {
      console.error(error);
      alert('Помилка завантаження довідника посад');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPositions();
  }, []);

  const clearFilters = () => {
    setSearch('');
    setPositionType('');
    setCategory('');
    setTimeout(loadPositions, 0);
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Довідник військових посад</h1>
          <p>
            Загальний перелік посад згідно з наказом МОУ №317. Цей довідник
            використовується для вибору посади при створенні потреби військової частини.
          </p>
        </div>
      </div>

      <div className="filters">
        <input
          type="text"
          placeholder="Пошук за назвою, ВОС або спеціальністю"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select value={positionType} onChange={(e) => setPositionType(e.target.value)}>
          <option value="">Усі типи посад</option>
          <option value="бойова">Бойова</option>
          <option value="технічна">Технічна</option>
          <option value="медична">Медична</option>
          <option value="штабна">Штабна</option>
          <option value="логістична">Логістична</option>
          <option value="зв’язок">Зв’язок</option>
          <option value="інше">Інше</option>
        </select>

        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">Усі категорії</option>
          <option value="рядовий склад">Рядовий склад</option>
          <option value="сержантський склад">Сержантський склад</option>
          <option value="старшинський склад">Старшинський склад</option>
          <option value="інше">Інше</option>
        </select>

        <button className="btn btn-blue" onClick={loadPositions}>
          Фільтрувати
        </button>

        <button className="btn btn-gray" onClick={clearFilters}>
          Очистити
        </button>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>№</th>
              <th>Назва посади</th>
              <th>Звання</th>
              <th>Категорія</th>
              <th>ВОС</th>
              <th>Спеціальність</th>
              <th>Тип</th>
              <th>Тарифний розряд</th>
              <th>Група</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="9" style={{ textAlign: 'center', padding: '20px' }}>
                  Завантаження...
                </td>
              </tr>
            ) : positions.length > 0 ? (
              positions.map((item, index) => (
                <tr key={item.id}>
                  <td>{index + 1}</td>
                  <td>{item.position_name}</td>
                  <td>{item.rank_name || '-'}</td>
                  <td>{item.category || '-'}</td>
                  <td>{item.vos_code || '-'}</td>
                  <td>{item.military_specialty || '-'}</td>
                  <td>{item.position_type || '-'}</td>
                  <td>{item.tariff_grade || '-'}</td>
                  <td>{item.position_group || '-'}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="9" style={{ textAlign: 'center', padding: '20px' }}>
                  Посади не знайдено
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default MilitaryPositionCatalog;