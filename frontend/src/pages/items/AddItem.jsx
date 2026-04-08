import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { createItemApi } from '../../apis/itemApi';
import ROUTES from '../../constants/routes';
import { formatNumberInput, normalizeDigits } from '../../utils/numberInput';
import './Items.css';

const DEFAULT_FORM = {
  name: '',
  category: 'Sưu tầm',
  startingPrice: '',
  bidStep: '1000',
  description: '',
};

const CATEGORIES = ['Sưu tầm', 'Điện tử', 'Thời trang', 'Nội thất', 'Nghệ thuật', 'Khác'];

const AddItem = () => {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [images, setImages] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const imageNames = useMemo(() => images.map((file) => file.name), [images]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    const nextValue = name === 'startingPrice' || name === 'bidStep' ? normalizeDigits(value) : value;
    setForm((prev) => ({ ...prev, [name]: nextValue }));
    setError('');
    setSuccess('');
  };

  const handleImages = (event) => {
    const nextFiles = Array.from(event.target.files || []);
    setImages(nextFiles);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await createItemApi(
        {
          name: form.name.trim(),
          category: form.category,
          startingPrice: Number(form.startingPrice),
          bidStep: Number(form.bidStep),
          description: form.description.trim(),
        },
        images
      );

      setSuccess('Sản phẩm đã được tạo và gửi vào hàng chờ duyệt.');
      setForm(DEFAULT_FORM);
      setImages([]);
    } catch (err) {
      const message = err?.response?.data?.message || err?.response?.data || 'Không thể tạo sản phẩm.';
      setError(typeof message === 'string' ? message : 'Không thể tạo sản phẩm.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app-page item-page">
      <section className="app-hero">
        <div className="app-hero-copy">
          <h1>Thêm sản phẩm mới</h1>

        </div>

        <div className="app-actions">
          <Link to={ROUTES.MY_ITEMS} className="app-btn-secondary">
            Sản phẩm của tôi
          </Link>
        </div>
      </section>

      <section className="app-panel">
        <div className="app-panel-head">
          <div>
            <h2>Thông tin sản phẩm</h2>
          </div>
        </div>

        {error && <div className="app-error">{error}</div>}
        {success && <div className="app-success">{success}</div>}

        <form className="item-form" onSubmit={handleSubmit}>
          <div className="item-form-grid">
            <label className="item-field">
              <span>Tên sản phẩm</span>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Ví dụ: Máy ảnh film Canon AE-1"
                required
              />
            </label>

            <label className="item-field">
              <span>Danh mục</span>
              <select name="category" value={form.category} onChange={handleChange}>
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label className="item-field">
              <span>Giá khởi điểm</span>
              <input
                name="startingPrice"
                type="text"
                inputMode="numeric"
                value={formatNumberInput(form.startingPrice)}
                onChange={handleChange}
                placeholder="1.000.000"
                required
              />
            </label>

            <label className="item-field">
              <span>Bước nhảy</span>
              <input
                name="bidStep"
                type="text"
                inputMode="numeric"
                value={formatNumberInput(form.bidStep)}
                onChange={handleChange}
                placeholder="1.000"
                required
              />
            </label>

            <label className="item-field item-upload-field">
              <span>Ảnh sản phẩm</span>
              <input type="file" multiple accept="image/*" onChange={handleImages} />
              {imageNames.length > 0 && (
                <small>{imageNames.length} ảnh đã chọn: {imageNames.join(', ')}</small>
              )}
            </label>

            <label className="item-field item-field-full">
              <span>Mô tả chi tiết</span>
              <textarea
                name="description"
                rows="6"
                value={form.description}
                onChange={handleChange}
                placeholder="Mô tả tình trạng, nguồn gốc, đặc điểm nổi bật của sản phẩm"
                required
              />
            </label>
          </div>

          <div className="item-form-actions">
            <button type="submit" className="app-btn-primary" disabled={submitting}>
              {submitting ? 'Đang gửi...' : 'Gửi sản phẩm cho admin duyệt'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default AddItem;
