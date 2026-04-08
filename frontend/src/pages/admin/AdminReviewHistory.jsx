import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAdminReviewHistoryApi } from '../../apis/itemApi';
import ROUTES, { adminReviewDetailPath } from '../../constants/routes';
import './AdminReview.css';

const STATUS_META = {
  APPROVED: { label: 'Đã duyệt', className: 'app-tag-primary' },
  REJECTED: { label: 'Bị từ chối', className: 'app-tag-danger' },
};

const formatDate = (value) => {
  if (!value) return '--';
  return new Date(value).toLocaleString('vi-VN');
};

const formatCurrency = (value) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(value || 0));

const sortByCreatedDesc = (items) =>
  [...items].sort((left, right) => new Date(right?.createdAt || 0) - new Date(left?.createdAt || 0));

const AdminReviewHistory = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    getAdminReviewHistoryApi()
      .then((response) => {
        const nextItems = Array.isArray(response?.data) ? response.data : [];
        setItems(sortByCreatedDesc(nextItems));
      })
      .catch(() => setError('Không thể tải lịch sử duyệt bài.'))
      .finally(() => setLoading(false));
  }, []);

  const filteredItems = useMemo(() => {
    if (filter === 'ALL') {
      return items;
    }

    return items.filter((item) => item?.status === filter);
  }, [filter, items]);

  return (
    <div className="app-page admin-review-page">
      <section className="app-hero">
        <div className="app-hero-copy">
          <h1>Lịch sử duyệt bài</h1>
        </div>

        <div className="app-actions">
          <Link to={ROUTES.ADMIN_REVIEW} className="app-btn-secondary">
            Quay lại chờ duyệt
          </Link>
        </div>
      </section>

      <section className="app-panel">
        <div className="app-panel-head">
          <div>
            <h2>Lịch sử sản phẩm đã xử lý</h2>
          </div>

          <div className="item-filter-group">
            {['ALL', 'APPROVED', 'REJECTED'].map((status) => (
              <button
                key={status}
                type="button"
                className={`item-filter-btn${filter === status ? ' active' : ''}`}
                onClick={() => setFilter(status)}
              >
                {status === 'ALL' ? 'Tất cả' : STATUS_META[status]?.label || status}
              </button>
            ))}
          </div>
        </div>

        {loading && <div className="app-loading">Đang tải lịch sử duyệt bài...</div>}
        {error && <div className="app-error">{error}</div>}
        {!loading && !error && filteredItems.length === 0 && (
          <div className="app-empty">Chưa có sản phẩm nào trong nhóm trạng thái này.</div>
        )}

        {!loading && !error && filteredItems.length > 0 && (
          <div className="admin-review-list">
            {filteredItems.map((item) => {
              const statusMeta = STATUS_META[item.status] || STATUS_META.APPROVED;

              return (
                <article key={item.id} className="admin-review-card">
                  <div className="admin-review-cover">
                    {item?.imageUrls?.[0] ? (
                      <img src={item.imageUrls[0]} alt={item.name} />
                    ) : (
                      <span>{String(item?.name || 'P').charAt(0)}</span>
                    )}
                  </div>

                  <div className="admin-review-copy">
                    <div className="admin-review-card-head">
                      <h3>{item.name || `Sản phẩm #${item.id}`}</h3>
                      <span className={`app-tag ${statusMeta.className}`}>{statusMeta.label}</span>
                    </div>
                    <p>{item.description || 'Chưa có mô tả.'}</p>

                    <div className="admin-review-meta">
                      <span>Danh mục: {item.category || 'Khác'}</span>
                      <span>Giá khởi điểm: {formatCurrency(item.startingPrice)}</span>
                      <span>Bước nhảy: {formatCurrency(item.bidStep || 1000)}</span>
                      <span>Seller ID: {item.sellerId}</span>
                      <span>Ngày gửi: {formatDate(item.createdAt)}</span>
                    </div>

                    {item.status === 'REJECTED' && item.rejectionReason && (
                      <div className="item-reject-note">Lý do từ chối: {item.rejectionReason}</div>
                    )}
                  </div>

                  <div className="admin-review-actions">
                    <Link to={adminReviewDetailPath(item.id)} className="app-btn-secondary">
                      Xem chi tiết
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminReviewHistory;
