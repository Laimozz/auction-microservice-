import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { approveItemApi, getItemApi, rejectItemApi } from '../../apis/itemApi';
import { getUserProfileByIdApi } from '../../apis/userApi';
import ROUTES from '../../constants/routes';
import './AdminReview.css';

const STATUS_LABELS = {
  PENDING_REVIEW: { label: 'Chờ duyệt', className: 'app-tag-neutral' },
  APPROVED: { label: 'Đã duyệt', className: 'app-tag-primary' },
  REJECTED: { label: 'Bị từ chối', className: 'app-tag-danger' },
  AUCTIONING: { label: 'Đang đấu giá', className: 'app-tag-accent' },
  SOLD: { label: 'Đã bán', className: 'app-tag-primary' },
};

const EMPTY_SELLER = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
};

const formatCurrency = (value) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(value || 0));

const textOrFallback = (value, fallback = 'Chưa cập nhật') => {
  const normalized = value == null ? '' : String(value).trim();
  return normalized || fallback;
};

const AdminReviewDetail = () => {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [sellerProfile, setSellerProfile] = useState(EMPTY_SELLER);
  const [sellerLoading, setSellerLoading] = useState(true);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [sellerError, setSellerError] = useState('');

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      setLoading(true);
      setSellerLoading(true);
      setError('');
      setSellerError('');

      try {
        const itemResponse = await getItemApi(id);
        const nextItem = itemResponse?.data || null;

        if (!mounted) {
          return;
        }

        setItem(nextItem);

        if (nextItem?.sellerId) {
          try {
            const profileResponse = await getUserProfileByIdApi(nextItem.sellerId);

            if (!mounted) {
              return;
            }

            setSellerProfile({
              fullName: profileResponse?.data?.fullName || '',
              email: profileResponse?.data?.email || '',
              phone: profileResponse?.data?.phone || '',
              address: profileResponse?.data?.address || '',
            });
          } catch {
            if (mounted) {
              setSellerProfile(EMPTY_SELLER);
              setSellerError('Không thể tải thông tin người bán.');
            }
          } finally {
            if (mounted) {
              setSellerLoading(false);
            }
          }
        } else if (mounted) {
          setSellerLoading(false);
        }
      } catch {
        if (mounted) {
          setError('Không thể tải chi tiết bài duyệt.');
          setSellerLoading(false);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      mounted = false;
    };
  }, [id]);

  const handleApprove = async () => {
    setSubmitting(true);
    setError('');
    setNotice('');

    try {
      const response = await approveItemApi(id);
      setItem(response?.data || null);
      setNotice('Đã duyệt sản phẩm thành công.');
    } catch {
      setError('Duyệt sản phẩm thất bại.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!reason.trim()) {
      setError('Vui lòng nhập lý do từ chối.');
      return;
    }

    setSubmitting(true);
    setError('');
    setNotice('');

    try {
      const response = await rejectItemApi(id, reason.trim());
      setItem(response?.data || null);
      setNotice('Đã từ chối sản phẩm và lưu lý do.');
    } catch {
      setError('Từ chối sản phẩm thất bại.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="app-page"><div className="app-loading">Đang tải bài duyệt...</div></div>;
  }

  if (error && !item) {
    return <div className="app-page"><div className="app-error">{error}</div></div>;
  }

  if (!item) {
    return <div className="app-page"><div className="app-error">Không tìm thấy sản phẩm cần duyệt.</div></div>;
  }

  const statusMeta = STATUS_LABELS[item.status] || STATUS_LABELS.PENDING_REVIEW;
  const isPending = item.status === 'PENDING_REVIEW';

  return (
    <div className="app-page admin-review-page">
      <section className="app-hero">
        <div className="app-hero-copy">
          <h1>Chi tiết duyệt bài</h1>
        </div>
        <div className="app-actions">
          <Link to={ROUTES.ADMIN_REVIEW} className="app-btn-secondary">
            Quay lại dashboard
          </Link>
          <Link to={ROUTES.ADMIN_REVIEW_HISTORY} className="app-btn-ghost">
            Lịch sử đã duyệt
          </Link>
        </div>
      </section>

      <section className="admin-review-detail">
        <div className="app-panel">
          <div className="admin-review-detail-gallery">
            {Array.isArray(item.imageUrls) && item.imageUrls.length > 0 ? (
              item.imageUrls.map((imageUrl) => (
                <div key={imageUrl} className="admin-review-detail-image">
                  <img src={imageUrl} alt={item.name} />
                </div>
              ))
            ) : (
              <div className="app-empty">Sản phẩm chưa có ảnh.</div>
            )}
          </div>

          <div className="admin-review-detail-copy">
            <h2>{item.name || `Sản phẩm #${item.id}`}</h2>
            <p>{item.description || 'Chưa có mô tả.'}</p>
          </div>
        </div>

        <aside className="app-panel admin-review-side">
          <div className="admin-review-side-row">
            <span>Trạng thái</span>
            <span className={`app-tag ${statusMeta.className}`}>{statusMeta.label}</span>
          </div>
          <div className="admin-review-side-row">
            <span>Danh mục</span>
            <strong>{item.category || 'Khác'}</strong>
          </div>
          <div className="admin-review-side-row">
            <span>Giá khởi điểm</span>
            <strong>{formatCurrency(item.startingPrice)}</strong>
          </div>
          <div className="admin-review-side-row">
            <span>Bước nhảy</span>
            <strong>{formatCurrency(item.bidStep || 1000)}</strong>
          </div>
          <div className="admin-review-side-row">
            <span>Seller ID</span>
            <strong>{item.sellerId}</strong>
          </div>
          <div className="admin-review-side-row">
            <span>Ngày tạo</span>
            <strong>{item.createdAt ? new Date(item.createdAt).toLocaleString('vi-VN') : '--'}</strong>
          </div>

          <div className="admin-review-contact-card">
            <h3>Thông tin người bán</h3>
            {sellerLoading ? (
              <div className="app-loading">Đang tải thông tin người bán...</div>
            ) : (
              <div className="admin-review-contact-list">
                <div className="admin-review-contact-row">
                  <span>Họ và tên</span>
                  <strong>{textOrFallback(sellerProfile.fullName)}</strong>
                </div>
                <div className="admin-review-contact-row">
                  <span>Email</span>
                  <strong>{textOrFallback(sellerProfile.email)}</strong>
                </div>
                <div className="admin-review-contact-row">
                  <span>Số điện thoại</span>
                  <strong>{textOrFallback(sellerProfile.phone)}</strong>
                </div>
                <div className="admin-review-contact-row">
                  <span>Địa chỉ</span>
                  <strong>{textOrFallback(sellerProfile.address)}</strong>
                </div>
              </div>
            )}
            {sellerError && <div className="app-error">{sellerError}</div>}
          </div>

          {item.rejectionReason && (
            <div className="item-reject-note">Lý do từ chối đã lưu: {item.rejectionReason}</div>
          )}

          {error && <div className="app-error">{error}</div>}
          {notice && <div className="app-success">{notice}</div>}

          {isPending && (
            <div className="admin-review-decision">
              <button type="button" className="app-btn-primary" onClick={handleApprove} disabled={submitting}>
                {submitting ? 'Đang xử lý...' : 'Duyệt sản phẩm'}
              </button>

              <label className="admin-review-reject">
                <span>Lý do từ chối</span>
                <textarea
                  rows="4"
                  value={reason}
                  onChange={(event) => {
                    setReason(event.target.value);
                    setError('');
                  }}
                  placeholder="Nhập lý do để seller có thể sửa lại bài đăng"
                />
              </label>

              <button type="button" className="app-btn-ghost" onClick={handleReject} disabled={submitting}>
                Từ chối sản phẩm
              </button>
            </div>
          )}
        </aside>
      </section>
    </div>
  );
};

export default AdminReviewDetail;
