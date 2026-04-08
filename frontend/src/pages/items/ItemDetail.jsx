import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createAuctionFromItemApi, listMyAuctionsApi } from '../../apis/auctionApi';
import { getItemApi, updatePendingItemApi } from '../../apis/itemApi';
import ROUTES, { auctionDetailPath } from '../../constants/routes';
import { formatNumberInput, normalizeDigits, toDigitString } from '../../utils/numberInput';
import './Items.css';

const ITEM_STATUS_META = {
  PENDING_REVIEW: { label: 'Chờ duyệt', className: 'app-tag-neutral' },
  APPROVED: { label: 'Đã duyệt', className: 'app-tag-primary' },
  REJECTED: { label: 'Bị từ chối', className: 'app-tag-danger' },
  AUCTIONING: { label: 'Đang đấu giá', className: 'app-tag-accent' },
  SOLD: { label: 'Đã bán', className: 'app-tag-primary' },
};

const EMPTY_FORM = {
  name: '',
  category: '',
  startingPrice: '',
  bidStep: '',
  description: '',
};

const CATEGORIES = ['Sưu tầm', 'Điện tử', 'Thời trang', 'Nội thất', 'Nghệ thuật', 'Khác'];

const formatCurrency = (value) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(value || 0));

const createFormFromItem = (item) => ({
  name: item?.name || '',
  category: item?.category || '',
  startingPrice: toDigitString(item?.startingPrice),
  bidStep: toDigitString(item?.bidStep, '1000'),
  description: item?.description || '',
});

const ItemDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [relatedAuction, setRelatedAuction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [creatingAuction, setCreatingAuction] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [editImages, setEditImages] = useState([]);
  const [editError, setEditError] = useState('');
  const [editSuccess, setEditSuccess] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    Promise.all([getItemApi(id), listMyAuctionsApi()])
      .then(([itemResponse, auctionsResponse]) => {
        const nextItem = itemResponse?.data || null;
        const nextAuctions = Array.isArray(auctionsResponse?.data) ? auctionsResponse.data : [];
        const nextRelatedAuction = nextAuctions.find((auction) => String(auction?.itemId) === String(id)) || null;

        setItem(nextItem);
        setEditForm(createFormFromItem(nextItem));
        setRelatedAuction(nextRelatedAuction);
      })
      .catch(() => setError('Không thể tải chi tiết sản phẩm.'))
      .finally(() => setLoading(false));
  }, [id]);

  const statusMeta = useMemo(() => {
    if (!item?.status) {
      return ITEM_STATUS_META.PENDING_REVIEW;
    }

    return ITEM_STATUS_META[item.status] || ITEM_STATUS_META.PENDING_REVIEW;
  }, [item]);

  const imageNames = useMemo(() => editImages.map((file) => file.name), [editImages]);

  const canEditPending = item?.status === 'PENDING_REVIEW';

  const handleCreateAuction = async () => {
    setCreatingAuction(true);
    setActionError('');

    try {
      const response = await createAuctionFromItemApi(id);
      const createdAuction = response?.data;

      if (createdAuction?.id) {
        setRelatedAuction(createdAuction);
        navigate(auctionDetailPath(createdAuction.id));
        return;
      }

      setActionError('Tạo phiên đấu giá thành công nhưng không lấy được phiên mới.');
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data ||
        'Không thể tạo phiên đấu giá từ sản phẩm này.';
      setActionError(typeof message === 'string' ? message : 'Không thể tạo phiên đấu giá từ sản phẩm này.');
    } finally {
      setCreatingAuction(false);
    }
  };

  const handleEditToggle = () => {
    if (!canEditPending) {
      return;
    }

    setEditMode((prev) => {
      const nextMode = !prev;

      if (nextMode) {
        setEditForm(createFormFromItem(item));
        setEditImages([]);
        setEditError('');
        setEditSuccess('');
      }

      return nextMode;
    });
  };

  const handleEditChange = (event) => {
    const { name, value } = event.target;
    const nextValue = name === 'startingPrice' || name === 'bidStep' ? normalizeDigits(value) : value;

    setEditForm((prev) => ({
      ...prev,
      [name]: nextValue,
    }));
    setEditError('');
    setEditSuccess('');
  };

  const handleEditImages = (event) => {
    setEditImages(Array.from(event.target.files || []));
    setEditError('');
    setEditSuccess('');
  };

  const handleEditSubmit = async (event) => {
    event.preventDefault();
    setSavingEdit(true);
    setEditError('');
    setEditSuccess('');

    try {
      const response = await updatePendingItemApi(
        id,
        {
          name: editForm.name.trim(),
          category: editForm.category,
          startingPrice: Number(editForm.startingPrice),
          bidStep: Number(editForm.bidStep),
          description: editForm.description.trim(),
        },
        editImages
      );

      const nextItem = response?.data;
      setItem(nextItem);
      setEditForm(createFormFromItem(nextItem));
      setEditImages([]);
      setEditMode(false);
      setEditSuccess('Sản phẩm đã được cập nhật thành công khi đang ở trạng thái chờ duyệt.');
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data ||
        'Không thể cập nhật sản phẩm trong lúc chờ duyệt.';
      setEditError(typeof message === 'string' ? message : 'Không thể cập nhật sản phẩm trong lúc chờ duyệt.');
    } finally {
      setSavingEdit(false);
    }
  };

  if (loading) {
    return <div className="app-page"><div className="app-loading">Đang tải chi tiết sản phẩm...</div></div>;
  }

  if (error || !item) {
    return <div className="app-page"><div className="app-error">{error || 'Không tìm thấy sản phẩm.'}</div></div>;
  }

  return (
    <div className="app-page item-page">
      <section className="app-hero">
        <div className="app-hero-copy">
          <span className="app-eyebrow">Chi tiết sản phẩm</span>
          <h1>{item.name || `Sản phẩm #${item.id}`}</h1>
        </div>

        <div className="app-actions">
          <Link to={ROUTES.MY_ITEMS} className="app-btn-secondary">
            Quay lại sản phẩm của tôi
          </Link>
        </div>
      </section>

      {editSuccess && (
        <section className="item-detail-shell">
          <div className="app-success">{editSuccess}</div>
        </section>
      )}

      <section className="item-detail-layout">
        <div className="app-panel">
          <div className="app-panel-head">
            <div>
              <h2>Ảnh và mô tả</h2>
              <p>Thông tin này là nội dung admin sẽ xem khi kiểm duyệt bài đăng.</p>
            </div>
          </div>

          <div className="item-gallery">
            {Array.isArray(item.imageUrls) && item.imageUrls.length > 0 ? (
              item.imageUrls.map((imageUrl) => (
                <div key={imageUrl} className="item-gallery-tile">
                  <img src={imageUrl} alt={item.name} />
                </div>
              ))
            ) : (
              <div className="app-empty">Sản phẩm chưa có ảnh.</div>
            )}
          </div>

          <div className="item-description">
            <h3>Mô tả</h3>
            <p>{item.description || 'Chưa có mô tả cho sản phẩm này.'}</p>
          </div>
        </div>

        <aside className="app-panel item-detail-side">
          <div className="item-detail-meta">
            <div className="item-detail-meta-row">
              <span>Trạng thái</span>
              <span className={`app-tag ${statusMeta.className}`}>{statusMeta.label}</span>
            </div>
            <div className="item-detail-meta-row">
              <span>Danh mục</span>
              <strong>{item.category || 'Khác'}</strong>
            </div>
            <div className="item-detail-meta-row">
              <span>Giá khởi điểm</span>
              <strong>{formatCurrency(item.startingPrice)}</strong>
            </div>
            <div className="item-detail-meta-row">
              <span>Bước nhảy</span>
              <strong>{formatCurrency(item.bidStep || 1000)}</strong>
            </div>
            <div className="item-detail-meta-row">
              <span>Ngày tạo</span>
              <strong>{item.createdAt ? new Date(item.createdAt).toLocaleString('vi-VN') : '--'}</strong>
            </div>
          </div>

          {item.status === 'REJECTED' && item.rejectionReason && (
            <div className="item-reject-note">Lý do từ chối: {item.rejectionReason}</div>
          )}

          {canEditPending && (
            <button type="button" className="app-btn-secondary item-detail-edit-btn" onClick={handleEditToggle}>
              {editMode ? 'Đóng chỉnh sửa' : 'Chỉnh sửa sản phẩm'}
            </button>
          )}

          {item.status === 'APPROVED' && !relatedAuction && (
            <>
              <div className="app-success">
                Sản phẩm đã được duyệt. Bạn có thể tạo phiên đấu giá ngay từ món đồ này.
              </div>
              <button
                type="button"
                className="app-btn-primary"
                onClick={handleCreateAuction}
                disabled={creatingAuction}
              >
                {creatingAuction ? 'Đang tạo phiên...' : 'Tạo phiên đấu giá'}
              </button>
            </>
          )}

          {relatedAuction && (
            <>
              <div className="app-success">
                Sản phẩm này đã được gắn với phiên đấu giá #{relatedAuction.id}.
              </div>
              <Link to={auctionDetailPath(relatedAuction.id)} className="app-btn-primary">
                Xem phiên đã tạo
              </Link>
            </>
          )}

          {actionError && <div className="app-error">{actionError}</div>}
        </aside>
      </section>

      {editMode && canEditPending && (
        <section className="item-detail-shell">
          <div className="app-panel item-edit-panel">
            <div className="item-form-wrap">
              <div className="app-panel-head">
                <div>
                  <h2>Cập nhật sản phẩm chờ duyệt</h2>
                  <p>
                    Bạn có thể sửa tên, danh mục, giá khởi điểm, mô tả và thay bộ ảnh mới. Nếu không chọn ảnh mới,
                    hệ thống sẽ giữ nguyên ảnh hiện tại.
                  </p>
                </div>
              </div>

              {editError && <div className="app-error">{editError}</div>}

              <form className="item-form" onSubmit={handleEditSubmit}>
                <div className="item-form-grid">
                  <label className="item-field">
                    <span>Tên sản phẩm</span>
                    <input
                      name="name"
                      value={editForm.name}
                      onChange={handleEditChange}
                      placeholder="Ví dụ: Máy ảnh film Canon AE-1"
                      required
                    />
                  </label>

                  <label className="item-field">
                    <span>Danh mục</span>
                    <select name="category" value={editForm.category} onChange={handleEditChange} required>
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
                      value={formatNumberInput(editForm.startingPrice)}
                      onChange={handleEditChange}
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
                      value={formatNumberInput(editForm.bidStep)}
                      onChange={handleEditChange}
                      placeholder="1.000"
                      required
                    />
                  </label>

                  <label className="item-field item-upload-field">
                    <span>Thay bộ ảnh mới</span>
                    <input type="file" multiple accept="image/*" onChange={handleEditImages} />
                    {imageNames.length > 0 ? (
                      <small>{imageNames.length} ảnh đã chọn: {imageNames.join(', ')}</small>
                    ) : (
                      <small>Bỏ trống nếu bạn muốn giữ nguyên ảnh hiện tại.</small>
                    )}
                  </label>

                  <label className="item-field item-field-full">
                    <span>Mô tả chi tiết</span>
                    <textarea
                      name="description"
                      rows="6"
                      value={editForm.description}
                      onChange={handleEditChange}
                      placeholder="Mô tả tình trạng, nguồn gốc, đặc điểm nổi bật của sản phẩm"
                      required
                    />
                  </label>
                </div>

                <div className="item-form-actions">
                  <button type="submit" className="app-btn-primary" disabled={savingEdit}>
                    {savingEdit ? 'Đang cập nhật...' : 'Lưu thay đổi'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default ItemDetail;
